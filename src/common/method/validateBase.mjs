// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

/** - `0`: Nothing.
* - `1`: Check beforeAll.
* - `2`: Check beforeEach.
* - `3`: Check subject.
* - `4`: Check afterEach.
* - `5`: Check afterAll.
* - `6`: Benchmark.
* @type {0|1|2|3|4|5|6} */
export let validationStatus = 0

/** - `0`: Nothing.
* - `1`: Check beforeAll.
* - `2`: Check beforeEach.
* - `3`: Check subject.
* - `4`: Check afterEach.
* - `5`: Check afterAll.
* - `6`: Benchmark.
* @param {typeof validationStatus} e */
export function validatorState(e) {
	validationStatus = e;
};