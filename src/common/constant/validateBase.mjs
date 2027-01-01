// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { RealConsole } from "./console.mjs";

/// <reference path="../../leaf.async/index.d.mts" />

const checkFormats = new Set("pretty,dot,tap".split(",")); // JUnit will not be supported until an XML roundtripper is available.
export const textCheckFormats = [... checkFormats].join(", ");
const u8Enc = new TextEncoder();
/** @param {import("../../leaf.async/index.d.mts").LeafStandardSink} target
* @param {string} text */
const printf = async function (target, text) {
	if (!target?.writable) return;
	const writer = target.writable?.getWriter?.();
	if (!writer) return;
	await writer.write(u8Enc.encode(text));
	await writer.ready;
	writer.releaseLock();
};

let colourToggled = false;
const colour = {
	"clear": "",
	"pad": "",
	"cyan": "",
	"pass": "",
	"warn": "",
	"fail": "",
	"failBold": "",
	"failHiLt": ""
};

// Nouns.
export const nounTest = ["test", "tests"];

// Statuses.
export let statusOk;
export let statusIgnore;
export let statusFail;
export let statusRetry;
export let statusDots;

// Banners.
export let bannerCheck;
export let bannerBench;

// Titles.
export let titleError;
export let titleFailure;

// Entries.
export const entryCheckStart = `<name> ... `;
export let entryCheckStop;
export let entryCheckError;
export let entryCheckErrorDesc;

// Footers.
export let footerCheck;
export let footerCheckFail;

// Separators.
export let seperateHeadStart;
export let seperateHeadStop;
export let seperateBodyStart;
export let seperateBodyStop;
export let seperateTailStart;
export let seperateTailStop;

// Prepare.
const normaliseDuration = (time = 0) => {
	if (time > 0) {
		const timeFactor = Math.floor(Math.log10(time) / 3);
		let timeScale = 0.001, timeUnit = "s";
		if (timeFactor < -1) {
			timeScale = 1000000;
			timeUnit = "ns";
		} else if (timeFactor < 0) {
			timeScale = 1000;
			timeUnit = "µs";
		} else if (timeFactor < 1) {
			timeScale = 1;
			timeUnit = "ms";
		};
		let scaledTime = Math.round(time * timeScale * 1000);
		let scaledText = `${Math.floor(scaledTime / 1000)}`;
		let scaledFraction = scaledTime % 1000;
		if (scaledFraction > 0) {
			scaledText += "." + `${scaledFraction}`.padStart(3, "0");
		};
		return `${scaledText}${timeUnit}`;
	} else {
		return "0ms";
	};
};
export const colourProbe = function () {
	if (colourToggled) return;
	colourToggled = true;
	if (self.Deno?.noColor) {
		//RealConsole.debug("Disabled ANSI colours for the validator.");
	} else {
		//RealConsole.debug("Enabled ANSI colours for the validator.");

		// Colours.
		colour.clear = "\x1b[0m";
		colour.pad = "\x1b[0m\x1b[38;5;245m";
		colour.cyan = "\x1b[0m\x1b[36m";
		colour.pass = "\x1b[0m\x1b[32m";
		colour.warn = "\x1b[0m\x1b[33m";
		colour.fail = "\x1b[0m\x1b[31m";
		colour.failBold = "\x1b[0m\x1b[1m\x1b[31m";
		colour.failHiLt = "\x1b[0m\x1b[1m\x1b[37m\x1b[41m";
	};
	// Statuses.
	statusOk = `${colour.pass}ok${colour.clear}`;
	statusIgnore = `${colour.warn}ignored${colour.clear}`;
	statusFail = `${colour.fail}FAILED${colour.clear}`;
	statusRetry = `${colour.warn}retrying (attempt <attemptNo> failed)${colour.clear}`;
	statusDots = [
		`${colour.pad}.${colour.clear}`, // Pass.
		`${colour.cyan},${colour.clear}`, // Skip.
		`${colour.failBold}!${colour.clear}` // Fail.
	]; // Don't ask me why, ask Deno devs.

	// Banners.
	bannerCheck = `${colour.pad}running <countTest> <nounTest> from <path>${colour.clear}`;
	bannerBench = `${colour.pad}Runtime | <trueRuntime> <trueVersion> (<platformTuple>)${colour.clear}
${colour.pad} Compat | Fly Leaf <leafVersion>${colour.clear}
${colour.pad}    API | Deno <denoVersion>${colour.clear}

${colour.pad}<mainFileUrl>${colour.clear}

| benchmark   | time/iter (avg) |        iter/s |      (min … max)      |
| ----------- | --------------- | ------------- | --------------------- |`;

	// Titles.
	titleError = `\n${colour.failHiLt} ERRORS ${colour.clear}\n`;
	titleFailure = `\n${colour.failHiLt} FAILURES ${colour.clear}\n`;

	// Entries.
	entryCheckStop = `<name> ... <status> ${colour.pad}(<duration>)${colour.clear}`;
	entryCheckError = `<name> ${colour.pad}=> <location>${colour.clear}`;
	entryCheckErrorDesc = `${colour.failBold}error${colour.clear}: <error>`;

	// Footers.
	footerCheck = `\n<status> | <countPass> passed | <countFail> failed | <countFlop> flaky | <countSkip> ignored ${colour.pad}(<duration>)${colour.clear}\n`;
	footerCheckFail = `${colour.failBold}error${colour.clear}: Test failed`;

	// Separators.
	seperateHeadStart = `${colour.pad}------- pre-test output -------${colour.clear}`;
	seperateHeadStop = `${colour.pad}----- pre-test output end -----${colour.clear}`;
	seperateBodyStart = `\n${colour.pad}------- output -------${colour.clear}`;
	seperateBodyStop = `${colour.pad}----- output end -----${colour.clear}`;
	seperateTailStart = `${colour.pad}------- post-test output -------${colour.clear}`;
	seperateTailStop = `${colour.pad}----- post-test output end -----${colour.clear}`;
};

