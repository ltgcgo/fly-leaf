#!/bin/bash
#echo "Building..."
#shx build
echo "Checking types..."
echo '''
"use strict";
const denoConf = JSON.parse(await Deno.readTextFile("./deno.json"));
let failed = false;
for (const entry in denoConf.exports) {
	const result = await Deno.spawnAndWait("deno", ["check", denoConf.exports[entry]], {
		"windowsRawArguments": true,
		"stdin": "inherit",
		"stdout": "inherit",
		"stderr": "inherit"
	});
	failed = failed || !result.success;
};
if (failed) {
	Deno.exit(1);
};
''' | deno run --allow-read --allow-write --allow-run -
if [ "$?" != "0" ]; then
	echo "Type checking failed."
	exit
fi
echo "Publishing to JSR..."
deno publish --allow-dirty --no-check --config ./deno.json
exit