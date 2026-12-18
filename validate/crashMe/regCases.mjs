// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

const subjectNamed = async function nameInFunc() {};

export const cases = [
	// Pass
	[subjectNamed],
	[subjectNamed, undefined],
	[subjectNamed, null],
	[{
		"fn": subjectNamed
	}],
	[{
		"fn": subjectNamed
	}, undefined],
	[{
		"fn": subjectNamed
	}, null],
	[{
		"name": null,
		"fn": subjectNamed
	}],
	[{
		"name": 114514,
		"fn": async () => {}
	}],
	[{
		"name": 114514,
		"fn": subjectNamed
	}],
	[{
		"name": 114514
	}, subjectNamed],
	["nameInArgs0", subjectNamed],
	["nameInArgs1", subjectNamed, {
		"name": "NameInDesc0",
		"ignore": true // Shouldn't matter.
	}],
	[{
		"name": "nameInDesc1",
		"fn": async () => {}
	}],
	[{
		"name": "nameInDesc6",
		"fn": async () => {}
	}, undefined, async () => {}],
	[{
		"name": "nameInDesc2"
	}, subjectNamed],
	// Ignore
	["nameInArgs2", {
		"ignore": true
	}, subjectNamed],
	// Crash
	[], // 'fn' read fail
	["nameInArgs6", null, subjectNamed], // 'fn' read fail
	["nameInArgs7", undefined, subjectNamed], // 'fn' read fail
	["nameInArgs3"], // Missing test function
	["nameInArgs10", null, null], // Missing test function
	["nameInArgs10", undefined, undefined], // Missing test function
	["nameInArgs4", {}], // Missing test function
	["nameInArgs5", { // Missing test function
		"fn": subjectNamed
	}],
	[async () => {}], // Must have a name
	[""], // Name can't be empty
	["", subjectNamed], // Name can't be empty
	[{ // Name can't be empty
		"name": ""
	}, subjectNamed],
	[{ // Name can't be empty
		"name": "",
		"fn": subjectNamed
	}],
	[123], // Expected 'fn'
	[{ // Expected 'fn'
		"name": ""
	}],
	[{ // Expected 'fn'
		"name": "nameInDesc3"
	}],
	["nameInArgs8", { // Unexpected 'name'
		"name": "nameInDesc4"
	}, subjectNamed],
	["nameInArgs9", { // Unexpected 'fn'
		"fn": subjectNamed
	}, subjectNamed],
	[{ // Unexpected 'fn'
		"fn": subjectNamed
	}, subjectNamed],
	[{ // Unexpected 'fn'
		"name": "nameInDesc5",
		"fn": async () => {}
	}, subjectNamed],
	[subjectNamed, 0], // Unexpected 2nd
	[subjectNamed, {}], // Unexpected 2nd
	[subjectNamed, async () => {}], // Unexpected 2nd
	[subjectNamed, null, async () => {}] // Unexpected 3rd
];