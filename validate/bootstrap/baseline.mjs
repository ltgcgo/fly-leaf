// 2022-2026 © Lightingale Community, Octavia Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

// This validation ensures that the validator APIs themselves are functioning as intended.
// This can also used as an example of how to structure tests around Fly Leaf to make the tests themselves portable.

// You can put top-level initialisations, but only before all test registrations. Alternatively use `beforeAll` hooks.
/* const stdioHandle = Deno.stdout?.writable?.getWriter();
const u8Enc = new TextEncoder(); */
/** @param {string} text */
const writeToStdIo = async function (text) {
	return console.info(text);
	stdioHandle?.write(u8Enc.encode(`${text}\n`));
	await stdioHandle.ready;
};

Deno.test?.beforeAll(async function beforeAll1 () {
	// If something needs to be prepared for the entire validation, do it in `beforeAll` calls placed at the top of the file.
	await writeToStdIo("This method should run before all entries at position 1.");
});
Deno.test?.beforeEach(async function beforeEach1 () {
	// If something needs to be prepared for all individual checks, do it in `beforeEach` calls placed before all individual checks.
	await writeToStdIo("This method should run before each entry at position 1.");
});
Deno.test?.afterEach(async function afterEach1 () {
	// If something needs to be cleaned up for all individual checks, do it in `afterAll` calls placed before all individual checks.
	await writeToStdIo("This method should run after each entry at position 2.");
});
Deno.test?.beforeAll(async function beforeAll2 () {
	await writeToStdIo("This method should run before all entries at position 2.");
});
Deno.test?.afterEach(async function afterEach2 () {
	// `afterEach` can be placed before `beforeEach`, as long as it's invoked before actual test registrations.
	await writeToStdIo("This method should run after each entry at position 2.");
});
Deno.test?.beforeEach(async function beforeEach2 () {
	await writeToStdIo("This method should run before each entry at position 2.");
});

Deno.test(async function printSeq1 () {
	await writeToStdIo("This method should print at position 1.");
});
let dummy;
Deno.test(async function printSeq2 () {
	// Needs something prepared mid-run? Use a dummy test specifically to prepare that.
	await writeToStdIo("This method should print at position 2.");
	dummy = 2;
});
Deno.test(async function printSeq3 () {
	await writeToStdIo("This method should print at position 3.");
});

Deno.test?.afterAll(async function afterAll1 () {
	// If something needs to be prepared after the entire validation, do it in `afterAll` calls placed at the bottom of the file.
	// Do not assume the execution order of `afterAll` calls!
	await writeToStdIo("This method should run after all entries at position 2 in aided fallback or supported mode. In pure fallback, this should be at position 1.");
});
Deno.test?.afterAll(async function afterAll2 () {
	await writeToStdIo("This method should run after all entries at position 1 in aided fallback or supported mode. In pure fallback, this should be at position 2.");
});