// 2022-2026 © Lightingale Community, Octavia Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/**
This validation ensures that the validator APIs themselves are functioning as intended. If the file causes the runtime to crash, instead of reporting three errors and exiting with exit code set to `1` gracefully, this foundational guarantee breaks. If the pure console call output of this file does not match what's described, this foundational guarantee also breaks.
```md
Console should print at #1.
Console should print at #2.
Result should throw at #1.
Console should print at #3.
Console should print at #4.
Result should throw at #2.
Console should print at #5.
Console should print at #6.
Result should throw at #3.
Console should print at #7.
Console should print at #8.
```
*/
const dummyObjectForYourIDEs = 0;

Deno.test(async function shouldPrint1 () {
	console.info("Console should print at #1.");
});
Deno.test(async function shouldPrint2 () {
	console.info("Console should print at #2.");
});
Deno.test(async function shouldThrow1 () {
	//console.error("Result should throw at #1.");
	throw("Result should throw at #1.");
});
Deno.test({
	"ignore": true,
	"fn": async function shouldIgnore () {
		console.info("Console should print at #1.");
	}
});
Deno.test(async function shouldPrint3 () {
	console.info("Console should print at #3.");
});
Deno.test(async function shouldPrint4 () {
	console.info("Console should print at #4.");
});
Deno.test(async function shouldThrow2 () {
	//console.error("Result should throw at #2.");
	throw(new Error("Result should throw at #2."));
});
Deno.test(async function shouldPrint5 () {
	console.info("Console should print at #5.");
});
Deno.test(async function shouldPrint6 () {
	console.info("Console should print at #6.");
});
Deno.test(async function shouldThrow3 () {
	//console.error("Result should throw at #3.");
	throw("Result should throw at #3.");
});
Deno.test(async function shouldPrint7 () {
	console.info("Console should print at #7.");
});
Deno.test(async function shouldPrint8 () {
	console.info("Console should print at #8.");
});
Deno.test(async function printSessionObject (e) {
	console.info(e);
});
Deno.test({
	"repeats": 3,
	"fn": async function repeated (e) {
		console.info("This line should be printed 4 times.");
	}
});
let shimmer = 4;
Deno.test({
	"repeats": 3,
	"retry": 4,
	"fn": async function repeatedFloppy (e) {
		console.info("This line should be printed 16 times.");
		if (-- shimmer > 0) {
			throw("Bogus error.");
		} else {
			shimmer = 4;
		};
	}
});
Deno.test({
	"timeout": 100,
	"fn": function delayed (e) {
		return new Promise((p) => {
			setTimeout(p, 200);
		});
	}
});