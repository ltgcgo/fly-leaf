// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

const subjectNamed = async function nameInFunc() {};

export const cases = [
	// Pass
	[subjectNamed],
	["nameInArgs0", subjectNamed],
	["nameInArgs1", subjectNamed, {
		"name": "NameInDesc0",
		"ignore": true // Shouldn't matter.
	}],
	[{
		"fn": subjectNamed
	}],
	[{
		"name": "nameInDesc1",
		"fn": async () => {}
	}],
	[{
		"name": "nameInDesc2"
	}, subjectNamed],
	[{
		"name": 114514,
		"fn": async () => {}
	}],
	[{
		"name": 114514
	}, subjectNamed],
	// Ignore
	["nameInArgs2", {
		"ignore": true
	}, subjectNamed],
	// Crash
	[], // 'fn' read fail
	["nameInArgs5", null, subjectNamed], // 'fn' read fail
	["nameInArgs5", undefined, subjectNamed], // 'fn' read fail
	["nameInArgs3"], // Missing test function
	["nameInArgs4", {}], // Missing test function
	["nameInArgs", { // Missing test function
		"fn": subjectNamed
	}],
	[async () => {}], // Must have a name
	[ // name can't be empty
		"", subjectNamed
	],
	[{ // name can't be empty
		"name": ""
	}, subjectNamed],
	[123], // Expected 'fn'
	[{ // Expected 'fn'
		"name": "nameInDesc3"
	}],
	["nameInArgs", { // Unexpected 'name'
		"name": "nameInDesc"
	}, subjectNamed],
	["nameInArgs", { // Unexpected 'fn'
		"fn": subjectNamed
	}, subjectNamed],
	[{ // Unexpected 'fn'
		"fn": subjectNamed
	}, subjectNamed],
	[{ // Unexpected 'fn'
		"name": "nameInDesc",
		"fn": async () => {}
	}, subjectNamed]
];