// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import { cases } from "./regCases.mjs";

const intention = parseInt(Deno.env.get("CRASH_CASE"));
const query = cases[intention];
if (query) {
	Deno.test.apply(null, query);
} else {
	throw(new RangeError(`Valid case ID only range between 0 and ${cases.length - 1}, not ${intention}. Specify as the "CRASH_CASE" environment variable.`));
};