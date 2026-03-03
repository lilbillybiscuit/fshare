#!/usr/bin/env bash
set -uo pipefail

# ============================================================
# fshare integration tests
# Starts wrangler dev locally, runs tests, then tears down.
# ============================================================

BASE="http://localhost:8787"
PASSED=0
FAILED=0
WORKER_PID=""
TEST_DIR=""
AUTH_TOKEN=""
AUTH_HEADER=""
BOOTSTRAP_TOKEN="test-bootstrap-token"

# --- helpers ---

red()   { printf "\033[31m%s\033[0m\n" "$*"; }
green() { printf "\033[32m%s\033[0m\n" "$*"; }
bold()  { printf "\033[1m%s\033[0m\n" "$*"; }

cleanup() {
  if [[ -n "$WORKER_PID" ]]; then
    kill "$WORKER_PID" 2>/dev/null || true
    wait "$WORKER_PID" 2>/dev/null || true
  fi
  if [[ -n "$TEST_DIR" && -d "$TEST_DIR" ]]; then
    rm -rf "$TEST_DIR"
  fi
}
trap cleanup EXIT

pass() { PASSED=$((PASSED + 1)); green "  PASS: $1"; }
fail() { FAILED=$((FAILED + 1)); red   "  FAIL: $1"; }

assert_eq() {
  local label="$1" expected="$2" actual="$3"
  if [[ "$expected" == "$actual" ]]; then
    pass "$label"
  else
    fail "$label"
    red "    expected: $expected"
    red "    actual:   $actual"
  fi
}

assert_contains() {
  local label="$1" needle="$2" haystack="$3"
  if [[ "$haystack" == *"$needle"* ]]; then
    pass "$label"
  else
    fail "$label"
    red "    expected to contain: $needle"
    red "    actual: $haystack"
  fi
}

assert_http_status() {
  assert_eq "$1" "$2" "$3"
}

# extract JSON field via python3
json_field() {
  python3 -c "import sys,json; print(json.load(sys.stdin)['$1'])"
}

urlencode() {
  python3 -c "import urllib.parse; print(urllib.parse.quote('$1', safe=''))"
}

# --- setup ---

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
TEST_DIR="$(mktemp -d)"

bold "=== fshare integration tests ==="
echo "Test dir: $TEST_DIR"
echo ""

# Build the CLI
bold "Building CLI..."
cd "$SCRIPT_DIR/cli"
cargo build --quiet 2>&1
CLI="$SCRIPT_DIR/cli/target/debug/fshare"
echo "CLI built: $CLI"
echo ""

# Kill any leftover wrangler
pkill -f "wrangler dev" 2>/dev/null || true
sleep 1

# Clean local state for a fresh test run
bold "Cleaning local state..."
cd "$SCRIPT_DIR/worker"
rm -rf .wrangler/state

# Apply D1 migrations locally
bold "Applying D1 migrations..."
npx wrangler d1 migrations apply fshare-db --local 2>&1

# Start wrangler dev
bold "Starting wrangler dev..."
npx wrangler dev --port 8787 --local --var "BOOTSTRAP_TOKEN:$BOOTSTRAP_TOKEN" 2>"$TEST_DIR/wrangler.log" &
WORKER_PID=$!

# Wait for the worker to be ready
echo "Waiting for worker (pid $WORKER_PID)..."
for i in $(seq 1 30); do
  if curl -s "$BASE/health" >/dev/null 2>&1; then
    echo "Worker ready after ${i}s"
    break
  fi
  if ! kill -0 "$WORKER_PID" 2>/dev/null; then
    red "Worker process died. Logs:"
    cat "$TEST_DIR/wrangler.log"
    exit 1
  fi
  sleep 1
done

if ! curl -s "$BASE/health" >/dev/null 2>&1; then
  red "Worker failed to start after 30s. Logs:"
  cat "$TEST_DIR/wrangler.log"
  exit 1
fi
echo ""

# ============================================================
# AUTH BOOTSTRAP: Create first admin user
# ============================================================
bold "--- Auth Bootstrap: Create admin user ---"
BOOTSTRAP_RESP=$(curl -s -X POST "$BASE/auth/bootstrap" \
  -H "content-type: application/json" \
  -H "x-bootstrap-token: $BOOTSTRAP_TOKEN" \
  -d '{"email":"admin@test.com","password":"testpassword123"}')
echo "  Bootstrap response: $BOOTSTRAP_RESP"
assert_contains "bootstrap returns id" '"id"' "$BOOTSTRAP_RESP"
assert_contains "bootstrap returns token" '"token"' "$BOOTSTRAP_RESP"
assert_contains "bootstrap returns is_admin true" '"is_admin":true' "$BOOTSTRAP_RESP"

AUTH_TOKEN=$(echo "$BOOTSTRAP_RESP" | json_field token)
AUTH_HEADER="Authorization: Bearer $AUTH_TOKEN"
echo "  Auth token obtained"
echo ""

# ============================================================
# TEST 1: Health check
# ============================================================
bold "--- Test 1: Health check ---"
HEALTH=$(curl -s "$BASE/health")
assert_contains "health returns ok" '"ok"' "$HEALTH"

# ============================================================
# TEST 2: Root path
# ============================================================
bold "--- Test 2: Root path ---"
ROOT=$(curl -s "$BASE/")
assert_contains "root returns fshare" "fshare" "$ROOT"

# ============================================================
# TEST 3: 404 for unknown route
# ============================================================
bold "--- Test 3: 404 for unknown route ---"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/nonexistent")
assert_http_status "unknown route returns 404" "404" "$STATUS"

