#!/bin/bash
runCmd=
if [ "$1" == "" ]; then
	echo "Emitting ground truth. Specify the tested runtime as the first argument to test the aided fallback runner on the specified runtime."
	deno test "./validate/crashMe/throwTop.mjs"
	deno test "./validate/crashMe/throwBeforeAll.mjs"
	deno test "./validate/crashMe/throwBeforeEach.mjs"
	deno test "./validate/crashMe/throwAfterEach.mjs"
	deno test "./validate/crashMe/throwAfterAll.mjs"
	exit
else
	case "$1" in
		"ant")
			runCmd="ant"
			;;
		"bun")
			runCmd="bun run"
			;;
		"deno")
			runCmd="deno run --allow-env --allow-read"
			;;
		"ende")
			runCmd="ende run --allow-env --allow-read"
			;;
		"node")
			runCmd="node"
			;;
		"tjs")
			runCmd="tjs run"
			;;
		*)
			echo "Invalid runtime \"$1\"."
			exit 1
			;;
	esac
fi
if [ -f "./src/dummy/fakeBellTest.mjs" ]; then
	$runCmd "./src/dummy/fakeBellTest.mjs" "./validate/crashMe/throwTop.mjs"
	$runCmd "./src/dummy/fakeBellTest.mjs" "./validate/crashMe/throwBeforeAll.mjs"
	$runCmd "./src/dummy/fakeBellTest.mjs" "./validate/crashMe/throwBeforeEach.mjs"
	$runCmd "./src/dummy/fakeBellTest.mjs" "./validate/crashMe/throwAfterEach.mjs"
	$runCmd "./src/dummy/fakeBellTest.mjs" "./validate/crashMe/throwAfterAll.mjs"
	echo "Test finished."
fi