// Synthesise.
/** @param {string} format  */
export function isInvalidCheckFormat(format) {
	switch (format) {
		case null:
		case undefined:
		case "":
		case "dot":
		case "pretty": {
			return false;
			break;
		};
		default: {
			return true;
		};
	};
};
export function showCheckDotResult(status) {
	return printf(self.Deno?.stdout, statusDots[status]);
};
export function showCheckStart(name) {
	RealConsole.info(entryCheckStart
		.replace("<name>", name)
	);
};
export function showCheckStartShort(name) {
	return printf(self.Deno?.stdout, entryCheckStart
		.replace("<name>", name)
	);
};
export function showCheckRetry(name, attemptNo, errUnion) {
	RealConsole.info(entryCheckStop
		.replace("<name>", `\x8d\r${name}`)
		.replace("<status>",
			statusRetry.replace("<attemptNo>", attemptNo)
		).replace("<duration>", typeof errUnion === "object" ? `Uncaught ${errUnion.name}: ${errUnion.message}` : `Uncaught ${JSON.stringify(errUnion) ?? errUnion?.toString() ?? "<nullish>"}`)
	);
};
export function showCheckRetryShort(name, attemptNo, errUnion) {
	return printf(self.Deno?.stdout, entryCheckStop
		.replace("<name> ... ", "")
		.replace("<status>",
			statusRetry.replace("<attemptNo>", attemptNo)
		).replace("<duration>", typeof errUnion === "object" ? `Uncaught ${errUnion.name}: ${errUnion.message}` : `Uncaught ${JSON.stringify(errUnion) ?? errUnion?.toString() ?? "<nullish>"}`)
	);
};
export function showCheckStop(name, status, duration) {
	RealConsole.info(entryCheckStop
		.replace("<name>", `\x8d\r${name}`)
		.replace("<status>", [statusOk, statusIgnore, statusFail][status])
		.replace("<duration>", normaliseDuration(duration))
	);
};
export function showCheckStopShort(name, status, duration) {
	RealConsole.info(entryCheckStop
		.replace("<name> ... ", "")
		.replace("<status>", [statusOk, statusIgnore, statusFail][status])
		.replace("<duration>", normaliseDuration(duration))
	);
};
export function showCheckErrorDesc(err) {
	RealConsole.info(entryCheckErrorDesc
		.replace("<error>", typeof err === "object" ? (typeof err.text === "string" ? err.text : `${err.name ?? "<empty name>"}: ${err.message ?? "<empty message>"}`) : JSON.stringify(err) ?? err?.toString() ?? "<nullish>")
	);
};
export function showCheckFooter(duration, passCount, failCount, flopCount, skipCount) {
	RealConsole.info(footerCheck
		.replace("<status>", failCount > 0 ? statusFail : statusOk)
		.replace("<countPass>", passCount)
		.replace("<countFail>", failCount)
		.replace("<countFlop>", flopCount)
		.replace("<countSkip>", skipCount)
		.replace("<duration>", normaliseDuration(duration))
		.replace(" | 0 flaky", "")
		.replace(" | 0 ignored", "")
	);
};