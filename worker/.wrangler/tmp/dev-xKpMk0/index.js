var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// node_modules/unenv/dist/runtime/_internal/utils.mjs
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");

// node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// node_modules/unenv/dist/runtime/node/console.mjs
import { Writable } from "node:stream";

// node_modules/unenv/dist/runtime/mock/noop.mjs
var noop_default = Object.assign(() => {
}, { __unenv__: true });

// node_modules/unenv/dist/runtime/node/console.mjs
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;

// node_modules/@cloudflare/unenv-preset/dist/runtime/node/console.mjs
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;

// node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-console
globalThis.console = console_default;

// node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};

// node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count3, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};

// node_modules/unenv/dist/runtime/node/internal/process/node-version.mjs
var NODE_VERSION = "22.14.0";

// node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class _Process extends EventEmitter {
  static {
    __name(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};

// node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert: assert2,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

// src/id.ts
var CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
var MAX_UNBIASED = 256 - 256 % CHARS.length;
function generateId(length = 16) {
  let id = "";
  while (id.length < length) {
    const bytes = new Uint8Array(length * 2);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length && id.length < length; i++) {
      if (bytes[i] < MAX_UNBIASED) {
        id += CHARS[bytes[i] % CHARS.length];
      }
    }
  }
  return id;
}
__name(generateId, "generateId");

// src/routes/upload.ts
var MAX_SIMPLE_UPLOAD = 100 * 1024 * 1024;
var DEFAULT_EXPIRE_HOURS = 24;
var MAX_EXPIRE_HOURS = 7 * 24;
async function handleUpload(request, env2, url) {
  const contentLength = parseInt(request.headers.get("content-length") || "0", 10);
  if (contentLength <= 0 || contentLength > MAX_SIMPLE_UPLOAD) {
    return Response.json(
      { error: "Content-Length required, max 100MB for simple upload" },
      { status: 400 }
    );
  }
  const rawFilename = request.headers.get("x-filename") || "upload";
  const filename = rawFilename.slice(0, 255);
  const contentType = (request.headers.get("x-content-type") || "application/octet-stream").slice(0, 255);
  const expireHours = Math.min(
    Math.max(parseInt(request.headers.get("x-expire-hours") || String(DEFAULT_EXPIRE_HOURS), 10) || DEFAULT_EXPIRE_HOURS, 1),
    MAX_EXPIRE_HOURS
  );
  const id = generateId();
  const key = `files/${id}`;
  const now = /* @__PURE__ */ new Date();
  const expiresAt = new Date(now.getTime() + expireHours * 60 * 60 * 1e3);
  const metadata = {
    filename,
    contentType,
    uploadedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    size: String(contentLength)
  };
  await env2.BUCKET.put(key, request.body, {
    customMetadata: metadata,
    httpMetadata: { contentType }
  });
  const encodedFilename = encodeURIComponent(filename);
  const baseUrl = url.origin;
  return Response.json({
    id,
    url: `${baseUrl}/f/${id}`,
    directUrl: `${baseUrl}/d/${id}/${encodedFilename}`,
    expiresAt: expiresAt.toISOString()
  });
}
__name(handleUpload, "handleUpload");

