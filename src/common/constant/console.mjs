// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { validationStatus } from "../method/validateBase.mjs";

let lastValidationStatus = validationStatus;
let allowValidateConsole = false;
let collectValidateConsole = false;
export let consoleRetrievals = 0;

export const setConsoleGather = function (e) {
	if (typeof e === "boolean") {
		collectValidateConsole = e;
	};
	return collectValidateConsole;
};
export const setConsoleToggle = function (e) {
	if (typeof e === "boolean") {
		allowValidateConsole = e;
	};
	return allowValidateConsole;
};

const collectedConsoleMessages = []; // Does JUnit use this?
const consoleCollect = (() => {
	return (... args) => {
		if (collectValidateConsole) {
			collectedConsoleMessages.push(args);
		};
	};
})();
export const flushCollectedMessages = () => {
	return collectedConsoleMessages.splice(0, collectedConsoleMessages.length);
};

// Console object.
export const RealConsole = self.console;
if (RealConsole) {
	self.console = new Proxy(RealConsole, {
		"get": (_, key) => {
			const result = RealConsole[key];
			if (typeof result !== "function") return result;
			consoleRetrievals ++;
			switch (validationStatus) {
				case 0: {
					return result;
					break;
				};
				default: {
					return allowValidateConsole ? result : consoleCollect;
				};
			};
		}
	});
};