// 2022-2026 © Lightingale Community, Octavia Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

Deno.test(function bogusCheck () {});

Deno.test.beforeEach(() => {
	throw(new Error("Thrown before each."));
});