// src/routes/multipart.ts
var DEFAULT_EXPIRE_HOURS2 = 24;
var MAX_EXPIRE_HOURS2 = 7 * 24;
var MAX_MPU_CREATE_BODY_BYTES = 8192;
var FILE_KEY_RE = /^files\/([A-Za-z0-9]{16})$/;
var ID_RE = /^[A-Za-z0-9]{16}$/;
async function safeJsonParse(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
__name(safeJsonParse, "safeJsonParse");
function getStateKeyForFileKey(key) {
  const match = key.match(FILE_KEY_RE);
  if (!match) return null;
  return `files/${match[1]}.__mpu_state.json`;
}
__name(getStateKeyForFileKey, "getStateKeyForFileKey");
async function loadMultipartState(env2, key) {
  const stateKey = getStateKeyForFileKey(key);
  if (!stateKey) return null;
  const stateObj = await env2.BUCKET.get(stateKey);
  if (!stateObj) return null;
  return stateObj.json();
}
__name(loadMultipartState, "loadMultipartState");
async function deleteMultipartState(env2, key) {
  const stateKey = getStateKeyForFileKey(key);
  if (!stateKey) return;
  await env2.BUCKET.delete(stateKey);
}
__name(deleteMultipartState, "deleteMultipartState");
async function handleMpuCreate(request, env2, url, ownerId) {
  const contentLength = Number.parseInt(request.headers.get("content-length") || "", 10);
  if (Number.isFinite(contentLength) && contentLength > MAX_MPU_CREATE_BODY_BYTES) {
    return Response.json({ error: "Request body too large" }, { status: 413 });
  }
  const body = await safeJsonParse(request);
  if (!body || typeof body.filename !== "string" || !Number.isFinite(body.size) || body.size <= 0) {
    return Response.json({ error: "Invalid multipart create request" }, { status: 400 });
  }
  body.filename = body.filename.slice(0, 255);
  if (body.contentType) body.contentType = body.contentType.slice(0, 255);
  const id = generateId();
  const key = `files/${id}`;
  const expireHours = Math.min(
    Math.max(body.expireHours || DEFAULT_EXPIRE_HOURS2, 1),
    MAX_EXPIRE_HOURS2
  );
  const now = /* @__PURE__ */ new Date();
  const expiresAt = new Date(now.getTime() + expireHours * 60 * 60 * 1e3);
  const metadata = {
    filename: body.filename,
    contentType: body.contentType || "application/octet-stream",
    uploadedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    size: String(body.size)
  };
  const mpu = await env2.BUCKET.createMultipartUpload(key, {
    customMetadata: metadata,
    httpMetadata: { contentType: metadata.contentType }
  });
  const stateKey = getStateKeyForFileKey(key);
  const state = {
    id,
    key,
    uploadId: mpu.uploadId,
    ownerId,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString()
  };
  await env2.BUCKET.put(stateKey, JSON.stringify(state), {
    customMetadata: {
      type: "mpu_state",
      expiresAt: expiresAt.toISOString()
    },
    httpMetadata: { contentType: "application/json" }
  });
  return Response.json({
    id,
    key,
    uploadId: mpu.uploadId
  });
}
__name(handleMpuCreate, "handleMpuCreate");
async function handleMpuUploadPart(request, env2, url, ownerId) {
  const key = url.searchParams.get("key");
  const uploadId = url.searchParams.get("uploadId");
  const partNumberStr = url.searchParams.get("partNumber");
  if (!key || !uploadId || !partNumberStr) {
    return Response.json(
      { error: "Missing key, uploadId, or partNumber" },
      { status: 400 }
    );
  }
  const partNumber = parseInt(partNumberStr, 10);
  if (!Number.isInteger(partNumber) || partNumber < 1 || partNumber > 1e4) {
    return Response.json({ error: "Invalid partNumber" }, { status: 400 });
  }
  const state = await loadMultipartState(env2, key);
  if (!state) {
    return Response.json({ error: "Multipart upload not found" }, { status: 404 });
  }
  if (state.ownerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  if (state.uploadId !== uploadId) {
    return Response.json({ error: "Upload ID mismatch" }, { status: 400 });
  }
  if (!request.body) {
    return Response.json({ error: "Request body required" }, { status: 400 });
  }
  const mpu = env2.BUCKET.resumeMultipartUpload(key, uploadId);
  const part = await mpu.uploadPart(partNumber, request.body);
  return Response.json({
    partNumber: part.partNumber,
    etag: part.etag
  });
}
__name(handleMpuUploadPart, "handleMpuUploadPart");
async function handleMpuComplete(request, env2, url, ownerId) {
  const body = await safeJsonParse(request);
  if (!body || !Array.isArray(body.parts) || !body.key || !body.uploadId || !body.id) {
    return Response.json({ error: "Invalid multipart complete request" }, { status: 400 });
  }
  if (!ID_RE.test(body.id)) {
    return Response.json({ error: "Invalid id" }, { status: 400 });
  }
  if (body.filename) body.filename = body.filename.slice(0, 255);
  const state = await loadMultipartState(env2, body.key);
  if (!state) {
    return Response.json({ error: "Multipart upload not found" }, { status: 404 });
  }
  if (state.ownerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  if (state.uploadId !== body.uploadId || state.id !== body.id) {
    return Response.json({ error: "Multipart state mismatch" }, { status: 400 });
  }
  const mpu = env2.BUCKET.resumeMultipartUpload(body.key, body.uploadId);
  await mpu.complete(body.parts);
  await deleteMultipartState(env2, body.key);
  const encodedFilename = encodeURIComponent(body.filename || "download");
  const baseUrl = url.origin;
  const obj = await env2.BUCKET.head(body.key);
  const expiresAt = obj?.customMetadata?.expiresAt || "";
  return Response.json({
    id: body.id,
    url: `${baseUrl}/f/${body.id}`,
    directUrl: `${baseUrl}/d/${body.id}/${encodedFilename}`,
    expiresAt
  });
}
__name(handleMpuComplete, "handleMpuComplete");
async function handleMpuAbort(request, env2, ownerId) {
  const body = await safeJsonParse(request);
  if (!body?.key || !body?.uploadId) {
    return Response.json({ error: "Invalid multipart abort request" }, { status: 400 });
  }
  const state = await loadMultipartState(env2, body.key);
  if (!state) {
    return Response.json({ error: "Multipart upload not found" }, { status: 404 });
  }
  if (state.ownerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  if (state.uploadId !== body.uploadId) {
    return Response.json({ error: "Upload ID mismatch" }, { status: 400 });
  }
  const mpu = env2.BUCKET.resumeMultipartUpload(body.key, body.uploadId);
  await mpu.abort();
  await deleteMultipartState(env2, body.key);
  return Response.json({ ok: true });
}
__name(handleMpuAbort, "handleMpuAbort");

// src/filename.ts
function encodeRFC5987(value) {
  return encodeURIComponent(value).replace(/['()]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`).replace(/\*/g, "%2A");
}
__name(encodeRFC5987, "encodeRFC5987");
function sanitizeFilename(filename) {
  const cleaned = filename.trim().replace(/[\r\n]/g, "").replace(/"/g, "").replace(/[\\/]/g, "_");
  return (cleaned || "download").replace(/[^\x20-\x7E]/g, "_");
}
__name(sanitizeFilename, "sanitizeFilename");

// src/routes/download.ts
async function handleDownload(id, env2) {
  const key = `files/${id}`;
  const object = await env2.BUCKET.get(key);
  if (!object) {
    return Response.json({ error: "File not found" }, { status: 404 });
  }
  const meta = object.customMetadata;
  if (meta.expiresAt && new Date(meta.expiresAt) < /* @__PURE__ */ new Date()) {
    await env2.BUCKET.delete(key);
    return Response.json({ error: "File has expired" }, { status: 410 });
  }
  const filename = meta.filename || "download";
  const contentType = meta.contentType || "application/octet-stream";
  const safeFilename = sanitizeFilename(filename);
  const encodedUtf8Filename = encodeRFC5987(filename);
  return new Response(object.body, {
    headers: {
      "content-type": contentType,
      "content-disposition": `attachment; filename="${safeFilename}"; filename*=UTF-8''${encodedUtf8Filename}`,
      "content-length": meta.size || String(object.size),
      "x-content-type-options": "nosniff"
    }
  });
}
__name(handleDownload, "handleDownload");

// src/pages/escape.ts
function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
__name(escapeHtml, "escapeHtml");

// src/html.ts
function landingPageHtml(filename, size, uploadedAt, downloadUrl) {
  const sizeNum = parseInt(size, 10);
  const formattedSize = formatBytes(sizeNum);
  const uploadDate = new Date(uploadedAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  });
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(filename)} - fshare</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .card {
      background: #1e293b;
      border-radius: 12px;
      padding: 2.5rem;
      max-width: 480px;
      width: 90%;
      box-shadow: 0 4px 24px rgba(0,0,0,0.3);
    }
    .logo { font-size: 1.1rem; color: #64748b; margin-bottom: 1.5rem; }
    .filename {
      font-size: 1.4rem;
      font-weight: 600;
      word-break: break-all;
      margin-bottom: 1rem;
    }
    .meta { color: #94a3b8; font-size: 0.9rem; margin-bottom: 2rem; }
    .meta span { margin-right: 1.5rem; }
    .download-btn {
      display: inline-block;
      background: #3b82f6;
      color: #fff;
      text-decoration: none;
      padding: 0.75rem 2rem;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 500;
      transition: background 0.2s;
    }
    .download-btn:hover { background: #2563eb; }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">fshare</div>
    <div class="filename">${escapeHtml(filename)}</div>
    <div class="meta">
      <span>${formattedSize}</span>
      <span>${uploadDate}</span>
    </div>
    <a href="${escapeHtml(downloadUrl)}" class="download-btn">Download</a>
  </div>
</body>
</html>`;
}
__name(landingPageHtml, "landingPageHtml");
function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const val = bytes / Math.pow(1024, i);
  return `${val.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}
__name(formatBytes, "formatBytes");
function folderLandingPageHtml(id, manifest) {
  const uploadDate = new Date(manifest.uploadedAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  });
  const totalSize = formatBytes(manifest.totalSize);
  const sorted = [...manifest.files].sort((a, b) => a.path.localeCompare(b.path));
  const fileRows = sorted.map((f) => {
    const size = formatBytes(f.size);
    const encodedPath = f.path.split("/").map(encodeURIComponent).join("/");
    const href = `/f/${id}/${encodedPath}`;
    const ext = f.path.includes(".") ? f.path.split(".").pop().toLowerCase() : "";
    const icon = fileIcon(ext);
    const depth = f.path.split("/").length - 1;
    const indent = depth > 0 ? `padding-left:${depth * 1.2}rem` : "";
    const name = f.path.split("/").pop();
    const dir3 = depth > 0 ? f.path.substring(0, f.path.length - name.length) : "";
    return `<tr>
        <td><span class="icon">${icon}</span><a href="${escapeHtml(href)}"${indent ? ` style="${indent}"` : ""}>${dir3 ? `<span class="dir">${escapeHtml(dir3)}</span>` : ""}${escapeHtml(name)}</a></td>
        <td class="size">${size}</td>
      </tr>`;
  }).join("\n");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Shared Folder - fshare</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      padding: 3rem 1rem;
    }
    .container {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 2rem 2.5rem;
      max-width: 760px;
      width: 100%;
      align-self: flex-start;
    }
    .header {
      display: flex;
      align-items: baseline;
      gap: 1rem;
      margin-bottom: 0.5rem;
    }
    .logo { font-size: 1rem; color: #64748b; }
    .title {
      font-size: 1.3rem;
      font-weight: 600;
    }
    .meta {
      color: #94a3b8;
      font-size: 0.85rem;
      margin-bottom: 1.5rem;
      display: flex;
      gap: 1.5rem;
    }
    table { width: 100%; border-collapse: collapse; }
    th {
      text-align: left;
      color: #64748b;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 0.5rem 0;
      border-bottom: 1px solid #334155;
    }
    tr { transition: background 0.1s; }
    tr:hover { background: #253347; }
    td {
      padding: 0.5rem 0;
      border-bottom: 1px solid #1e293b;
      font-size: 0.9rem;
    }
    td:first-child { display: flex; align-items: center; gap: 0.5rem; }
    .icon { color: #64748b; font-size: 0.85rem; flex-shrink: 0; width: 1.2rem; text-align: center; }
    td a { color: #e2e8f0; text-decoration: none; }
    td a:hover { color: #60a5fa; }
    .dir { color: #64748b; }
    .size { text-align: right; color: #64748b; font-size: 0.85rem; font-variant-numeric: tabular-nums; }
    th.size { text-align: right; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <span class="logo">fshare</span>
      <span class="title">Shared Folder</span>
    </div>
    <div class="meta">
      <span>${manifest.fileCount} files</span>
      <span>${totalSize}</span>
      <span>${uploadDate}</span>
    </div>
    <table>
      <thead><tr><th>Name</th><th class="size">Size</th></tr></thead>
      <tbody>${fileRows}</tbody>
    </table>
  </div>
</body>
</html>`;
}
__name(folderLandingPageHtml, "folderLandingPageHtml");
function fileIcon(ext) {
  switch (ext) {
    case "html":
    case "htm":
      return "&#9671;";
    case "css":
      return "#";
    case "js":
    case "ts":
    case "jsx":
    case "tsx":
      return "{ }";
    case "json":
      return "{ }";
    case "md":
    case "txt":
    case "log":
      return "&#9776;";
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "svg":
    case "webp":
    case "ico":
      return "&#9633;";
    case "mp4":
    case "m4v":
    case "mov":
    case "webm":
    case "avi":
      return "&#9655;";
    case "mp3":
    case "wav":
    case "ogg":
    case "m4a":
    case "flac":
      return "&#9835;";
    case "zip":
    case "tar":
    case "gz":
    case "bz2":
    case "xz":
    case "7z":
      return "&#9744;";
    case "pdf":
      return "&#9645;";
    default:
      return "&#9702;";
  }
}
__name(fileIcon, "fileIcon");

// src/routes/landing.ts
var LANDING_HEADERS = {
  "content-type": "text/html;charset=UTF-8",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"
};
async function handleLanding(id, env2) {
  const manifestObj = await env2.BUCKET.get(`files/${id}/_manifest.json`);
  if (manifestObj) {
    const manifest = await manifestObj.json();
    if (new Date(manifest.expiresAt) < /* @__PURE__ */ new Date()) {
      return Response.json({ error: "Folder has expired" }, { status: 410 });
    }
    const hasIndex = manifest.files.some((f) => f.path === "index.html");
    if (hasIndex) {
      return new Response(null, {
        status: 302,
        headers: { location: `/f/${id}/` }
      });
    }
    const html2 = folderLandingPageHtml(id, manifest);
    return new Response(html2, { headers: LANDING_HEADERS });
  }
  const key = `files/${id}`;
  const object = await env2.BUCKET.head(key);
  if (!object) {
    return Response.json({ error: "File not found" }, { status: 404 });
  }
  const meta = object.customMetadata;
  if (meta.expiresAt && new Date(meta.expiresAt) < /* @__PURE__ */ new Date()) {
    await env2.BUCKET.delete(key);
    return Response.json({ error: "File has expired" }, { status: 410 });
  }
  const encodedFilename = encodeURIComponent(meta.filename);
  const downloadUrl = `/d/${id}/${encodedFilename}`;
  const html = landingPageHtml(
    meta.filename,
    meta.size,
    meta.uploadedAt,
    downloadUrl
  );
  return new Response(html, { headers: LANDING_HEADERS });
}
__name(handleLanding, "handleLanding");

// src/mime.ts
var MIME_TYPES = {
  // Web
  ".html": "text/html",
  ".htm": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  // Images
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".avif": "image/avif",
  // Fonts
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".eot": "application/vnd.ms-fontobject",
  // Media
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  // Documents
  ".pdf": "application/pdf",
  ".zip": "application/zip",
  ".gz": "application/gzip",
  ".tar": "application/x-tar",
  ".txt": "text/plain",
  ".csv": "text/csv",
  ".md": "text/markdown",
  ".yaml": "text/yaml",
  ".yml": "text/yaml",
  ".toml": "text/plain",
  // Source
  ".ts": "text/plain",
  ".tsx": "text/plain",
  ".jsx": "text/plain",
  ".py": "text/plain",
  ".rs": "text/plain",
  ".go": "text/plain",
  ".java": "text/plain",
  ".c": "text/plain",
  ".cpp": "text/plain",
  ".h": "text/plain",
  ".sh": "text/plain"
};
function lookupMime(path) {
  const dot = path.lastIndexOf(".");
  if (dot === -1) return "application/octet-stream";
  const ext = path.slice(dot).toLowerCase();
  return MIME_TYPES[ext] || "application/octet-stream";
}
__name(lookupMime, "lookupMime");

// src/routes/folder.ts
var MAX_FILES_PER_FOLDER = 1e3;
var MAX_FILE_SIZE = 100 * 1024 * 1024;
var DEFAULT_EXPIRE_HOURS3 = 24;
var MAX_EXPIRE_HOURS3 = 7 * 24;
var RESERVED_PATHS = /* @__PURE__ */ new Set(["_manifest.json"]);
var ID_RE2 = /^[A-Za-z0-9]{16}$/;
var MAX_PATH_LENGTH = 512;
function isValidPath(path) {
  if (!path || path.length > MAX_PATH_LENGTH || path.includes("\0") || path.includes("\\") || path.startsWith("/") || path.includes("..")) {
    return false;
  }
  if (RESERVED_PATHS.has(path)) {
    return false;
  }
  return true;
}
__name(isValidPath, "isValidPath");
async function safeJsonParse2(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
__name(safeJsonParse2, "safeJsonParse");
async function handleFolderCreate(request, env2, url, ownerId) {
  const body = await safeJsonParse2(request);
  if (!body) {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }
  const expireHours = Math.min(
    Math.max((body.expireHours ?? DEFAULT_EXPIRE_HOURS3) || DEFAULT_EXPIRE_HOURS3, 1),
    MAX_EXPIRE_HOURS3
  );
  const id = generateId();
  const now = /* @__PURE__ */ new Date();
  const expiresAt = new Date(now.getTime() + expireHours * 60 * 60 * 1e3);
  const manifest = {
    type: "folder",
    fileCount: 0,
    totalSize: 0,
    uploadedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    files: []
  };
  await env2.BUCKET.put(`files/${id}/_manifest.json`, JSON.stringify(manifest), {
    customMetadata: {
      type: "folder",
      ownerId,
      uploadedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString()
    },
    httpMetadata: { contentType: "application/json" }
  });
  return Response.json({ id, expiresAt: expiresAt.toISOString() });
}
__name(handleFolderCreate, "handleFolderCreate");
async function handleFolderUpload(request, env2, url, ownerId) {
  const id = url.searchParams.get("id");
  const path = url.searchParams.get("path");
  if (!id || !path) {
    return Response.json({ error: "Missing id or path parameter" }, { status: 400 });
  }
  if (!ID_RE2.test(id)) {
    return Response.json({ error: "Invalid id" }, { status: 400 });
  }
  if (!isValidPath(path)) {
    return Response.json({ error: "Invalid file path" }, { status: 400 });
  }
  const manifestObj = await env2.BUCKET.get(`files/${id}/_manifest.json`);
  if (!manifestObj) {
    return Response.json({ error: "Folder not found" }, { status: 404 });
  }
  const manifestOwnerId = manifestObj.customMetadata?.ownerId;
  if (!manifestOwnerId || manifestOwnerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  const manifest = await manifestObj.json();
  if (manifest.fileCount >= MAX_FILES_PER_FOLDER) {
    return Response.json({ error: `Maximum ${MAX_FILES_PER_FOLDER} files per folder` }, { status: 400 });
  }
  const contentLengthHeader = request.headers.get("content-length");
  const contentLength = Number.parseInt(contentLengthHeader || "", 10);
  if (!contentLengthHeader || !Number.isFinite(contentLength) || contentLength <= 0) {
    return Response.json({ error: "Content-Length required" }, { status: 400 });
  }
  if (contentLength > MAX_FILE_SIZE) {
    return Response.json({ error: "File too large (max 100MB per file)" }, { status: 400 });
  }
  const contentType = lookupMime(path);
  const key = `files/${id}/${path}`;
  await env2.BUCKET.put(key, request.body, {
    customMetadata: {
      folderId: id,
      expiresAt: manifest.expiresAt
    },
    httpMetadata: { contentType }
  });
  manifest.files.push({ path, size: contentLength, contentType });
  manifest.fileCount = manifest.files.length;
  manifest.totalSize += contentLength;
  await env2.BUCKET.put(`files/${id}/_manifest.json`, JSON.stringify(manifest), {
    customMetadata: {
      type: "folder",
      ownerId: manifestOwnerId,
      uploadedAt: manifest.uploadedAt,
      expiresAt: manifest.expiresAt
    },
    httpMetadata: { contentType: "application/json" }
  });
  return Response.json({ ok: true, path, size: contentLength });
}
__name(handleFolderUpload, "handleFolderUpload");
async function handleFolderComplete(request, env2, url, ownerId) {
  const body = await safeJsonParse2(request);
  if (!body) {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }
  const { id } = body;
  if (!id) {
    return Response.json({ error: "Missing id" }, { status: 400 });
  }
  if (!ID_RE2.test(id)) {
    return Response.json({ error: "Invalid id" }, { status: 400 });
  }
  const manifestObj = await env2.BUCKET.get(`files/${id}/_manifest.json`);
  if (!manifestObj) {
    return Response.json({ error: "Folder not found" }, { status: 404 });
  }
  const manifestOwnerId = manifestObj.customMetadata?.ownerId;
  if (!manifestOwnerId || manifestOwnerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  const manifest = await manifestObj.json();
  return Response.json({
    id,
    url: `/f/${id}/`,
    fileCount: manifest.fileCount,
    totalSize: manifest.totalSize,
    expiresAt: manifest.expiresAt
  });
}
__name(handleFolderComplete, "handleFolderComplete");
async function validateFolderOwnership(env2, folderId, ownerId) {
  if (!ID_RE2.test(folderId)) {
    return Response.json({ error: "Invalid folder id" }, { status: 400 });
  }
  const manifestObj = await env2.BUCKET.get(`files/${folderId}/_manifest.json`);
  if (!manifestObj) {
    return Response.json({ error: "Folder not found" }, { status: 404 });
  }
  const manifestOwnerId = manifestObj.customMetadata?.ownerId;
  if (!manifestOwnerId || manifestOwnerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  const manifest = await manifestObj.json();
  return { manifest, manifestOwnerId };
}
__name(validateFolderOwnership, "validateFolderOwnership");
async function handleFolderMpuCreate(request, env2, url, ownerId) {
  const body = await safeJsonParse2(request);
  if (!body?.folderId || !body?.path) {
    return Response.json({ error: "Missing folderId or path" }, { status: 400 });
  }
  if (!isValidPath(body.path)) {
    return Response.json({ error: "Invalid file path" }, { status: 400 });
  }
  const result = await validateFolderOwnership(env2, body.folderId, ownerId);
  if (result instanceof Response) return result;
  const contentType = lookupMime(body.path);
  const key = `files/${body.folderId}/${body.path}`;
  const mpu = await env2.BUCKET.createMultipartUpload(key, {
    customMetadata: {
      folderId: body.folderId,
      expiresAt: result.manifest.expiresAt
    },
    httpMetadata: { contentType }
  });
  return Response.json({
    key,
    uploadId: mpu.uploadId
  });
}
__name(handleFolderMpuCreate, "handleFolderMpuCreate");
async function handleFolderMpuUploadPart(request, env2, url, ownerId) {
  const folderId = url.searchParams.get("folderId");
  const key = url.searchParams.get("key");
  const uploadId = url.searchParams.get("uploadId");
  const partNumberStr = url.searchParams.get("partNumber");
  if (!folderId || !key || !uploadId || !partNumberStr) {
    return Response.json({ error: "Missing folderId, key, uploadId, or partNumber" }, { status: 400 });
  }
  const partNumber = parseInt(partNumberStr, 10);
  if (!Number.isInteger(partNumber) || partNumber < 1 || partNumber > 1e4) {
    return Response.json({ error: "Invalid partNumber" }, { status: 400 });
  }
  if (!key.startsWith(`files/${folderId}/`)) {
    return Response.json({ error: "Key does not match folder" }, { status: 400 });
  }
  const result = await validateFolderOwnership(env2, folderId, ownerId);
  if (result instanceof Response) return result;
  if (!request.body) {
    return Response.json({ error: "Request body required" }, { status: 400 });
  }
  const mpu = env2.BUCKET.resumeMultipartUpload(key, uploadId);
  const part = await mpu.uploadPart(partNumber, request.body);
  return Response.json({
    partNumber: part.partNumber,
    etag: part.etag
  });
}
__name(handleFolderMpuUploadPart, "handleFolderMpuUploadPart");
async function handleFolderMpuComplete(request, env2, url, ownerId) {
  const body = await safeJsonParse2(request);
  if (!body?.folderId || !body?.path || !body?.key || !body?.uploadId || !Array.isArray(body?.parts)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!isValidPath(body.path)) {
    return Response.json({ error: "Invalid file path" }, { status: 400 });
  }
  if (!body.key.startsWith(`files/${body.folderId}/`)) {
    return Response.json({ error: "Key does not match folder" }, { status: 400 });
  }
  const result = await validateFolderOwnership(env2, body.folderId, ownerId);
  if (result instanceof Response) return result;
  const { manifest, manifestOwnerId } = result;
  const mpu = env2.BUCKET.resumeMultipartUpload(body.key, body.uploadId);
  await mpu.complete(body.parts);
  const contentType = lookupMime(body.path);
  const size = body.size || 0;
  manifest.files.push({ path: body.path, size, contentType });
  manifest.fileCount = manifest.files.length;
  manifest.totalSize += size;
  await env2.BUCKET.put(`files/${body.folderId}/_manifest.json`, JSON.stringify(manifest), {
    customMetadata: {
      type: "folder",
      ownerId: manifestOwnerId,
      uploadedAt: manifest.uploadedAt,
      expiresAt: manifest.expiresAt
    },
    httpMetadata: { contentType: "application/json" }
  });
  return Response.json({ ok: true, path: body.path, size });
}
__name(handleFolderMpuComplete, "handleFolderMpuComplete");

// src/routes/folder-serve.ts
var SECURITY_HEADERS = {
  // Uploaded content is untrusted. Sandbox pages and disable script execution.
  "Content-Security-Policy": [
    "sandbox",
    "default-src 'none'",
    "img-src 'self' data: blob:",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "media-src 'self'",
    "connect-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'"
  ].join("; "),
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer"
};
function isValidSubpath(subpath) {
  if (!subpath || subpath.length > 512 || subpath.includes("\0") || subpath.includes("..") || subpath.includes("\\") || subpath.startsWith("/")) {
    return false;
  }
  if (subpath === "_manifest.json") {
    return false;
  }
  return true;
}
__name(isValidSubpath, "isValidSubpath");
async function handleFolderServe(id, subpath, env2) {
  const manifestObj = await env2.BUCKET.get(`files/${id}/_manifest.json`);
  if (!manifestObj) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  const manifest = await manifestObj.json();
  if (new Date(manifest.expiresAt) < /* @__PURE__ */ new Date()) {
    return Response.json({ error: "Folder has expired" }, { status: 410 });
  }
  if (!subpath || subpath === "" || subpath === "/") {
    const indexObj = await env2.BUCKET.get(`files/${id}/index.html`);
    if (indexObj) {
      return new Response(indexObj.body, {
        headers: {
          "content-type": "text/html;charset=UTF-8",
          ...SECURITY_HEADERS
        }
      });
    }
    const html = folderLandingPageHtml(id, manifest);
    return new Response(html, {
      headers: {
        "content-type": "text/html;charset=UTF-8",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"
      }
    });
  }
  if (!isValidSubpath(subpath)) {
    return Response.json({ error: "Invalid path" }, { status: 400 });
  }
  const key = `files/${id}/${subpath}`;
  const object = await env2.BUCKET.get(key);
  if (!object) {
    return Response.json({ error: "File not found" }, { status: 404 });
  }
  const contentType = lookupMime(subpath);
  return new Response(object.body, {
    headers: {
      "content-type": contentType,
      "content-length": String(object.size),
      ...SECURITY_HEADERS
    }
  });
}
__name(handleFolderServe, "handleFolderServe");

// src/auth/password.ts
var ITERATIONS = 1e5;
var HASH_LENGTH = 32;
var SALT_LENGTH = 16;
function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
__name(toBase64, "toBase64");
function fromBase64(str) {
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
__name(fromBase64, "fromBase64");
async function deriveKey(password, salt) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  return crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: ITERATIONS,
      hash: "SHA-256"
    },
    keyMaterial,
    HASH_LENGTH * 8
  );
}
__name(deriveKey, "deriveKey");
async function hashPassword(password) {
  const salt = new Uint8Array(SALT_LENGTH);
  crypto.getRandomValues(salt);
  const hashBuffer = await deriveKey(password, salt);
  return {
    hash: toBase64(hashBuffer),
    salt: toBase64(salt.buffer)
  };
}
__name(hashPassword, "hashPassword");
async function verifyPassword(password, storedHash, storedSalt) {
  const salt = fromBase64(storedSalt);
  const hashBuffer = await deriveKey(password, salt);
  const computedBytes = new Uint8Array(hashBuffer);
  const storedBytes = fromBase64(storedHash);
  if (computedBytes.length !== storedBytes.length) {
    return false;
  }
  return crypto.subtle.timingSafeEqual(computedBytes, storedBytes);
}
__name(verifyPassword, "verifyPassword");

// src/auth/session.ts
var SESSION_DURATION_DAYS = 30;
var COOKIE_MAX_AGE = SESSION_DURATION_DAYS * 24 * 60 * 60;
var MAX_SESSIONS_PER_USER = 10;
async function createSession(env2, userId, userAgent) {
  const token = generateId(32);
  const now = /* @__PURE__ */ new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1e3);
  await env2.DB.prepare(
    "INSERT INTO sessions (token, user_id, created_at, expires_at, user_agent) VALUES (?, ?, ?, ?, ?)"
  ).bind(token, userId, now.toISOString(), expiresAt.toISOString(), userAgent).run();
  await env2.DB.prepare(
    "DELETE FROM sessions WHERE user_id = ? AND token NOT IN (SELECT token FROM sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?)"
  ).bind(userId, userId, MAX_SESSIONS_PER_USER).run();
  return token;
}
__name(createSession, "createSession");
var SESSION_TOKEN_RE = /^[A-Za-z0-9]{16,64}$/;
async function validateSession(env2, token) {
  if (!SESSION_TOKEN_RE.test(token)) {
    return null;
  }
  const row = await env2.DB.prepare(
    "SELECT s.user_id, s.expires_at, u.email, u.is_admin FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.token = ?"
  ).bind(token).first();
  if (!row) return null;
  if (new Date(row.expires_at) < /* @__PURE__ */ new Date()) {
    await env2.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    return null;
  }
  return {
    userId: row.user_id,
    email: row.email,
    isAdmin: row.is_admin === 1
  };
}
__name(validateSession, "validateSession");
async function deleteSession(env2, token) {
  await env2.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
}
__name(deleteSession, "deleteSession");
function setSessionCookie(token) {
  return `fshare_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${COOKIE_MAX_AGE}`;
}
__name(setSessionCookie, "setSessionCookie");
function clearSessionCookie() {
  return "fshare_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0";
}
__name(clearSessionCookie, "clearSessionCookie");
function getTokenFromRequest(request, options = {}) {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  if (!options.allowCookie) {
    return null;
  }
  const cookie = request.headers.get("cookie");
  if (cookie) {
    const match = cookie.match(/fshare_session=([^\s;]+)/);
    if (match) return match[1];
  }
  return null;
}
__name(getTokenFromRequest, "getTokenFromRequest");

// src/auth/middleware.ts
async function requireAuth(request, env2, options = {}) {
  const token = getTokenFromRequest(request, {
    allowCookie: options.allowCookie ?? false
  });
  if (!token) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }
  const session = await validateSession(env2, token);
  if (!session) {
    return Response.json({ error: "Invalid or expired session" }, { status: 401 });
  }
  return {
    id: session.userId,
    email: session.email,
    is_admin: session.isAdmin
  };
}
__name(requireAuth, "requireAuth");
function checkOrigin(request) {
  const url = new URL(request.url);
  const expectedHost = url.hostname;
  const origin = request.headers.get("origin");
  if (origin && origin !== "null") {
    try {
      return new URL(origin).hostname === expectedHost;
    } catch {
      return false;
    }
  }
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).hostname === expectedHost;
    } catch {
      return false;
    }
  }
  return true;
}
__name(checkOrigin, "checkOrigin");

// src/auth/rate-limit.ts
var DEFAULT_RETRY_AFTER = 60;
function getClientIp(request) {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim().slice(0, 128);
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 128);
  }
  return "unknown";
}
__name(getClientIp, "getClientIp");
async function checkRateLimit(env2, key, limit, windowSeconds) {
  const nowSec = Math.floor(Date.now() / 1e3);
  const safeWindowSeconds = Math.max(windowSeconds, 1);
  const windowStart = nowSec - nowSec % safeWindowSeconds;
  try {
    const row = await env2.DB.prepare(
      `INSERT INTO rate_limits (rl_key, window_start, count)
       VALUES (?, ?, 1)
       ON CONFLICT(rl_key) DO UPDATE SET
         count = CASE
           WHEN rate_limits.window_start = excluded.window_start THEN rate_limits.count + 1
           ELSE 1
         END,
         window_start = CASE
           WHEN rate_limits.window_start = excluded.window_start THEN rate_limits.window_start
           ELSE excluded.window_start
         END
       RETURNING count`
    ).bind(key, windowStart).first();
    const count3 = row?.count ?? 1;
    return {
      limited: count3 > limit,
      retryAfter: Math.max(1, safeWindowSeconds - nowSec % safeWindowSeconds)
    };
  } catch (err) {
    console.error("Rate-limit check failed:", err);
    return { limited: false, retryAfter: DEFAULT_RETRY_AFTER };
  }
}
__name(checkRateLimit, "checkRateLimit");

// src/auth/device.ts
var USER_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var DEVICE_CODE_EXPIRY_MINUTES = 15;
function generateUserCode() {
  const maxUnbiased = 256 - 256 % USER_CODE_CHARS.length;
  let code = "";
  while (code.length < 8) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length && code.length < 8; i++) {
      if (bytes[i] < maxUnbiased) {
        code += USER_CODE_CHARS[bytes[i] % USER_CODE_CHARS.length];
      }
    }
  }
  return code.slice(0, 4) + "-" + code.slice(4);
}
__name(generateUserCode, "generateUserCode");
async function createDeviceCode(env2) {
  const deviceCode = generateId(32);
  const userCode = generateUserCode();
  const now = /* @__PURE__ */ new Date();
  const expiresAt = new Date(now.getTime() + DEVICE_CODE_EXPIRY_MINUTES * 60 * 1e3);
  await env2.DB.prepare(
    "INSERT INTO device_codes (device_code, user_code, created_at, expires_at, status) VALUES (?, ?, ?, ?, 'pending')"
  ).bind(deviceCode, userCode, now.toISOString(), expiresAt.toISOString()).run();
  return {
    device_code: deviceCode,
    user_code: userCode,
    expires_at: expiresAt.toISOString()
  };
}
__name(createDeviceCode, "createDeviceCode");
async function pollDeviceCode(env2, deviceCode) {
  const authorized = await env2.DB.prepare(
    "DELETE FROM device_codes WHERE device_code = ? AND status = 'authorized' AND session_token IS NOT NULL RETURNING session_token"
  ).bind(deviceCode).first();
  if (authorized) {
    return { status: "authorized", token: authorized.session_token };
  }
  const row = await env2.DB.prepare(
    "SELECT status, expires_at FROM device_codes WHERE device_code = ?"
  ).bind(deviceCode).first();
  if (!row) {
    return { status: "not_found" };
  }
  if (new Date(row.expires_at) < /* @__PURE__ */ new Date()) {
    await env2.DB.prepare("DELETE FROM device_codes WHERE device_code = ?").bind(deviceCode).run();
    return { status: "expired" };
  }
  return { status: "pending" };
}
__name(pollDeviceCode, "pollDeviceCode");
async function authorizeDeviceCode(env2, userCode, userId, userAgent) {
  const sessionToken = await createSession(env2, userId, userAgent || "CLI device code flow");
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const result = await env2.DB.prepare(
    "UPDATE device_codes SET status = 'authorized', user_id = ?, session_token = ? WHERE user_code = ? AND status = 'pending' AND expires_at > ?"
  ).bind(userId, sessionToken, userCode, now).run();
  if ((result.meta.changes ?? 0) === 0) {
    await env2.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(sessionToken).run();
    const row = await env2.DB.prepare(
      "SELECT status, expires_at FROM device_codes WHERE user_code = ?"
    ).bind(userCode).first();
    if (!row) {
      return { success: false, error: "Invalid code" };
    }
    if (new Date(row.expires_at) < /* @__PURE__ */ new Date()) {
      await env2.DB.prepare("DELETE FROM device_codes WHERE user_code = ?").bind(userCode).run();
      return { success: false, error: "Code expired" };
    }
    return { success: false, error: "Code already used" };
  }
  return { success: true };
}
__name(authorizeDeviceCode, "authorizeDeviceCode");

// src/pages/login.ts
var AUTH_PAGE_HEADERS = {
  "content-type": "text/html;charset=UTF-8",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "same-origin"
};
var AUTH_PAGE_HEADERS_WITH_SCRIPT = {
  ...AUTH_PAGE_HEADERS,
  "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
};
function loginPageHtml(error3, next) {
  const errorHtml = error3 ? `<div class="error">${escapeHtml(error3)}</div>` : "";
  const nextHtml = next ? `<input type="hidden" name="next" value="${escapeHtml(next)}">` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login - fshare</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 2.5rem;
      width: 100%;
      max-width: 400px;
      margin: 1rem;
    }
    h1 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }
    .subtitle {
      color: #94a3b8;
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
    }
    label {
      display: block;
      font-size: 0.85rem;
      font-weight: 500;
      margin-bottom: 0.4rem;
      color: #cbd5e1;
    }
    input {
      width: 100%;
      padding: 0.6rem 0.75rem;
      background: #0f172a;
      border: 1px solid #475569;
      border-radius: 6px;
      color: #e2e8f0;
      font-size: 0.95rem;
      margin-bottom: 1rem;
      outline: none;
    }
    input:focus {
      border-color: #3b82f6;
    }
    button {
      width: 100%;
      padding: 0.65rem;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #2563eb; }
    .error {
      background: #7f1d1d;
      border: 1px solid #991b1b;
      color: #fca5a5;
      padding: 0.6rem 0.75rem;
      border-radius: 6px;
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }
    .link {
      text-align: center;
      margin-top: 1.25rem;
      font-size: 0.85rem;
      color: #94a3b8;
    }
    .link a { color: #60a5fa; text-decoration: none; }
    .link a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="card">
    <h1>fshare</h1>
    <p class="subtitle">Sign in to your account</p>
    ${errorHtml}
    <form method="POST" action="/auth/login">
      ${nextHtml}
      <label for="email">Email</label>
      <input type="email" id="email" name="email" required autocomplete="email">
      <label for="password">Password</label>
      <input type="password" id="password" name="password" required autocomplete="current-password">
      <button type="submit">Sign in</button>
    </form>
    <div class="link">
      Have an invite? <a href="/auth/signup">Create account</a>
    </div>
  </div>
</body>
</html>`;
}
__name(loginPageHtml, "loginPageHtml");

// src/pages/signup.ts
function signupPageHtml(error3) {
  const errorHtml = error3 ? `<div class="error">${escapeHtml(error3)}</div>` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sign Up - fshare</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 2.5rem;
      width: 100%;
      max-width: 400px;
      margin: 1rem;
    }
    h1 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }
    .subtitle {
      color: #94a3b8;
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
    }
    label {
      display: block;
      font-size: 0.85rem;
      font-weight: 500;
      margin-bottom: 0.4rem;
      color: #cbd5e1;
    }
    input {
      width: 100%;
      padding: 0.6rem 0.75rem;
      background: #0f172a;
      border: 1px solid #475569;
      border-radius: 6px;
      color: #e2e8f0;
      font-size: 0.95rem;
      margin-bottom: 1rem;
      outline: none;
    }
    input:focus {
      border-color: #3b82f6;
    }
    button {
      width: 100%;
      padding: 0.65rem;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #2563eb; }
    .error {
      background: #7f1d1d;
      border: 1px solid #991b1b;
      color: #fca5a5;
      padding: 0.6rem 0.75rem;
      border-radius: 6px;
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }
    .link {
      text-align: center;
      margin-top: 1.25rem;
      font-size: 0.85rem;
      color: #94a3b8;
    }
    .link a { color: #60a5fa; text-decoration: none; }
    .link a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="card">
    <h1>fshare</h1>
    <p class="subtitle">Create your account with an invite code</p>
    ${errorHtml}
    <form method="POST" action="/auth/signup">
      <label for="invite">Invite Code</label>
      <input type="text" id="invite" name="invite" required placeholder="Enter your invite code">
      <label for="email">Email</label>
      <input type="email" id="email" name="email" required autocomplete="email">
      <label for="password">Password</label>
      <input type="password" id="password" name="password" required autocomplete="new-password" minlength="8">
      <button type="submit">Create Account</button>
    </form>
    <div class="link">
      Already have an account? <a href="/auth/login">Sign in</a>
    </div>
  </div>
</body>
</html>`;
}
__name(signupPageHtml, "signupPageHtml");

// src/pages/device-verify.ts
function deviceVerifyPageHtml(error3, success) {
  const errorHtml = error3 ? `<div class="error">${escapeHtml(error3)}</div>` : "";
  const successHtml = success ? `<div class="success">Device authorized! You can close this page.</div>` : "";
  const formHtml = success ? "" : `<form method="POST" action="/auth/device/authorize">
      <label for="user_code">Device Code</label>
      <input type="text" id="user_code" name="user_code" required
        placeholder="XXXX-XXXX" maxlength="9" autocomplete="off"
        style="text-align:center; font-size:1.5rem; letter-spacing:0.15em; text-transform:uppercase;">
      <button type="submit">Authorize Device</button>
    </form>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Authorize Device - fshare</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 2.5rem;
      width: 100%;
      max-width: 400px;
      margin: 1rem;
      text-align: center;
    }
    h1 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }
    .subtitle {
      color: #94a3b8;
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
    }
    label {
      display: block;
      font-size: 0.85rem;
      font-weight: 500;
      margin-bottom: 0.4rem;
      color: #cbd5e1;
      text-align: left;
    }
    input {
      width: 100%;
      padding: 0.75rem;
      background: #0f172a;
      border: 1px solid #475569;
      border-radius: 6px;
      color: #e2e8f0;
      font-family: "SF Mono", Menlo, Consolas, monospace;
      margin-bottom: 1rem;
      outline: none;
    }
    input:focus {
      border-color: #3b82f6;
    }
    button {
      width: 100%;
      padding: 0.65rem;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #2563eb; }
    .error {
      background: #7f1d1d;
      border: 1px solid #991b1b;
      color: #fca5a5;
      padding: 0.6rem 0.75rem;
      border-radius: 6px;
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }
    .success {
      background: #14532d;
      border: 1px solid #166534;
      color: #86efac;
      padding: 0.6rem 0.75rem;
      border-radius: 6px;
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>fshare</h1>
    <p class="subtitle">Enter the code shown on your device</p>
    ${errorHtml}
    ${successHtml}
    ${formHtml}
  </div>
  <script>
    const input = document.getElementById('user_code');
    if (input) {
      input.addEventListener('input', function(e) {
        let v = this.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
        if (v.length > 4) v = v.slice(0, 4) + '-' + v.slice(4, 8);
        this.value = v;
      });
    }
  <\/script>
</body>
</html>`;
}
__name(deviceVerifyPageHtml, "deviceVerifyPageHtml");

// src/routes/auth.ts
function timingSafeEqual(a, b) {
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}
__name(timingSafeEqual, "timingSafeEqual");
var MAX_AUTH_BODY_BYTES = 4096;
var MAX_PASSWORD_LENGTH = 128;
var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
async function readRequestTextWithLimit(request, maxBytes) {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throw new Error("Request body too large");
    }
  }
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("Request body too large");
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return new TextDecoder().decode(merged);
}
__name(readRequestTextWithLimit, "readRequestTextWithLimit");
async function parseFormOrJson(request) {
  const text = await readRequestTextWithLimit(request, MAX_AUTH_BODY_BYTES);
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    if (!text.trim()) return {};
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error("Invalid JSON body");
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Invalid JSON body");
    }
    const result2 = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "string") {
        result2[key] = value;
      }
    }
    return result2;
  }
  const params = new URLSearchParams(text);
  const result = {};
  for (const [key, value] of params) {
    result[key] = value;
  }
  return result;
}
__name(parseFormOrJson, "parseFormOrJson");
function tooManyRequestsResponse(retryAfter) {
  return Response.json(
    { error: "Too many requests. Please try again shortly." },
    {
      status: 429,
      headers: { "retry-after": String(retryAfter) }
    }
  );
}
__name(tooManyRequestsResponse, "tooManyRequestsResponse");
async function enforceRateLimit(request, env2, scope, limit, windowSeconds) {
  const ip = getClientIp(request);
  const { limited, retryAfter } = await checkRateLimit(
    env2,
    `${scope}:${ip}`,
    limit,
    windowSeconds
  );
  if (limited) {
    return tooManyRequestsResponse(retryAfter);
  }
  return null;
}
__name(enforceRateLimit, "enforceRateLimit");
function validateEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (normalized.length > 254) return null;
  if (!EMAIL_REGEX.test(normalized)) return null;
  return normalized;
}
__name(validateEmail, "validateEmail");
function validatePassword(password) {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > MAX_PASSWORD_LENGTH) return "Password must be at most 128 characters";
  return null;
}
__name(validatePassword, "validatePassword");
function htmlResponse(body, status, withScript = false) {
  return new Response(body, {
    status,
    headers: withScript ? AUTH_PAGE_HEADERS_WITH_SCRIPT : AUTH_PAGE_HEADERS
  });
}
__name(htmlResponse, "htmlResponse");
async function handleAuthRoutes(request, env2, url) {
  try {
    const path = url.pathname;
    const method = request.method;
    if (method === "GET" && path === "/auth/login") {
      const next = url.searchParams.get("next") || void 0;
      return htmlResponse(loginPageHtml(void 0, next), 200);
    }
    if (method === "GET" && path === "/auth/signup") {
      return htmlResponse(signupPageHtml(), 200);
    }
    if (method === "POST" && path === "/auth/bootstrap") {
      return handleBootstrap(request, env2);
    }
    if (method === "POST" && path === "/auth/signup") {
      return handleSignup(request, env2);
    }
    if (method === "POST" && path === "/auth/login") {
      return handleLogin(request, env2);
    }
    if (method === "POST" && path === "/auth/logout") {
      return handleLogout(request, env2);
    }
    if (method === "GET" && path === "/auth/me") {
      return handleMe(request, env2);
    }
    if (method === "POST" && path === "/auth/invite") {
      return handleCreateInvite(request, env2);
    }
    if (method === "POST" && path === "/auth/device/code") {
      return handleDeviceCode(request, env2, url);
    }
    if (method === "POST" && path === "/auth/device/poll") {
      return handleDevicePoll(request, env2);
    }
    if (method === "GET" && path === "/auth/device/verify") {
      return handleDeviceVerifyPage(request, env2);
    }
    if (method === "POST" && path === "/auth/device/authorize") {
      return handleDeviceAuthorize(request, env2);
    }
    return null;
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "Request body too large") {
        return Response.json({ error: "Request body too large" }, { status: 413 });
      }
      if (err.message === "Invalid JSON body") {
        return Response.json({ error: "Invalid JSON body" }, { status: 400 });
      }
    }
    throw err;
  }
}
__name(handleAuthRoutes, "handleAuthRoutes");
async function handleBootstrap(request, env2) {
  const limited = await enforceRateLimit(request, env2, "auth-bootstrap", 5, 300);
  if (limited) return limited;
  const configuredToken = (env2.BOOTSTRAP_TOKEN || "").trim();
  if (!configuredToken) {
    return Response.json({ error: "Bootstrap is disabled: BOOTSTRAP_TOKEN is not configured" }, { status: 503 });
  }
  const providedToken = request.headers.get("x-bootstrap-token") || "";
  if (!timingSafeEqual(providedToken, configuredToken)) {
    return Response.json({ error: "Invalid bootstrap token" }, { status: 403 });
  }
  const body = await parseFormOrJson(request);
  const { email: rawEmail, password } = body;
  if (!rawEmail || !password) {
    return Response.json({ error: "Email and password required" }, { status: 400 });
  }
  const email = validateEmail(rawEmail);
  if (!email) {
    return Response.json({ error: "Invalid email address" }, { status: 400 });
  }
  const pwError = validatePassword(password);
  if (pwError) {
    return Response.json({ error: pwError }, { status: 400 });
  }
  const { hash, salt } = await hashPassword(password);
  const userId = generateId();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const insertResult = await env2.DB.prepare(
    "INSERT INTO users (id, email, password_hash, password_salt, is_admin, created_at) SELECT ?, ?, ?, ?, 1, ? WHERE NOT EXISTS (SELECT 1 FROM users)"
  ).bind(userId, email, hash, salt, now).run();
  if ((insertResult.meta.changes ?? 0) === 0) {
    return Response.json({ error: "Users already exist. Bootstrap is disabled." }, { status: 409 });
  }
  const token = await createSession(env2, userId, request.headers.get("user-agent"));
  return Response.json(
    { id: userId, email, is_admin: true, token },
    {
      status: 201,
      headers: { "set-cookie": setSessionCookie(token) }
    }
  );
}
__name(handleBootstrap, "handleBootstrap");
async function handleSignup(request, env2) {
  const limited = await enforceRateLimit(request, env2, "auth-signup", 20, 300);
  if (limited) return limited;
  const body = await parseFormOrJson(request);
  const { invite, email: rawEmail, password } = body;
  const isForm = (request.headers.get("content-type") || "").includes("form");
  if (!invite || !rawEmail || !password) {
    const msg = "Invite code, email, and password are required";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }
  const email = validateEmail(rawEmail);
  if (!email) {
    const msg = "Invalid email address";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }
  const pwError = validatePassword(password);
  if (pwError) {
    if (isForm) {
      return htmlResponse(signupPageHtml(pwError), 400);
    }
    return Response.json({ error: pwError }, { status: 400 });
  }
  const inviteRow = await env2.DB.prepare("SELECT * FROM invites WHERE code = ?").bind(invite).first();
  if (!inviteRow) {
    const msg = "Invalid invite code";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }
  if (inviteRow.used_by) {
    const msg = "Invite code already used";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }
  const existing = await env2.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (existing) {
    const msg = "Email already in use";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }
  const { hash, salt } = await hashPassword(password);
  const userId = generateId();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  try {
    await env2.DB.prepare(
      "INSERT INTO users (id, email, password_hash, password_salt, is_admin, created_at, invited_by) VALUES (?, ?, ?, ?, 0, ?, ?)"
    ).bind(userId, email, hash, salt, now, inviteRow.created_by).run();
  } catch {
    const msg = "Email already in use";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }
  const reserveResult = await env2.DB.prepare(
    "UPDATE invites SET used_by = ?, used_at = ? WHERE code = ? AND used_by IS NULL"
  ).bind(userId, now, invite).run();
  if ((reserveResult.meta.changes ?? 0) === 0) {
    await env2.DB.prepare("DELETE FROM users WHERE id = ?").bind(userId).run();
    const msg = "Invite code already used";
    if (isForm) {
      return htmlResponse(signupPageHtml(msg), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }
  const token = await createSession(env2, userId, request.headers.get("user-agent"));
  if (isForm) {
    return new Response(null, {
      status: 302,
      headers: {
        location: "/",
        "set-cookie": setSessionCookie(token)
      }
    });
  }
  return Response.json(
    { id: userId, email, is_admin: false, token },
    {
      status: 201,
      headers: { "set-cookie": setSessionCookie(token) }
    }
  );
}
__name(handleSignup, "handleSignup");
async function handleLogin(request, env2) {
  const limited = await enforceRateLimit(request, env2, "auth-login", 20, 300);
  if (limited) return limited;
  const body = await parseFormOrJson(request);
  const { email: rawEmail, password, next } = body;
  const isForm = (request.headers.get("content-type") || "").includes("form");
  const redirectTo = next && /^\/[a-zA-Z]/.test(next) && !next.includes("//") ? next : "/";
  if (!rawEmail || !password) {
    const msg = "Email and password required";
    if (isForm) {
      return htmlResponse(loginPageHtml(msg, next), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }
  const email = validateEmail(rawEmail);
  if (!email) {
    const msg = "Invalid email or password";
    if (isForm) {
      return htmlResponse(loginPageHtml(msg, next), 400);
    }
    return Response.json({ error: msg }, { status: 400 });
  }
  const user = await env2.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
  const invalidMsg = "Invalid email or password";
  if (!user) {
    if (isForm) {
      return htmlResponse(loginPageHtml(invalidMsg, next), 401);
    }
    return Response.json({ error: invalidMsg }, { status: 401 });
  }
  const valid = await verifyPassword(password, user.password_hash, user.password_salt);
  if (!valid) {
    if (isForm) {
      return htmlResponse(loginPageHtml(invalidMsg, next), 401);
    }
    return Response.json({ error: invalidMsg }, { status: 401 });
  }
  const token = await createSession(env2, user.id, request.headers.get("user-agent"));
  if (isForm) {
    return new Response(null, {
      status: 302,
      headers: {
        location: redirectTo,
        "set-cookie": setSessionCookie(token)
      }
    });
  }
  return Response.json(
    {
      id: user.id,
      email: user.email,
      is_admin: user.is_admin === 1,
      token
    },
    {
      headers: { "set-cookie": setSessionCookie(token) }
    }
  );
}
__name(handleLogin, "handleLogin");
async function handleLogout(request, env2) {
  const token = getTokenFromRequest(request, { allowCookie: true });
  if (token) {
    await deleteSession(env2, token);
  }
  return Response.json(
    { ok: true },
    {
      headers: { "set-cookie": clearSessionCookie() }
    }
  );
}
__name(handleLogout, "handleLogout");
async function handleMe(request, env2) {
  const auth = await requireAuth(request, env2);
  if (auth instanceof Response) return auth;
  return Response.json({
    id: auth.id,
    email: auth.email,
    is_admin: auth.is_admin
  });
}
__name(handleMe, "handleMe");
async function handleCreateInvite(request, env2) {
  const limited = await enforceRateLimit(request, env2, "auth-invite", 30, 300);
  if (limited) return limited;
  const auth = await requireAuth(request, env2);
  if (auth instanceof Response) return auth;
  if (!auth.is_admin) {
    return Response.json({ error: "Admin access required" }, { status: 403 });
  }
  const code = generateId();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  await env2.DB.prepare(
    "INSERT INTO invites (code, created_by, created_at) VALUES (?, ?, ?)"
  ).bind(code, auth.id, now).run();
  return Response.json({ code }, { status: 201 });
}
__name(handleCreateInvite, "handleCreateInvite");
async function handleDeviceCode(request, env2, url) {
  const limited = await enforceRateLimit(request, env2, "auth-device-code", 30, 300);
  if (limited) return limited;
  const result = await createDeviceCode(env2);
  return Response.json({
    device_code: result.device_code,
    user_code: result.user_code,
    verification_url: `${url.origin}/auth/device/verify`,
    expires_at: result.expires_at,
    interval: 5
  });
}
__name(handleDeviceCode, "handleDeviceCode");
async function handleDevicePoll(request, env2) {
  const limited = await enforceRateLimit(request, env2, "auth-device-poll", 150, 300);
  if (limited) return limited;
  const body = await parseFormOrJson(request);
  const { device_code } = body;
  if (!device_code) {
    return Response.json({ error: "device_code required" }, { status: 400 });
  }
  if (!/^[A-Za-z0-9]{16,64}$/.test(device_code)) {
    return Response.json({ error: "Invalid device code" }, { status: 400 });
  }
  const result = await pollDeviceCode(env2, device_code);
  if (result.status === "not_found") {
    return Response.json({ error: "Invalid device code" }, { status: 404 });
  }
  if (result.status === "expired") {
    return Response.json({ error: "Device code expired" }, { status: 410 });
  }
  if (result.status === "authorized" && result.token) {
    return Response.json({ status: "authorized", token: result.token });
  }
  return Response.json({ status: "pending" });
}
__name(handleDevicePoll, "handleDevicePoll");
async function handleDeviceVerifyPage(request, env2) {
  const auth = await requireAuth(request, env2, { allowCookie: true });
  if (auth instanceof Response) {
    return new Response(null, {
      status: 302,
      headers: { location: "/auth/login?next=/auth/device/verify" }
    });
  }
  return htmlResponse(deviceVerifyPageHtml(), 200, true);
}
__name(handleDeviceVerifyPage, "handleDeviceVerifyPage");
async function handleDeviceAuthorize(request, env2) {
  const limited = await enforceRateLimit(request, env2, "auth-device-authorize", 40, 300);
  if (limited) return limited;
  const auth = await requireAuth(request, env2, { allowCookie: true });
  if (auth instanceof Response) return auth;
  if (!checkOrigin(request)) {
    return Response.json({ error: "Invalid origin" }, { status: 403 });
  }
  const fetchMode = request.headers.get("sec-fetch-mode");
  if (fetchMode && fetchMode !== "navigate") {
    return Response.json({ error: "Invalid request mode" }, { status: 403 });
  }
  const body = await parseFormOrJson(request);
  const { user_code } = body;
  if (!user_code) {
    return htmlResponse(deviceVerifyPageHtml("Please enter a device code"), 400, true);
  }
  const normalized = user_code.toUpperCase().replace(/\s/g, "");
  if (!/^[A-Z2-9-]{8,9}$/.test(normalized)) {
    return htmlResponse(deviceVerifyPageHtml("Invalid code format"), 400, true);
  }
  const formatted = normalized.includes("-") ? normalized : normalized.slice(0, 4) + "-" + normalized.slice(4);
  const result = await authorizeDeviceCode(env2, formatted, auth.id, request.headers.get("user-agent"));
  if (!result.success) {
    return htmlResponse(deviceVerifyPageHtml(result.error), 400, true);
  }
  return htmlResponse(deviceVerifyPageHtml(void 0, true), 200, true);
}
__name(handleDeviceAuthorize, "handleDeviceAuthorize");

// src/cleanup.ts
async function cleanupAbandonedMultipartUploads(env2) {
  let cleaned = 0;
  let cursor;
  const now = /* @__PURE__ */ new Date();
  const staleThreshold = new Date(now.getTime() - 24 * 60 * 60 * 1e3);
  do {
    const listed = await env2.BUCKET.list({
      prefix: "files/",
      cursor,
      limit: 500
    });
    for (const object of listed.objects) {
      if (!object.key.endsWith(".__mpu_state.json")) continue;
      if (!object.customMetadata?.type || object.customMetadata.type !== "mpu_state") continue;
      const expiresAt = object.customMetadata.expiresAt;
      const isExpired = expiresAt && new Date(expiresAt) < now;
      const isStale = object.uploaded < staleThreshold;
      if (!isExpired && !isStale) continue;
      try {
        const stateObj = await env2.BUCKET.get(object.key);
        if (stateObj) {
          const state = await stateObj.json();
          try {
            const mpu = env2.BUCKET.resumeMultipartUpload(state.key, state.uploadId);
            await mpu.abort();
          } catch {
          }
        }
      } catch {
      }
      await env2.BUCKET.delete(object.key);
      cleaned++;
    }
    cursor = listed.truncated ? listed.cursor : void 0;
  } while (cursor);
  return cleaned;
}
__name(cleanupAbandonedMultipartUploads, "cleanupAbandonedMultipartUploads");
async function cleanupExpiredFiles(env2) {
  let deleted = 0;
  let cursor;
  const now = /* @__PURE__ */ new Date();
  const folderIdsToClean = [];
  do {
    const listed = await env2.BUCKET.list({
      prefix: "files/",
      cursor,
      limit: 500
    });
    const toDelete = [];
    for (const object of listed.objects) {
      const expiresAt = object.customMetadata?.expiresAt;
      if (expiresAt && new Date(expiresAt) < now) {
        toDelete.push(object.key);
        if (object.key.endsWith("/_manifest.json") && object.customMetadata?.type === "folder") {
          const match = object.key.match(/^files\/([^/]+)\/_manifest\.json$/);
          if (match) {
            folderIdsToClean.push(match[1]);
          }
        }
      }
    }
    if (toDelete.length > 0) {
      await env2.BUCKET.delete(toDelete);
      deleted += toDelete.length;
    }
    cursor = listed.truncated ? listed.cursor : void 0;
  } while (cursor);
  for (const folderId of folderIdsToClean) {
    let folderCursor;
    do {
      const listed = await env2.BUCKET.list({
        prefix: `files/${folderId}/`,
        cursor: folderCursor,
        limit: 500
      });
      const keys = listed.objects.map((o) => o.key);
      if (keys.length > 0) {
        await env2.BUCKET.delete(keys);
        deleted += keys.length;
      }
      folderCursor = listed.truncated ? listed.cursor : void 0;
    } while (folderCursor);
  }
  return deleted;
}
__name(cleanupExpiredFiles, "cleanupExpiredFiles");
async function cleanupExpiredAuth(env2) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const nowSec = Math.floor(Date.now() / 1e3);
  const sessionsResult = await env2.DB.prepare(
    "DELETE FROM sessions WHERE expires_at < ?"
  ).bind(now).run();
  const deviceCodesResult = await env2.DB.prepare(
    "DELETE FROM device_codes WHERE expires_at < ?"
  ).bind(now).run();
  let rateLimitsDeleted = 0;
  try {
    const rateLimitsResult = await env2.DB.prepare(
      "DELETE FROM rate_limits WHERE window_start < ?"
    ).bind(nowSec - 24 * 60 * 60).run();
    rateLimitsDeleted = rateLimitsResult.meta.changes ?? 0;
  } catch (err) {
    console.error("Rate-limit cleanup failed:", err);
  }
  return {
    sessions: sessionsResult.meta.changes ?? 0,
    deviceCodes: deviceCodesResult.meta.changes ?? 0,
    rateLimits: rateLimitsDeleted
  };
}
__name(cleanupExpiredAuth, "cleanupExpiredAuth");

// src/homepage.ts
function homepageHtml(baseUrl) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>fshare - fast file sharing</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      min-height: 100vh;
    }
    .container {
      max-width: 720px;
      margin: 0 auto;
      padding: 4rem 1.5rem;
    }
    h1 {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }
    .tagline {
      color: #94a3b8;
      font-size: 1.15rem;
      margin-bottom: 3rem;
    }
    h2 {
      font-size: 1.3rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: #f1f5f9;
    }
    .section { margin-bottom: 2.5rem; }
    .downloads {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 0.75rem;
    }
    .dl-card {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 1rem 1.25rem;
      text-decoration: none;
      color: #e2e8f0;
      transition: border-color 0.2s, background 0.2s;
    }
    .dl-card:hover {
      border-color: #3b82f6;
      background: #1e3a5f;
    }
    .dl-icon {
      font-size: 1.5rem;
      flex-shrink: 0;
      width: 2rem;
      text-align: center;
    }
    .dl-info .dl-os { font-weight: 600; font-size: 0.95rem; }
    .dl-info .dl-arch { color: #94a3b8; font-size: 0.8rem; }
    code, .code-block {
      font-family: "SF Mono", Menlo, Consolas, monospace;
      background: #1e293b;
      border-radius: 6px;
    }
    code {
      padding: 0.15em 0.4em;
      font-size: 0.88em;
    }
    .code-block {
      padding: 1rem 1.25rem;
      overflow-x: auto;
      font-size: 0.88rem;
      line-height: 1.6;
      color: #cbd5e1;
      border: 1px solid #334155;
      white-space: pre;
    }
    .code-block .comment { color: #64748b; }
    .code-block .prompt { color: #94a3b8; }
    .features {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1rem;
    }
    .feature {
      background: #1e293b;
      border-radius: 8px;
      padding: 1.25rem;
    }
    .feature-title {
      font-weight: 600;
      font-size: 0.95rem;
      margin-bottom: 0.3rem;
    }
    .feature-desc {
      color: #94a3b8;
      font-size: 0.85rem;
      line-height: 1.5;
    }
    .footer {
      margin-top: 4rem;
      padding-top: 2rem;
      border-top: 1px solid #1e293b;
      color: #64748b;
      font-size: 0.85rem;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>fshare</h1>
    <p class="tagline">Fast, simple file sharing from the command line. Upload a file, get a link.</p>

    <div class="section">
      <h2>Download</h2>
      <div class="downloads">
        <a href="${baseUrl}/releases/fshare-macos-arm64" class="dl-card">
          <div class="dl-icon">\uF8FF</div>
          <div class="dl-info">
            <div class="dl-os">macOS</div>
            <div class="dl-arch">Apple Silicon (arm64)</div>
          </div>
        </a>
        <a href="${baseUrl}/releases/fshare-macos-amd64" class="dl-card">
          <div class="dl-icon">\uF8FF</div>
          <div class="dl-info">
            <div class="dl-os">macOS</div>
            <div class="dl-arch">Intel (x86_64)</div>
          </div>
        </a>
        <a href="${baseUrl}/releases/fshare-linux-arm64" class="dl-card">
          <div class="dl-icon">&#x1F427;</div>
          <div class="dl-info">
            <div class="dl-os">Linux</div>
            <div class="dl-arch">arm64</div>
          </div>
        </a>
        <a href="${baseUrl}/releases/fshare-linux-amd64" class="dl-card">
          <div class="dl-icon">&#x1F427;</div>
          <div class="dl-info">
            <div class="dl-os">Linux</div>
            <div class="dl-arch">x86_64</div>
          </div>
        </a>
        <a href="${baseUrl}/releases/fshare-windows-amd64.exe" class="dl-card">
          <div class="dl-icon">&#x1F3AA;</div>
          <div class="dl-info">
            <div class="dl-os">Windows</div>
            <div class="dl-arch">x86_64</div>
          </div>
        </a>
      </div>
    </div>

    <div class="section">
      <h2>Quick Start</h2>
      <div class="code-block">
<span class="comment"># Install (macOS & Linux)</span>
<span class="prompt">$</span> curl -fsSL ${baseUrl}/install.sh | sh

<span class="comment"># Or install manually</span>
<span class="prompt">$</span> curl -fsSL ${baseUrl}/releases/fshare-macos-arm64 -o fshare
<span class="prompt">$</span> chmod +x fshare
<span class="prompt">$</span> sudo mv fshare /usr/local/bin/

<span class="comment"># Share a file</span>
<span class="prompt">$</span> fshare upload myfile.zip
  Share URL:    ${baseUrl}/f/AbCdEfGhIjKlMnOp
  Direct URL:   ${baseUrl}/d/AbCdEfGhIjKlMnOp/myfile.zip
  Expires at:   2025-01-02T12:00:00Z

<span class="comment"># Custom expiry (up to 168 hours / 7 days)</span>
<span class="prompt">$</span> fshare upload myfile.zip --expire 72

<span class="comment"># Share an entire folder (served as a static site)</span>
<span class="prompt">$</span> fshare upload ./my-site/
  Site URL:     ${baseUrl}/f/AbCdEfGhIjKlMnOp/

<span class="comment"># Share a folder as a zip file</span>
<span class="prompt">$</span> fshare upload ./my-folder/ --zip
      </div>
    </div>

    <div class="section">
      <h2>Features</h2>
      <div class="features">
        <div class="feature">
          <div class="feature-title">Simple</div>
          <div class="feature-desc">One command, one link. Invite-only access keeps things clean.</div>
        </div>
        <div class="feature">
          <div class="feature-title">Fast</div>
          <div class="feature-desc">Powered by Cloudflare's global edge network with R2 storage.</div>
        </div>
        <div class="feature">
          <div class="feature-title">Folder Upload</div>
          <div class="feature-desc">Upload entire folders as static sites, or zip them with --zip.</div>
        </div>
        <div class="feature">
          <div class="feature-title">Large Files</div>
          <div class="feature-desc">Supports files over 1GB via automatic multipart uploads.</div>
        </div>
        <div class="feature">
          <div class="feature-title">Ephemeral</div>
          <div class="feature-desc">Files auto-expire after 24h by default (configurable up to 7 days).</div>
        </div>
        <div class="feature">
          <div class="feature-title">Progress Bar</div>
          <div class="feature-desc">Real-time upload progress with speed and ETA.</div>
        </div>
        <div class="feature">
          <div class="feature-title">Cross-platform</div>
          <div class="feature-desc">Native binaries for macOS, Linux, and Windows.</div>
        </div>
      </div>
    </div>

    <div class="footer">
      fshare &mdash; invite-only file sharing. Files auto-expire.
    </div>
  </div>
</body>
</html>`;
}
__name(homepageHtml, "homepageHtml");

// src/index.ts
import installScript from "./fdd6787f0eacea025acbc0e98f7a99c2895d5466-install-script.txt";
var src_default = {
  async fetch(request, env2) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    try {
      if (method === "GET" && path === "/health") {
        return Response.json({ status: "ok" });
      }
      if (path.startsWith("/auth/")) {
        const authResponse = await handleAuthRoutes(request, env2, url);
        if (authResponse) return authResponse;
      }
      if (method === "POST" && path === "/upload") {
        const auth = await requireAuth(request, env2);
        if (auth instanceof Response) return auth;
        return handleUpload(request, env2, url);
      }
      if (method === "POST" && path === "/mpu/create") {
        const auth = await requireAuth(request, env2);
        if (auth instanceof Response) return auth;
        return handleMpuCreate(request, env2, url, auth.id);
      }
      if (method === "PUT" && path === "/mpu/upload") {
        const auth = await requireAuth(request, env2);
        if (auth instanceof Response) return auth;
        return handleMpuUploadPart(request, env2, url, auth.id);
      }
      if (method === "POST" && path === "/mpu/complete") {
        const auth = await requireAuth(request, env2);
        if (auth instanceof Response) return auth;
        return handleMpuComplete(request, env2, url, auth.id);
      }
      if (method === "POST" && path === "/mpu/abort") {
        const auth = await requireAuth(request, env2);
        if (auth instanceof Response) return auth;
        return handleMpuAbort(request, env2, auth.id);
      }
      if (method === "POST" && path === "/folder/create") {
        const auth = await requireAuth(request, env2);
        if (auth instanceof Response) return auth;
        return handleFolderCreate(request, env2, url, auth.id);
      }
      if (method === "PUT" && path === "/folder/upload") {
        const auth = await requireAuth(request, env2);
        if (auth instanceof Response) return auth;
        return handleFolderUpload(request, env2, url, auth.id);
      }
      if (method === "POST" && path === "/folder/complete") {
        const auth = await requireAuth(request, env2);
        if (auth instanceof Response) return auth;
        return handleFolderComplete(request, env2, url, auth.id);
      }
      if (method === "POST" && path === "/folder/mpu/create") {
        const auth = await requireAuth(request, env2);
        if (auth instanceof Response) return auth;
        return handleFolderMpuCreate(request, env2, url, auth.id);
      }
      if (method === "PUT" && path === "/folder/mpu/upload") {
        const auth = await requireAuth(request, env2);
        if (auth instanceof Response) return auth;
        return handleFolderMpuUploadPart(request, env2, url, auth.id);
      }
      if (method === "POST" && path === "/folder/mpu/complete") {
        const auth = await requireAuth(request, env2);
        if (auth instanceof Response) return auth;
        return handleFolderMpuComplete(request, env2, url, auth.id);
      }
      const downloadMatch = path.match(/^\/d\/([A-Za-z0-9]{16})\/.+$/);
      if ((method === "GET" || method === "HEAD") && downloadMatch) {
        return handleDownload(downloadMatch[1], env2);
      }
      const folderServeMatch = path.match(/^\/f\/([A-Za-z0-9]{16})\/(.*)$/);
      if (method === "GET" && folderServeMatch) {
        return handleFolderServe(folderServeMatch[1], folderServeMatch[2], env2);
      }
      const landingMatch = path.match(/^\/f\/([A-Za-z0-9]{16})$/);
      if (method === "GET" && landingMatch) {
        return handleLanding(landingMatch[1], env2);
      }
      const releaseMatch = path.match(/^\/releases\/(fshare-[A-Za-z0-9._-]+)$/);
      if (method === "GET" && releaseMatch) {
        const key = `releases/${releaseMatch[1]}`;
        const object = await env2.BUCKET.get(key);
        if (!object) {
          return Response.json({ error: "Release not found" }, { status: 404 });
        }
        const filename = releaseMatch[1];
        const safeFilename = sanitizeFilename(filename);
        const encodedUtf8Filename = encodeRFC5987(filename);
        return new Response(object.body, {
          headers: {
            "content-type": "application/octet-stream",
            "content-disposition": `attachment; filename="${safeFilename}"; filename*=UTF-8''${encodedUtf8Filename}`,
            "content-length": String(object.size),
            "cache-control": "public, max-age=3600",
            "x-content-type-options": "nosniff"
          }
        });
      }
      if (method === "GET" && path === "/install.sh") {
        return new Response(installScript, {
          headers: { "content-type": "text/plain; charset=utf-8" }
        });
      }
      if (method === "GET" && path === "/") {
        return new Response(homepageHtml(url.origin), {
          headers: { "content-type": "text/html;charset=UTF-8" }
        });
      }
      return Response.json({ error: "Not found" }, { status: 404 });
    } catch (err) {
      console.error("Unhandled error:", err);
      return Response.json({ error: "Internal server error" }, { status: 500 });
    }
  },
  async scheduled(_controller, env2, ctx) {
    ctx.waitUntil(
      Promise.all([
        cleanupExpiredFiles(env2).then((count3) => {
          console.log(`Cleanup: deleted ${count3} expired files`);
        }),
        cleanupExpiredAuth(env2).then((counts) => {
          console.log(`Cleanup: deleted ${counts.sessions} expired sessions, ${counts.deviceCodes} expired device codes, ${counts.rateLimits} stale rate-limit rows`);
        }),
        cleanupAbandonedMultipartUploads(env2).then((count3) => {
          console.log(`Cleanup: aborted ${count3} abandoned multipart uploads`);
        })
      ])
    );
  }
};

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } catch (e) {
    const error3 = reduceError(e);
    return Response.json(error3, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-D0DfBB/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = src_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env2, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env2, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env2, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env2, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-D0DfBB/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env2, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env2, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env2, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env2, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env2, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env2, ctx) => {
      this.env = env2;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