# ============================================================
# TEST 4: Simple upload (small text file) — with auth
# ============================================================
bold "--- Test 4: Simple upload (small text file) ---"
echo -n "Hello, fshare!" > "$TEST_DIR/hello.txt"
UPLOAD_RESP=$(curl -s -X POST "$BASE/upload" \
  -H "$AUTH_HEADER" \
  -H "content-length: $(wc -c < "$TEST_DIR/hello.txt" | tr -d ' ')" \
  -H "x-filename: hello.txt" \
  -H "x-content-type: text/plain" \
  -H "x-expire-hours: 24" \
  --data-binary @"$TEST_DIR/hello.txt")

echo "  Upload response: $UPLOAD_RESP"
assert_contains "upload returns id" '"id"' "$UPLOAD_RESP"
assert_contains "upload returns url" '"url"' "$UPLOAD_RESP"
assert_contains "upload returns directUrl" '"directUrl"' "$UPLOAD_RESP"
assert_contains "upload returns expiresAt" '"expiresAt"' "$UPLOAD_RESP"

# Extract the id
FILE_ID=$(echo "$UPLOAD_RESP" | json_field id)
echo "  File ID: $FILE_ID"

# ============================================================
# TEST 5: Download the uploaded file (public, no auth)
# ============================================================
bold "--- Test 5: Direct download ---"
DOWNLOAD=$(curl -s "$BASE/d/$FILE_ID/hello.txt")
assert_eq "download content matches" "Hello, fshare!" "$DOWNLOAD"

# Check headers
DL_HEADERS=$(curl -sI "$BASE/d/$FILE_ID/hello.txt")
assert_contains "content-type is text/plain" "text/plain" "$DL_HEADERS"
assert_contains "content-disposition has filename" "hello.txt" "$DL_HEADERS"

# ============================================================
# TEST 6: Landing page
# ============================================================
bold "--- Test 6: Landing page ---"
LANDING=$(curl -s "$BASE/f/$FILE_ID")
assert_contains "landing has filename" "hello.txt" "$LANDING"
assert_contains "landing has download button" "Download" "$LANDING"
assert_contains "landing is html" "<!DOCTYPE html>" "$LANDING"

LANDING_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/f/$FILE_ID")
assert_http_status "landing returns 200" "200" "$LANDING_STATUS"

# ============================================================
# TEST 7: 404 for nonexistent file
# ============================================================
bold "--- Test 7: 404 for nonexistent file ---"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/d/aaaaaaaaaaaaaaaa/nope.txt")
assert_http_status "missing file download returns 404" "404" "$STATUS"

STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/f/aaaaaaaaaaaaaaaa")
assert_http_status "missing file landing returns 404" "404" "$STATUS"

# ============================================================
# TEST 8: Upload binary file + integrity check
# ============================================================
bold "--- Test 8: Binary upload ---"
dd if=/dev/urandom of="$TEST_DIR/random.bin" bs=1024 count=512 2>/dev/null
EXPECTED_MD5=$(md5sum "$TEST_DIR/random.bin" | awk '{print $1}')

BIN_RESP=$(curl -s -X POST "$BASE/upload" \
  -H "$AUTH_HEADER" \
  -H "content-length: $(wc -c < "$TEST_DIR/random.bin" | tr -d ' ')" \
  -H "x-filename: random.bin" \
  -H "x-content-type: application/octet-stream" \
  --data-binary @"$TEST_DIR/random.bin")

BIN_ID=$(echo "$BIN_RESP" | json_field id)

curl -s "$BASE/d/$BIN_ID/random.bin" -o "$TEST_DIR/downloaded.bin"
ACTUAL_MD5=$(md5sum "$TEST_DIR/downloaded.bin" | awk '{print $1}')
assert_eq "binary file integrity (md5)" "$EXPECTED_MD5" "$ACTUAL_MD5"

# ============================================================
# TEST 9: Upload with custom expiry
# ============================================================
bold "--- Test 9: Custom expiry ---"
echo -n "expires soon" > "$TEST_DIR/expiry.txt"
EXP_RESP=$(curl -s -X POST "$BASE/upload" \
  -H "$AUTH_HEADER" \
  -H "content-length: $(wc -c < "$TEST_DIR/expiry.txt" | tr -d ' ')" \
  -H "x-filename: expiry.txt" \
  -H "x-content-type: text/plain" \
  -H "x-expire-hours: 48" \
  --data-binary @"$TEST_DIR/expiry.txt")

assert_contains "expiry response has expiresAt" '"expiresAt"' "$EXP_RESP"
EXPIRES_AT=$(echo "$EXP_RESP" | json_field expiresAt)
echo "  Expires at: $EXPIRES_AT"
assert_contains "expiresAt is ISO format" "T" "$EXPIRES_AT"

# ============================================================
# TEST 10: Upload with no content-length should fail
# ============================================================
bold "--- Test 10: Missing content-length ---"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/upload" \
  -H "$AUTH_HEADER" \
  -H "x-filename: bad.txt" \
  -H "content-length: 0")
assert_http_status "zero content-length returns 400" "400" "$STATUS"

# ============================================================
# TEST 11: Upload WITHOUT auth returns 401
# ============================================================
bold "--- Test 11: Upload without auth returns 401 ---"
echo -n "no auth" > "$TEST_DIR/noauth.txt"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/upload" \
  -H "content-length: 7" \
  -H "x-filename: noauth.txt" \
  -H "x-content-type: text/plain" \
  --data-binary @"$TEST_DIR/noauth.txt")
assert_http_status "upload without auth returns 401" "401" "$STATUS"

