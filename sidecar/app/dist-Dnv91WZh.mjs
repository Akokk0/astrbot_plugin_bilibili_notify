import { a as __require, t as __commonJSMin } from "./rolldown-runtime-DlpNvrWU.mjs";
import { t as require_dist$1 } from "./dist-BJ-DqMkE.mjs";
import { t as require_dist$2 } from "./dist-B1OoHiME.mjs";
//#region ../../node_modules/http-cookie-agent/dist/utils/create_cookie_header_value.js
var require_create_cookie_header_value = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.createCookieHeaderValue = createCookieHeaderValue;
	var _toughCookie = require_dist$2();
	function createCookieHeaderValue({ cookieOptions, passedValues, requestUrl }) {
		const { jar } = cookieOptions;
		const cookies = jar.getCookiesSync(requestUrl);
		const cookiesMap = new Map(cookies.map((cookie) => [cookie.key, cookie]));
		for (const passedValue of passedValues) {
			if (typeof passedValue !== "string") continue;
			for (const str of passedValue.split(";")) {
				const cookie = _toughCookie.Cookie.parse(str.trim());
				if (cookie != null) cookiesMap.set(cookie.key, cookie);
			}
		}
		return Array.from(cookiesMap.values()).map((cookie) => cookie.cookieString()).join("; ");
	}
}));
//#endregion
//#region ../../node_modules/http-cookie-agent/dist/utils/save_cookies_from_header.js
var require_save_cookies_from_header = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.saveCookiesFromHeader = saveCookiesFromHeader;
	function saveCookiesFromHeader({ cookieOptions, cookies, requestUrl }) {
		const { jar } = cookieOptions;
		for (const cookie of [cookies].flat()) {
			if (cookie == null) continue;
			jar.setCookieSync(cookie, requestUrl, { ignoreError: true });
		}
	}
}));
//#endregion
//#region ../../node_modules/http-cookie-agent/dist/utils/validate_cookie_options.js
var require_validate_cookie_options = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.validateCookieOptions = validateCookieOptions;
	function validateCookieOptions(opts) {
		if (!("jar" in opts)) throw new TypeError("invalid cookies.jar");
		if (!opts.jar.store.synchronous) throw new TypeError("an asynchronous cookie store is not supported.");
	}
}));
//#endregion
//#region ../../node_modules/http-cookie-agent/dist/http/create_cookie_agent.js
var require_create_cookie_agent = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.createCookieAgent = createCookieAgent;
	var _nodeUrl = _interopRequireDefault(__require("node:url"));
	var _create_cookie_header_value = require_create_cookie_header_value();
	var _save_cookies_from_header = require_save_cookies_from_header();
	var _validate_cookie_options = require_validate_cookie_options();
	function _interopRequireDefault(e) {
		return e && e.__esModule ? e : { default: e };
	}
	const kCookieOptions = Symbol("cookieOptions");
	const kReimplicitHeader = Symbol("reimplicitHeader");
	const kRecreateFirstChunk = Symbol("recreateFirstChunk");
	const kOverrideRequest = Symbol("overrideRequest");
	function createCookieAgent(BaseAgentClass) {
		class CookieAgent extends BaseAgentClass {
			constructor(...params) {
				const { cookies: cookieOptions } = params.find((opt) => {
					return opt != null && typeof opt === "object" && "cookies" in opt;
				}) ?? {};
				super(...params);
				if (cookieOptions) (0, _validate_cookie_options.validateCookieOptions)(cookieOptions);
				this[kCookieOptions] = cookieOptions;
			}
			[kReimplicitHeader](req) {
				const _headerSent = req._headerSent;
				req._header = null;
				req._implicitHeader();
				req._headerSent = _headerSent;
			}
			[kRecreateFirstChunk](req) {
				const firstChunk = req.outputData[0];
				if (req._header == null || firstChunk == null) return;
				const prevData = firstChunk.data;
				const prevHeaderLength = prevData.indexOf("\r\n\r\n");
				if (prevHeaderLength === -1) firstChunk.data = req._header;
				else firstChunk.data = `${req._header}${prevData.slice(prevHeaderLength + 4)}`;
				const diffSize = firstChunk.data.length - prevData.length;
				req.outputSize += diffSize;
				req._onPendingData(diffSize);
			}
			[kOverrideRequest](req, requestUrl, cookieOptions) {
				const _implicitHeader = req._implicitHeader.bind(req);
				req._implicitHeader = () => {
					try {
						const cookieHeader = (0, _create_cookie_header_value.createCookieHeaderValue)({
							cookieOptions,
							passedValues: [req.getHeader("Cookie")].flat(),
							requestUrl
						});
						if (cookieHeader) req.setHeader("Cookie", cookieHeader);
					} catch (err) {
						req.destroy(err);
						return;
					}
					_implicitHeader();
				};
				const emit = req.emit.bind(req);
				req.emit = (event, ...args) => {
					if (event === "response") try {
						const res = args[0];
						(0, _save_cookies_from_header.saveCookiesFromHeader)({
							cookieOptions,
							cookies: res.headers["set-cookie"],
							requestUrl
						});
					} catch (err) {
						req.destroy(err);
						return false;
					}
					return emit(event, ...args);
				};
			}
			addRequest(req, options) {
				const cookieOptions = this[kCookieOptions];
				if (cookieOptions) try {
					const requestUrl = _nodeUrl.default.format({
						host: req.host,
						pathname: req.path,
						protocol: req.protocol
					});
					this[kOverrideRequest](req, requestUrl, cookieOptions);
					if (req._header != null) this[kReimplicitHeader](req);
					if (req._headerSent) this[kRecreateFirstChunk](req);
				} catch (err) {
					req.destroy(err);
					return;
				}
				super.addRequest(req, options);
			}
		}
		return CookieAgent;
	}
}));
//#endregion
//#region ../../node_modules/http-cookie-agent/dist/http/http_cookie_agent.js
var require_http_cookie_agent = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.HttpCookieAgent = void 0;
	var _nodeHttp = _interopRequireDefault(__require("node:http"));
	var _create_cookie_agent = require_create_cookie_agent();
	function _interopRequireDefault(e) {
		return e && e.__esModule ? e : { default: e };
	}
	exports.HttpCookieAgent = (0, _create_cookie_agent.createCookieAgent)(_nodeHttp.default.Agent);
}));
//#endregion
//#region ../../node_modules/http-cookie-agent/dist/http/https_cookie_agent.js
var require_https_cookie_agent = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.HttpsCookieAgent = void 0;
	var _nodeHttps = _interopRequireDefault(__require("node:https"));
	var _create_cookie_agent = require_create_cookie_agent();
	function _interopRequireDefault(e) {
		return e && e.__esModule ? e : { default: e };
	}
	exports.HttpsCookieAgent = (0, _create_cookie_agent.createCookieAgent)(_nodeHttps.default.Agent);
}));
//#endregion
//#region ../../node_modules/http-cookie-agent/dist/http/mixed_cookie_agent.js
var require_mixed_cookie_agent = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.MixedCookieAgent = void 0;
	var _agentBase = require_dist$1();
	var _http_cookie_agent = require_http_cookie_agent();
	var _https_cookie_agent = require_https_cookie_agent();
	var MixedCookieAgent = class extends _agentBase.Agent {
		constructor(options) {
			super();
			this._httpAgent = new _http_cookie_agent.HttpCookieAgent(options);
			this._httpsAgent = new _https_cookie_agent.HttpsCookieAgent(options);
		}
		connect(_req, options) {
			return options.secureEndpoint ? this._httpsAgent : this._httpAgent;
		}
	};
	exports.MixedCookieAgent = MixedCookieAgent;
}));
//#endregion
//#region ../../node_modules/http-cookie-agent/dist/http/index.js
var require_http$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	Object.defineProperty(exports, "HttpCookieAgent", {
		enumerable: true,
		get: function() {
			return _http_cookie_agent.HttpCookieAgent;
		}
	});
	Object.defineProperty(exports, "HttpsCookieAgent", {
		enumerable: true,
		get: function() {
			return _https_cookie_agent.HttpsCookieAgent;
		}
	});
	Object.defineProperty(exports, "MixedCookieAgent", {
		enumerable: true,
		get: function() {
			return _mixed_cookie_agent.MixedCookieAgent;
		}
	});
	Object.defineProperty(exports, "createCookieAgent", {
		enumerable: true,
		get: function() {
			return _create_cookie_agent.createCookieAgent;
		}
	});
	var _create_cookie_agent = require_create_cookie_agent();
	var _http_cookie_agent = require_http_cookie_agent();
	var _https_cookie_agent = require_https_cookie_agent();
	var _mixed_cookie_agent = require_mixed_cookie_agent();
}));
//#endregion
//#region ../../node_modules/http-cookie-agent/http/index.js
var require_http = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_http$1();
}));
//#endregion
//#region ../../node_modules/axios-cookiejar-support/dist/index.js
var require_dist = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.wrapper = wrapper;
	const http_1 = require_http();
	const AGENT_CREATED_BY_AXIOS_COOKIEJAR_SUPPORT = Symbol("AGENT_CREATED_BY_AXIOS_COOKIEJAR_SUPPORT");
	function requestInterceptor(config) {
		if (!config.jar) return config;
		if (config.jar === true) throw new Error("config.jar does not accept boolean since axios-cookiejar-support@2.0.0.");
		if (config.httpAgent != null && config.httpAgent[AGENT_CREATED_BY_AXIOS_COOKIEJAR_SUPPORT] !== true || config.httpsAgent != null && config.httpsAgent[AGENT_CREATED_BY_AXIOS_COOKIEJAR_SUPPORT] !== true) throw new Error("axios-cookiejar-support does not support for use with other http(s).Agent.");
		config.httpAgent = new http_1.HttpCookieAgent({ cookies: { jar: config.jar } });
		Object.defineProperty(config.httpAgent, AGENT_CREATED_BY_AXIOS_COOKIEJAR_SUPPORT, {
			configurable: false,
			enumerable: false,
			value: true,
			writable: false
		});
		config.httpsAgent = new http_1.HttpsCookieAgent({ cookies: { jar: config.jar } });
		Object.defineProperty(config.httpsAgent, AGENT_CREATED_BY_AXIOS_COOKIEJAR_SUPPORT, {
			configurable: false,
			enumerable: false,
			value: true,
			writable: false
		});
		return config;
	}
	function wrapper(axios) {
		if (axios.interceptors.request.handlers.find(({ fulfilled }) => fulfilled === requestInterceptor)) return axios;
		axios.interceptors.request.use(requestInterceptor);
		if ("create" in axios) {
			const create = axios.create.bind(axios);
			axios.create = (...args) => {
				const instance = create.apply(axios, args);
				instance.interceptors.request.use(requestInterceptor);
				return instance;
			};
		}
		return axios;
	}
}));
//#endregion
export default require_dist();
export {};
