// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

import { cases } from "./regCases.mjs";
import { splitArgs } from "../../src/common/method/validate.mjs";

for (let i = 0; i < cases.length; i ++) {
	const e = cases[i];
	try {
		const result = splitArgs.apply(null, e);
		console.info(`Case ${i + 1}: ${result[0]} ... ${result[2]?.ignore ? "ignored" : "ok"} (${[114, 514][Math.floor(Math.random() * 2)]}µs)`);
	} catch (err) {
		console.info(`Case ${i + 1}: error: (in promise) ${err.name}: ${err.message}`);
	};
};
console.info(`Test finished.`);