# ============================================================
# TEST 12: Multipart upload (single part)
# ============================================================
bold "--- Test 12: Multipart upload (single part) ---"
MPU_SIZE=$((6 * 1024 * 1024))  # 6MB
dd if=/dev/urandom of="$TEST_DIR/multipart.bin" bs=1024 count=6144 2>/dev/null
MPU_MD5=$(md5sum "$TEST_DIR/multipart.bin" | awk '{print $1}')

echo "  Step 1: Create multipart upload"
MPU_CREATE=$(curl -s -X POST "$BASE/mpu/create" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/json" \
  -d "{\"filename\":\"multipart.bin\",\"contentType\":\"application/octet-stream\",\"size\":$MPU_SIZE,\"expireHours\":24}")
echo "  Create response: $MPU_CREATE"

MPU_ID=$(echo "$MPU_CREATE" | json_field id)
MPU_KEY=$(echo "$MPU_CREATE" | json_field key)
MPU_UPLOAD_ID=$(echo "$MPU_CREATE" | json_field uploadId)

assert_contains "mpu create returns id" '"id"' "$MPU_CREATE"
assert_contains "mpu create returns key" '"key"' "$MPU_CREATE"
assert_contains "mpu create returns uploadId" '"uploadId"' "$MPU_CREATE"

echo "  Step 2: Upload part"
ENCODED_KEY=$(urlencode "$MPU_KEY")
ENCODED_UPLOAD_ID=$(urlencode "$MPU_UPLOAD_ID")

PART_RESP=$(curl -s -X PUT \
  "$BASE/mpu/upload?key=$ENCODED_KEY&uploadId=$ENCODED_UPLOAD_ID&partNumber=1" \
  -H "$AUTH_HEADER" \
  --data-binary @"$TEST_DIR/multipart.bin")
echo "  Part response: $PART_RESP"

PART_ETAG=$(echo "$PART_RESP" | json_field etag)
assert_contains "part response has etag" '"etag"' "$PART_RESP"

echo "  Step 3: Complete multipart upload"
MPU_COMPLETE=$(curl -s -X POST "$BASE/mpu/complete" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/json" \
  -d "{\"key\":\"$MPU_KEY\",\"uploadId\":\"$MPU_UPLOAD_ID\",\"id\":\"$MPU_ID\",\"filename\":\"multipart.bin\",\"parts\":[{\"partNumber\":1,\"etag\":\"$PART_ETAG\"}]}")
echo "  Complete response: $MPU_COMPLETE"

assert_contains "mpu complete returns url" '"url"' "$MPU_COMPLETE"
assert_contains "mpu complete returns directUrl" '"directUrl"' "$MPU_COMPLETE"

echo "  Step 4: Verify download integrity"
curl -s "$BASE/d/$MPU_ID/multipart.bin" -o "$TEST_DIR/mpu_downloaded.bin"
MPU_DL_MD5=$(md5sum "$TEST_DIR/mpu_downloaded.bin" | awk '{print $1}')
assert_eq "multipart file integrity (md5)" "$MPU_MD5" "$MPU_DL_MD5"

# ============================================================
# TEST 13: Multipart upload with multiple parts
# ============================================================
bold "--- Test 13: Multipart upload (3 parts) ---"
MULTI_SIZE=$((15 * 1024 * 1024))
dd if=/dev/urandom of="$TEST_DIR/multiparts.bin" bs=1024 count=15360 2>/dev/null
MULTI_MD5=$(md5sum "$TEST_DIR/multiparts.bin" | awk '{print $1}')

MULTI_CREATE=$(curl -s -X POST "$BASE/mpu/create" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/json" \
  -d "{\"filename\":\"multiparts.bin\",\"contentType\":\"application/octet-stream\",\"size\":$MULTI_SIZE,\"expireHours\":24}")

MULTI_ID=$(echo "$MULTI_CREATE" | json_field id)
MULTI_KEY=$(echo "$MULTI_CREATE" | json_field key)
MULTI_UPLOAD_ID=$(echo "$MULTI_CREATE" | json_field uploadId)

ENCODED_MULTI_KEY=$(urlencode "$MULTI_KEY")
ENCODED_MULTI_UPLOAD_ID=$(urlencode "$MULTI_UPLOAD_ID")

PART_BYTES=$((5 * 1024 * 1024))
PARTS_JSON="["
for PNUM in 1 2 3; do
  SKIP=$(( (PNUM - 1) * PART_BYTES ))
  dd if="$TEST_DIR/multiparts.bin" of="$TEST_DIR/part${PNUM}.bin" bs=1 skip=$SKIP count=$PART_BYTES 2>/dev/null
  echo "  Uploading part $PNUM..."

  P_RESP=$(curl -s -X PUT \
    "$BASE/mpu/upload?key=$ENCODED_MULTI_KEY&uploadId=$ENCODED_MULTI_UPLOAD_ID&partNumber=$PNUM" \
    -H "$AUTH_HEADER" \
    --data-binary @"$TEST_DIR/part${PNUM}.bin")

  P_ETAG=$(echo "$P_RESP" | json_field etag)

  if [[ $PNUM -gt 1 ]]; then PARTS_JSON+=","; fi
  PARTS_JSON+="{\"partNumber\":$PNUM,\"etag\":\"$P_ETAG\"}"
done
PARTS_JSON+="]"

MULTI_COMPLETE=$(curl -s -X POST "$BASE/mpu/complete" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/json" \
  -d "{\"key\":\"$MULTI_KEY\",\"uploadId\":\"$MULTI_UPLOAD_ID\",\"id\":\"$MULTI_ID\",\"filename\":\"multiparts.bin\",\"parts\":$PARTS_JSON}")

assert_contains "multi-part complete returns url" '"url"' "$MULTI_COMPLETE"

curl -s "$BASE/d/$MULTI_ID/multiparts.bin" -o "$TEST_DIR/multi_downloaded.bin"
MULTI_DL_MD5=$(md5sum "$TEST_DIR/multi_downloaded.bin" | awk '{print $1}')
assert_eq "multi-part file integrity (md5)" "$MULTI_MD5" "$MULTI_DL_MD5"

# ============================================================
# TEST 14: MPU abort
# ============================================================
bold "--- Test 14: Multipart abort ---"
ABORT_CREATE=$(curl -s -X POST "$BASE/mpu/create" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/json" \
  -d '{"filename":"abort.bin","contentType":"application/octet-stream","size":1000000,"expireHours":1}')

ABORT_KEY=$(echo "$ABORT_CREATE" | json_field key)
ABORT_UPLOAD_ID=$(echo "$ABORT_CREATE" | json_field uploadId)

ABORT_RESP=$(curl -s -X POST "$BASE/mpu/abort" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/json" \
  -d "{\"key\":\"$ABORT_KEY\",\"uploadId\":\"$ABORT_UPLOAD_ID\"}")
assert_contains "abort returns ok" '"ok"' "$ABORT_RESP"

# ============================================================
# TEST 15: CLI upload (simple) — uses config auth token
# ============================================================
bold "--- Test 15: CLI simple upload ---"
echo -n "CLI test content 12345" > "$TEST_DIR/cli-test.txt"

# Write a config with the auth token for CLI
CLI_CONFIG_DIR="$TEST_DIR/cli-config"
mkdir -p "$CLI_CONFIG_DIR/fshare"
cat > "$CLI_CONFIG_DIR/fshare/config.toml" <<TOMLEOF
server_url = "$BASE"
auth_token = "$AUTH_TOKEN"
TOMLEOF

# Point CLI to use our test config dir
export XDG_CONFIG_HOME="$CLI_CONFIG_DIR"

CLI_OUTPUT=$("$CLI" upload "$TEST_DIR/cli-test.txt" --server "$BASE" --expire 24 2>&1) || true
echo "  CLI output:"
echo "$CLI_OUTPUT" | sed 's/^/    /'

assert_contains "CLI prints Share URL" "Share URL:" "$CLI_OUTPUT"
assert_contains "CLI prints Direct URL" "Direct URL:" "$CLI_OUTPUT"
assert_contains "CLI prints Expires at" "Expires at:" "$CLI_OUTPUT"

# Extract the file ID from the share URL path and use localhost to download
CLI_SHARE_URL=$(echo "$CLI_OUTPUT" | grep "Share URL:" | awk '{print $NF}')
# The URL might point to production domain, extract the ID
CLI_FILE_ID=$(echo "$CLI_SHARE_URL" | grep -oP '[A-Za-z0-9]{16}')
if [[ -n "$CLI_FILE_ID" ]]; then
  CLI_DOWNLOAD=$(curl -s "$BASE/d/$CLI_FILE_ID/cli-test.txt")
  assert_eq "CLI upload content matches" "CLI test content 12345" "$CLI_DOWNLOAD"
else
  fail "CLI: could not extract file ID from share URL"
fi

# ============================================================
# TEST 16: Upload with special characters in filename
# ============================================================
bold "--- Test 16: Special characters in filename ---"
echo -n "special" > "$TEST_DIR/test file (1).txt"
SPECIAL_RESP=$(curl -s -X POST "$BASE/upload" \
  -H "$AUTH_HEADER" \
  -H "content-length: 7" \
  -H "x-filename: test file (1).txt" \
  -H "x-content-type: text/plain" \
  --data-binary @"$TEST_DIR/test file (1).txt")

SPECIAL_ID=$(echo "$SPECIAL_RESP" | json_field id)
assert_contains "special filename in response" "directUrl" "$SPECIAL_RESP"

SPECIAL_DL_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/d/$SPECIAL_ID/test%20file%20%281%29.txt")
assert_http_status "special filename download returns 200" "200" "$SPECIAL_DL_STATUS"

SPECIAL_LANDING=$(curl -s "$BASE/f/$SPECIAL_ID")
assert_contains "landing shows special filename" "test file (1).txt" "$SPECIAL_LANDING"

# ============================================================
# TEST 17: Large simple upload (10MB) + integrity
# ============================================================
bold "--- Test 17: Large simple upload (10MB) ---"
dd if=/dev/urandom of="$TEST_DIR/large.bin" bs=1024 count=10240 2>/dev/null
LARGE_MD5=$(md5sum "$TEST_DIR/large.bin" | awk '{print $1}')
LARGE_SIZE=$(wc -c < "$TEST_DIR/large.bin" | tr -d ' ')

LARGE_RESP=$(curl -s -X POST "$BASE/upload" \
  -H "$AUTH_HEADER" \
  -H "content-length: $LARGE_SIZE" \
  -H "x-filename: large.bin" \
  -H "x-content-type: application/octet-stream" \
  --data-binary @"$TEST_DIR/large.bin")

LARGE_ID=$(echo "$LARGE_RESP" | json_field id)
curl -s "$BASE/d/$LARGE_ID/large.bin" -o "$TEST_DIR/large_dl.bin"
LARGE_DL_MD5=$(md5sum "$TEST_DIR/large_dl.bin" | awk '{print $1}')
assert_eq "large file integrity (md5)" "$LARGE_MD5" "$LARGE_DL_MD5"

# ============================================================
# TEST 18: Concurrent uploads
# ============================================================
bold "--- Test 18: Concurrent uploads ---"
for i in 1 2 3 4 5; do
  echo -n "concurrent-$i" > "$TEST_DIR/concurrent-$i.txt"
done

PIDS=()
for i in 1 2 3 4 5; do
  SIZE=$(wc -c < "$TEST_DIR/concurrent-$i.txt" | tr -d ' ')
  curl -s -X POST "$BASE/upload" \
    -H "$AUTH_HEADER" \
    -H "content-length: $SIZE" \
    -H "x-filename: concurrent-$i.txt" \
    -H "x-content-type: text/plain" \
    --data-binary @"$TEST_DIR/concurrent-$i.txt" \
    -o "$TEST_DIR/concurrent-resp-$i.json" &
  PIDS+=($!)
done

for pid in "${PIDS[@]}"; do
  wait "$pid" || true
done

CONC_PASS=true
for i in 1 2 3 4 5; do
  if [[ ! -f "$TEST_DIR/concurrent-resp-$i.json" ]]; then
    CONC_PASS=false
    continue
  fi
  RESP=$(cat "$TEST_DIR/concurrent-resp-$i.json")
  if [[ "$RESP" != *'"id"'* ]]; then
    CONC_PASS=false
  fi
done

if $CONC_PASS; then
  pass "all 5 concurrent uploads succeeded"
else
  fail "some concurrent uploads failed"
fi

# ============================================================
# TEST 19: Cron cleanup (scheduled event)
# ============================================================
bold "--- Test 19: Cron cleanup ---"
CRON_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/__scheduled" 2>/dev/null || echo "000")
if [[ "$CRON_STATUS" == "200" ]]; then
  pass "cron endpoint triggered successfully"
else
  echo "  SKIP: __scheduled returned $CRON_STATUS (may not be supported in local dev)"
fi

# ============================================================
# TEST 20: CLI with binary file
# ============================================================
bold "--- Test 20: CLI binary upload ---"
dd if=/dev/urandom of="$TEST_DIR/cli-binary.bin" bs=1024 count=256 2>/dev/null
CLI_BIN_MD5=$(md5sum "$TEST_DIR/cli-binary.bin" | awk '{print $1}')

CLI_BIN_OUTPUT=$("$CLI" upload "$TEST_DIR/cli-binary.bin" --server "$BASE" 2>&1) || true
assert_contains "CLI binary prints Share URL" "Share URL:" "$CLI_BIN_OUTPUT"

CLI_BIN_ID=$(echo "$CLI_BIN_OUTPUT" | grep "Share URL:" | awk '{print $NF}' | grep -oP '[A-Za-z0-9]{16}')
if [[ -n "$CLI_BIN_ID" ]]; then
  curl -s "$BASE/d/$CLI_BIN_ID/cli-binary.bin" -o "$TEST_DIR/cli-binary-dl.bin"
  CLI_BIN_DL_MD5=$(md5sum "$TEST_DIR/cli-binary-dl.bin" | awk '{print $1}')
  assert_eq "CLI binary file integrity (md5)" "$CLI_BIN_MD5" "$CLI_BIN_DL_MD5"
else
  fail "CLI binary: could not extract file ID"
fi

# ============================================================
# TEST 21: Folder upload via API (no index.html → directory listing)
# ============================================================
bold "--- Test 21: Folder upload via API (directory listing) ---"

echo "  Step 1: Create folder"
FOLDER_CREATE=$(curl -s -X POST "$BASE/folder/create" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/json" \
  -d '{"expireHours":24}')
echo "  Create response: $FOLDER_CREATE"

FOLDER_ID=$(echo "$FOLDER_CREATE" | json_field id)
assert_contains "folder create returns id" '"id"' "$FOLDER_CREATE"

echo "  Step 2: Upload files"
echo -n "body { color: red; }" > "$TEST_DIR/style.css"
echo -n "hello from readme" > "$TEST_DIR/readme.txt"

F_RESP1=$(curl -s -X PUT \
  "$BASE/folder/upload?id=$FOLDER_ID&path=css/style.css" \
  -H "$AUTH_HEADER" \
  -H "content-length: $(wc -c < "$TEST_DIR/style.css" | tr -d ' ')" \
  --data-binary @"$TEST_DIR/style.css")
assert_contains "folder upload css returns ok" '"ok"' "$F_RESP1"

F_RESP2=$(curl -s -X PUT \
  "$BASE/folder/upload?id=$FOLDER_ID&path=readme.txt" \
  -H "$AUTH_HEADER" \
  -H "content-length: $(wc -c < "$TEST_DIR/readme.txt" | tr -d ' ')" \
  --data-binary @"$TEST_DIR/readme.txt")
assert_contains "folder upload txt returns ok" '"ok"' "$F_RESP2"

echo "  Step 3: Complete folder"
FOLDER_COMPLETE=$(curl -s -X POST "$BASE/folder/complete" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/json" \
  -d "{\"id\":\"$FOLDER_ID\"}")
echo "  Complete response: $FOLDER_COMPLETE"
assert_contains "folder complete returns url" '"url"' "$FOLDER_COMPLETE"

echo "  Step 4: Verify directory listing (public, no auth)"
DIR_LISTING=$(curl -s "$BASE/f/$FOLDER_ID")
assert_contains "directory listing shows css/style.css" "css/style.css" "$DIR_LISTING"
assert_contains "directory listing shows readme.txt" "readme.txt" "$DIR_LISTING"

echo "  Step 5: Serve individual file (public, no auth)"
CSS_CONTENT=$(curl -s "$BASE/f/$FOLDER_ID/css/style.css")
assert_eq "css file content matches" "body { color: red; }" "$CSS_CONTENT"

TXT_CONTENT=$(curl -s "$BASE/f/$FOLDER_ID/readme.txt")
assert_eq "txt file content matches" "hello from readme" "$TXT_CONTENT"

# ============================================================
# TEST 22: Folder with index.html → serves site directly
# ============================================================
bold "--- Test 22: Folder with index.html ---"

SITE_CREATE=$(curl -s -X POST "$BASE/folder/create" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/json" \
  -d '{"expireHours":24}')
SITE_ID=$(echo "$SITE_CREATE" | json_field id)

echo -n "<html><body>Hello Site</body></html>" > "$TEST_DIR/index.html"
curl -s -X PUT \
  "$BASE/folder/upload?id=$SITE_ID&path=index.html" \
  -H "$AUTH_HEADER" \
  -H "content-length: $(wc -c < "$TEST_DIR/index.html" | tr -d ' ')" \
  --data-binary @"$TEST_DIR/index.html" > /dev/null

curl -s -X POST "$BASE/folder/complete" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/json" \
  -d "{\"id\":\"$SITE_ID\"}" > /dev/null

SITE_CONTENT=$(curl -sL "$BASE/f/$SITE_ID/")
assert_contains "index.html served at folder root" "Hello Site" "$SITE_CONTENT"

# ============================================================
# TEST 23: Path traversal rejected (400)
# ============================================================
bold "--- Test 23: Path traversal rejected ---"

TRAV_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X PUT \
  "$BASE/folder/upload?id=$FOLDER_ID&path=../../../etc/passwd" \
  -H "$AUTH_HEADER" \
  -H "content-length: 4" \
  --data-binary "test")
assert_http_status "path traversal returns 400" "400" "$TRAV_STATUS"

MANIFEST_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X PUT \
  "$BASE/folder/upload?id=$FOLDER_ID&path=_manifest.json" \
  -H "$AUTH_HEADER" \
  -H "content-length: 4" \
  --data-binary "test")
assert_http_status "reserved _manifest.json returns 400" "400" "$MANIFEST_STATUS"

# ============================================================
# TEST 24: Security headers on folder-served content
# ============================================================
bold "--- Test 24: Security headers on folder content ---"

SEC_HEADERS=$(curl -s -D- -o /dev/null "$BASE/f/$FOLDER_ID/readme.txt")
assert_contains "has CSP header" "Content-Security-Policy" "$SEC_HEADERS"
assert_contains "has X-Frame-Options" "X-Frame-Options" "$SEC_HEADERS"
assert_contains "has X-Content-Type-Options" "X-Content-Type-Options" "$SEC_HEADERS"

# ============================================================
# TEST 25: CLI folder upload
# ============================================================
bold "--- Test 25: CLI folder upload ---"
mkdir -p "$TEST_DIR/testsite"
echo -n "<html><body>CLI Site</body></html>" > "$TEST_DIR/testsite/index.html"
echo -n "p { margin: 0; }" > "$TEST_DIR/testsite/style.css"

CLI_FOLDER_OUTPUT=$("$CLI" upload "$TEST_DIR/testsite" --server "$BASE" 2>&1) || true
echo "  CLI output:"
echo "$CLI_FOLDER_OUTPUT" | sed 's/^/    /'
assert_contains "CLI folder prints Site URL" "Site URL:" "$CLI_FOLDER_OUTPUT"

# ============================================================
# TEST 26: CLI --zip flag
# ============================================================
bold "--- Test 26: CLI --zip flag ---"
CLI_ZIP_OUTPUT=$("$CLI" upload "$TEST_DIR/testsite" --zip --server "$BASE" 2>&1) || true
echo "  CLI output:"
echo "$CLI_ZIP_OUTPUT" | sed 's/^/    /'
assert_contains "CLI zip prints Share URL" "Share URL:" "$CLI_ZIP_OUTPUT"
assert_contains "CLI zip prints Direct URL" "Direct URL:" "$CLI_ZIP_OUTPUT"

# ============================================================
# TEST 27: Bootstrap only works once (409)
# ============================================================
bold "--- Test 27: Bootstrap only works once ---"
BOOTSTRAP2_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/bootstrap" \
  -H "content-type: application/json" \
  -H "x-bootstrap-token: $BOOTSTRAP_TOKEN" \
  -d '{"email":"admin2@test.com","password":"testpassword123"}')
assert_http_status "second bootstrap returns 409" "409" "$BOOTSTRAP2_STATUS"

# ============================================================
# TEST 28: Login with email/password
# ============================================================
bold "--- Test 28: Login with email/password ---"
LOGIN_RESP=$(curl -s -X POST "$BASE/auth/login" \
  -H "content-type: application/json" \
  -d '{"email":"admin@test.com","password":"testpassword123"}')
assert_contains "login returns token" '"token"' "$LOGIN_RESP"
assert_contains "login returns email" '"email"' "$LOGIN_RESP"

# ============================================================
# TEST 29: Login with wrong password
# ============================================================
bold "--- Test 29: Login with wrong password ---"
BAD_LOGIN_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/login" \
  -H "content-type: application/json" \
  -d '{"email":"admin@test.com","password":"wrongpassword"}')
assert_http_status "wrong password returns 401" "401" "$BAD_LOGIN_STATUS"

# ============================================================
# TEST 30: GET /auth/me
# ============================================================
bold "--- Test 30: GET /auth/me ---"
ME_RESP=$(curl -s "$BASE/auth/me" -H "$AUTH_HEADER")
assert_contains "me returns email" '"admin@test.com"' "$ME_RESP"
assert_contains "me returns is_admin" '"is_admin":true' "$ME_RESP"

# ============================================================
# TEST 31: Create invite (admin only)
# ============================================================
bold "--- Test 31: Create invite ---"
INVITE_RESP=$(curl -s -X POST "$BASE/auth/invite" -H "$AUTH_HEADER")
assert_contains "invite returns code" '"code"' "$INVITE_RESP"
INVITE_CODE=$(echo "$INVITE_RESP" | json_field code)
echo "  Invite code: $INVITE_CODE"

# ============================================================
# TEST 32: Signup with invite code
# ============================================================
bold "--- Test 32: Signup with invite code ---"
SIGNUP_RESP=$(curl -s -X POST "$BASE/auth/signup" \
  -H "content-type: application/json" \
  -d "{\"invite\":\"$INVITE_CODE\",\"email\":\"user@test.com\",\"password\":\"userpass1234\"}")
assert_contains "signup returns id" '"id"' "$SIGNUP_RESP"
assert_contains "signup returns token" '"token"' "$SIGNUP_RESP"
USER_TOKEN=$(echo "$SIGNUP_RESP" | json_field token)

# ============================================================
# TEST 33: Reused invite rejected
# ============================================================
bold "--- Test 33: Reused invite rejected ---"
REUSE_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/signup" \
  -H "content-type: application/json" \
  -d "{\"invite\":\"$INVITE_CODE\",\"email\":\"user2@test.com\",\"password\":\"userpass1234\"}")
assert_http_status "reused invite returns 400" "400" "$REUSE_STATUS"

# ============================================================
# TEST 34: Non-admin cannot create invites
# ============================================================
bold "--- Test 34: Non-admin cannot create invites ---"
NONADMIN_INVITE_STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
  -X POST "$BASE/auth/invite" \
  -H "Authorization: Bearer $USER_TOKEN")
assert_http_status "non-admin invite returns 403" "403" "$NONADMIN_INVITE_STATUS"

# ============================================================
# TEST 35: Device code flow
# ============================================================
bold "--- Test 35: Device code flow ---"

echo "  Step 1: Request device code"
DC_RESP=$(curl -s -X POST "$BASE/auth/device/code")
assert_contains "device code returns device_code" '"device_code"' "$DC_RESP"
assert_contains "device code returns user_code" '"user_code"' "$DC_RESP"
assert_contains "device code returns verification_url" '"verification_url"' "$DC_RESP"

DEVICE_CODE=$(echo "$DC_RESP" | json_field device_code)
USER_CODE=$(echo "$DC_RESP" | json_field user_code)
echo "  Device code: $DEVICE_CODE"
echo "  User code: $USER_CODE"

echo "  Step 2: Poll (should be pending)"
POLL_RESP=$(curl -s -X POST "$BASE/auth/device/poll" \
  -H "content-type: application/json" \
  -d "{\"device_code\":\"$DEVICE_CODE\"}")
assert_contains "poll returns pending" '"pending"' "$POLL_RESP"

echo "  Step 3: Authorize (as admin)"
AUTH_DC_RESP=$(curl -s -X POST "$BASE/auth/device/authorize" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/x-www-form-urlencoded" \
  -d "user_code=$USER_CODE")
assert_contains "device authorize returns success page" "authorized" "$AUTH_DC_RESP"

echo "  Step 4: Poll again (should be authorized)"
POLL2_RESP=$(curl -s -X POST "$BASE/auth/device/poll" \
  -H "content-type: application/json" \
  -d "{\"device_code\":\"$DEVICE_CODE\"}")
assert_contains "poll returns authorized" '"authorized"' "$POLL2_RESP"
assert_contains "poll returns token" '"token"' "$POLL2_RESP"

# ============================================================
# TEST 36: Logout invalidates token
# ============================================================
bold "--- Test 36: Logout invalidates token ---"

# Create a new session to test logout
LOGIN2_RESP=$(curl -s -X POST "$BASE/auth/login" \
  -H "content-type: application/json" \
  -d '{"email":"admin@test.com","password":"testpassword123"}')
LOGOUT_TOKEN=$(echo "$LOGIN2_RESP" | json_field token)

# Verify it works first
ME_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/auth/me" \
  -H "Authorization: Bearer $LOGOUT_TOKEN")
assert_http_status "token works before logout" "200" "$ME_STATUS"

# Logout
curl -s -X POST "$BASE/auth/logout" \
  -H "Authorization: Bearer $LOGOUT_TOKEN" > /dev/null

# Verify it's invalid now
ME_STATUS2=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/auth/me" \
  -H "Authorization: Bearer $LOGOUT_TOKEN")
assert_http_status "token invalid after logout" "401" "$ME_STATUS2"

# ============================================================
# TEST 37: Auth pages return HTML
# ============================================================
bold "--- Test 37: Auth pages return HTML ---"
LOGIN_PAGE=$(curl -s "$BASE/auth/login")
assert_contains "login page is html" "<!DOCTYPE html>" "$LOGIN_PAGE"
assert_contains "login page has form" "form" "$LOGIN_PAGE"

SIGNUP_PAGE=$(curl -s "$BASE/auth/signup")
assert_contains "signup page is html" "<!DOCTYPE html>" "$SIGNUP_PAGE"
assert_contains "signup page has invite field" "invite" "$SIGNUP_PAGE"

# ============================================================
# TEST 38: Downloads remain public (no auth needed)
# ============================================================
bold "--- Test 38: Downloads remain public ---"
# Already tested in test 5, but explicitly verify with no auth header
DL_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/d/$FILE_ID/hello.txt")
assert_http_status "download without auth returns 200" "200" "$DL_STATUS"

# ============================================================
# TEST 39: Invalid bearer token returns 401
# ============================================================
bold "--- Test 39: Invalid bearer token returns 401 ---"
INVALID_TOKEN_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/auth/me" \
  -H "Authorization: Bearer totally-invalid-token-12345")
assert_http_status "invalid bearer token returns 401" "401" "$INVALID_TOKEN_STATUS"

# ============================================================
# TEST 40: Short password rejected on signup
# ============================================================
bold "--- Test 40: Short password rejected ---"
INVITE2_RESP=$(curl -s -X POST "$BASE/auth/invite" -H "$AUTH_HEADER")
INVITE2_CODE=$(echo "$INVITE2_RESP" | json_field code)

SHORT_PW_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/signup" \
  -H "content-type: application/json" \
  -d "{\"invite\":\"$INVITE2_CODE\",\"email\":\"short@test.com\",\"password\":\"abc\"}")
assert_http_status "short password returns 400" "400" "$SHORT_PW_STATUS"

# ============================================================
# TEST 41: Invalid invite code rejected
# ============================================================
bold "--- Test 41: Invalid invite code rejected ---"
BAD_INVITE_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/signup" \
  -H "content-type: application/json" \
  -d '{"invite":"DOESNOTEXIST1234","email":"inv@test.com","password":"validpass123"}')
assert_http_status "invalid invite code returns 400" "400" "$BAD_INVITE_STATUS"

# ============================================================
# TEST 42: Login with nonexistent email
# ============================================================
bold "--- Test 42: Login with nonexistent email ---"
NO_EMAIL_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/login" \
  -H "content-type: application/json" \
  -d '{"email":"nobody@test.com","password":"testpassword123"}')
assert_http_status "nonexistent email returns 401" "401" "$NO_EMAIL_STATUS"

# ============================================================
# TEST 43: Empty body on auth endpoints
# ============================================================
bold "--- Test 43: Empty body on auth endpoints ---"
EMPTY_LOGIN_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/login" \
  -H "content-type: application/json" \
  -d '{}')
assert_http_status "empty login body returns 400" "400" "$EMPTY_LOGIN_STATUS"

EMPTY_SIGNUP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/signup" \
  -H "content-type: application/json" \
  -d '{}')
assert_http_status "empty signup body returns 400" "400" "$EMPTY_SIGNUP_STATUS"

# ============================================================
# TEST 44: Wrong device user code
# ============================================================
bold "--- Test 44: Wrong device user code ---"
WRONG_DC_RESP=$(curl -s -X POST "$BASE/auth/device/authorize" \
  -H "$AUTH_HEADER" \
  -H "content-type: application/x-www-form-urlencoded" \
  -d "user_code=ZZZZ-ZZZZ")
assert_contains "wrong device code shows error" "Invalid" "$WRONG_DC_RESP"

# ============================================================
# TEST 45: Duplicate email signup rejected
# ============================================================
bold "--- Test 45: Duplicate email signup rejected ---"
INVITE3_RESP=$(curl -s -X POST "$BASE/auth/invite" -H "$AUTH_HEADER")
INVITE3_CODE=$(echo "$INVITE3_RESP" | json_field code)

DUP_EMAIL_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/signup" \
  -H "content-type: application/json" \
  -d "{\"invite\":\"$INVITE3_CODE\",\"email\":\"admin@test.com\",\"password\":\"validpass1234\"}")
assert_http_status "duplicate email returns 400" "400" "$DUP_EMAIL_STATUS"

# ============================================================
# TEST 46: Bootstrap without token returns 403
# ============================================================
bold "--- Test 46: Bootstrap without token returns 403 ---"
NO_TOKEN_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/bootstrap" \
  -H "content-type: application/json" \
  -d '{"email":"hack@test.com","password":"testpassword123"}')
assert_http_status "bootstrap without token returns 403" "403" "$NO_TOKEN_STATUS"

# ============================================================
# TEST 47: Invalid email rejected
# ============================================================
bold "--- Test 47: Invalid email rejected ---"
INVALID_EMAIL_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/login" \
  -H "content-type: application/json" \
  -d '{"email":"not-an-email","password":"testpassword123"}')
assert_http_status "invalid email on login returns 400" "400" "$INVALID_EMAIL_STATUS"

# ============================================================
# TEST 48: MPU/folder routes require auth
# ============================================================
bold "--- Test 48: MPU/folder routes require auth ---"
MPU_NO_AUTH=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/mpu/create" \
  -H "content-type: application/json" \
  -d '{"filename":"test.bin","contentType":"application/octet-stream","size":1000,"expireHours":1}')
assert_http_status "mpu/create without auth returns 401" "401" "$MPU_NO_AUTH"

FOLDER_NO_AUTH=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/folder/create" \
  -H "content-type: application/json" \
  -d '{"expireHours":1}')
assert_http_status "folder/create without auth returns 401" "401" "$FOLDER_NO_AUTH"

# ============================================================
# TEST 49: Email case insensitivity
# ============================================================
bold "--- Test 49: Email case insensitivity ---"
CASE_LOGIN_RESP=$(curl -s -X POST "$BASE/auth/login" \
  -H "content-type: application/json" \
  -d '{"email":"ADMIN@TEST.COM","password":"testpassword123"}')
assert_contains "case-insensitive login returns token" '"token"' "$CASE_LOGIN_RESP"

# ============================================================
# Summary
# ============================================================
echo ""
bold "=========================================="
bold "Results: $PASSED passed, $FAILED failed"
bold "=========================================="

if [[ $FAILED -gt 0 ]]; then
  red "Some tests failed!"
  exit 1
else
  green "All tests passed!"
  exit 0
fi
