// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { validationStatus } from "../method/validateBase.mjs";

export const mappedStatus = [0, 1, 3, 3, 3, 5, 6];
let lastValidationStatus = mappedStatus[validationStatus];
let allowValidateConsole = false;
let collectValidateConsole = false;
let statusChangeBanner = "";
export let consoleRetrievals = 0;

export const RealConsole = self.console;

export const setConsoleGather = function (e) {
	const d = collectValidateConsole;
	if (typeof e === "boolean") {
		collectValidateConsole = e;
	};
	return d;
};
export const setConsoleToggle = function (e) {
	const d = allowValidateConsole;
	if (typeof e === "boolean") {
		allowValidateConsole = e;
	};
	return d;
};
export const setConsoleChangeBanner = function (e) {
	const d = statusChangeBanner;
	if (typeof e === "string") {
		statusChangeBanner = e;
	};
	return d;
};
export const printBannerIfChanged = function (count, text) {
	const oldState = lastValidationStatus;
	lastValidationStatus = mappedStatus[validationStatus];
	//RealConsole.info(`${oldState} → ${lastValidationStatus} | ${count} → ${consoleRetrievals}`);
	if (lastValidationStatus === oldState) return;
	if (count >= consoleRetrievals) return;
	if (allowValidateConsole) {
		RealConsole.info(text);
	};
};

const collectedConsoleMessages = []; // Does JUnit use this?
const consoleCollect = (() => {
	return (... args) => {
		//RealConsole.info("Called.");
		if (collectValidateConsole) {
			collectedConsoleMessages.push(args);
		};
	};
})();
export const flushCollectedMessages = () => {
	return collectedConsoleMessages.splice(0, collectedConsoleMessages.length);
};

if (RealConsole) {
	self.console = new Proxy(RealConsole, {
		"get": (_, key) => {
			const result = RealConsole[key];
			if (typeof result !== "function") return result;
			const lastStatus = lastValidationStatus;
			const actualStatus = mappedStatus[validationStatus];
			const validatorStatusChanged = lastValidationStatus !== actualStatus;
			lastValidationStatus = actualStatus;
			consoleRetrievals ++;
			switch (validationStatus) {
				case 0: {
					return result;
					break;
				};
				default: {
					if (allowValidateConsole && validatorStatusChanged && statusChangeBanner.length > 0) {
						//RealConsole.info(`${lastStatus} → ${actualStatus} = ${validatorStatusChanged}`);
						RealConsole.info(statusChangeBanner);
					};
					return allowValidateConsole ? result : consoleCollect;
				};
			};
		}
	});
};