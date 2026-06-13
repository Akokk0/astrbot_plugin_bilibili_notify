import { r as __exportAll } from "./chunk-B6ditiVD.mjs";
import { m as ChromeReleaseChannel } from "./main-BDBh5RkZ.mjs";
//#region ../../node_modules/puppeteer-core/lib/esm/puppeteer/node/LaunchOptions.js
/**
* @license
* Copyright 2020 Google Inc.
* SPDX-License-Identifier: Apache-2.0
*/
var LaunchOptions_exports = /* @__PURE__ */ __exportAll({ convertPuppeteerChannelToBrowsersChannel: () => convertPuppeteerChannelToBrowsersChannel });
/**
* @internal
*/
function convertPuppeteerChannelToBrowsersChannel(channel) {
	switch (channel) {
		case "chrome": return ChromeReleaseChannel.STABLE;
		case "chrome-dev": return ChromeReleaseChannel.DEV;
		case "chrome-beta": return ChromeReleaseChannel.BETA;
		case "chrome-canary": return ChromeReleaseChannel.CANARY;
	}
}
//#endregion
export { convertPuppeteerChannelToBrowsersChannel as n, LaunchOptions_exports as t };
