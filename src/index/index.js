"use strict";

(async () => {
	let manifestFlyLeaf;
	try {
		manifestFlyLeaf = await (await fetch("./deno.json")).json();
	} catch (err) {
		console.error(err);
	};

	const elementGetFlyLeaf = document.querySelector("#button-get-fly-leaf");

	if (elementGetFlyLeaf && manifestFlyLeaf?.version) {
		elementGetFlyLeaf.append(` ${manifestFlyLeaf?.version}`);
	};
})();