// 2022-2026 © Lightingale Community, Octavia Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

let flopSwitch = 0;

Deno.test({
	"fn": async function checkPass() {}
});
Deno.test({
	"ignore": true,
	"fn": async function checkSkip() {}
});
Deno.test({
	"fn": async function checkFlop() {
		if (flopSwitch < 2) {
			flopSwitch ++;
			throw("Bogus error.");
		};
	},
	"retry": 2
});
Deno.test({
	"fn": async function checkFail() {
		throw("Fail me!");
	}
});