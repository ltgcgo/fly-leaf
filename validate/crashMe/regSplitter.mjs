// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import { cases } from "./regCases.mjs";
import { splitArgs } from "../../src/common/method/validate.mjs";

for (let i = 0; i < cases.length; i ++) {
	const e = cases[i];
	try {
		const result = splitArgs.apply(null, e);
		console.error(`Case ${i + 1} succeeded. ${result[0]}`);
	} catch (err) {
		console.error(`Case ${i + 1} failed. ${err.name}: ${err.message}`);
	};
};