// 2022-2026 © Lightingale Community, Octavia Author(s)
// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";
/// <reference path="../../leaf.async/index.d.mts" />

// What's internal to Fly Leaf.

import {
	KeyDuration,
	KeyEmbedError,
	KeyEntryState,
	KeyRunCount,
	KeyStartAt,
	LeafBenchmarkSession,
	LeafCheckSession,
	ValidatorInternalText
} from "../class/validate.mjs";
import { StackLineMatcher } from "../class/matchers.mjs";
import { isBellActive } from "../util/bellBase.mjs";
import { splitArgs } from "../util/validate.mjs";
import { validatorState } from "../method/validateBase.mjs";
import * as messages from "./validateBase.mjs";
import {
	consoleRetrievals,
	printBannerIfChanged,
	RealConsole,
	setConsoleChangeBanner,
	setConsoleToggle
} from "./console.mjs";

const debugMode = true;
const deepDebug = false;
/** - `0`: Undecided.
* - `1`: Benchmark.
* - `2`: Check.
* @type {0|1|2} */
let validateType = 0;
const nameTypeList = [, "benchmark", "test"];
const pathReplace = [];
const dummyFunc = () => {};

/** @param {1|2} type */
const useAndTestTypeFail = function (type) {
	switch (type) {
		case 1:
		case 2: {
			break;
		};
		default: {
			throw(new RangeError(`Unknown target session type: ${type}.`));
		};
	};
	if (validateType === 0) {
		validateType = type;
	} else if (validateType !== type) {
		debugMode && RealConsole.error(`The current session can only be used for ${nameTypeList[validateType]}s instead of ${nameTypeList[type]}s. The invocation has been ignored.`);
		return true;
	};
	return false;
};
const populatePathReplace = function () {
	if (pathReplace.length > 0) return;
	if (self.Deno?.mainModule?.length > 0) {
		const splitPath = (new URL(Deno.mainModule)).pathname.split(/[\\/]/g);
		const splitMax = Math.max(0, Math.min(4, splitPath.length - 2));
		const splitStart = splitMax - 1;
		let replacePathP, replacePathW, replacePathU;
		for (let i = splitStart; i >= 0; i --) {
			const replaceWith = i > 0 ? "../".repeat(i) : "./";
			if (i === splitStart) {
				replacePathP = splitPath.slice(0, splitPath.length - 1 - i).join("/") + "/";
				replacePathU = "file://" + replacePathP;
				replacePathW = splitPath.slice(splitPath[0]?.length > 0 ? 0 : 1, splitPath.length - 1 - i).join("\\") + "\\";
			} else {
				const snippet = splitPath[splitPath.length - 2 - i];
				replacePathP += `${snippet}/`;
				replacePathU += `${snippet}/`;
				replacePathW += `${snippet}\\`;
			};
			pathReplace.unshift([replaceWith, replacePathP, replacePathU, replacePathW]);
		};
		//RealConsole.debug(pathReplace);
	};
};

// The internal store.
let failedAny = false;
/** @type {import("../../leaf.async/leaf.async/conventions.d.mts").MethodRunnable[]} */
const hookEachBefore = []; // Queue.
/** @type {import("../../leaf.async/leaf.async/conventions.d.mts").MethodRunnable[]} */
const hookEachAfter = []; // Stack.
/** @type {import("../../leaf.async/leaf.async/conventions.d.mts").MethodRunnable[]} */
const hookAllBefore = []; // Queue. Only use this with Belladonna!
/** @type {import("../../leaf.async/leaf.async/conventions.d.mts").MethodRunnable[]} */
const hookAllAfter = []; // Stack. Only use this with Belladonna!
/** @type {[string, Function, import("../../leaf.async/index.d.mts").LeafCheckEntry, string][]} */
const registered = []; // Queue. Only use this with Belladonna!
let currentContext;
/** @type {[string, Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>, Leaf.LeafBenchmarkEntry|Leaf.LeafCheckEntry]?} */
let currentFull;
let currentJob = Promise.resolve(); // Only use this without Belladonna!

/** @template {LeafBenchmarkSession|LeafCheckSession} T
* @param {typeof T} rootClass
* @returns {T} */
const getRootContext = function (rootClass, name) {
	return new rootClass(name, self.Deno?.mainModule ?? "<internal>");
};
/** @param {Error} err
* @returns {string} */
const getStackPath = function (err, targetDepth = 0, stopHere = false) {
	//const skipDepth = 4;
	if (typeof err !== "object") {
		return stopHere ? "<N/A>" : undefined;
		//return stopHere ? "<invalid>" : getStackPath(new Error(), targetDepth + skipDepth, true);
	};
	let depth = 0;
	const iterator = err.stack?.matchAll(StackLineMatcher);
	if (!iterator) {
		return stopHere ? "<unknown>" : null;
		//return stopHere ? "<unknown>" : getStackPath(new Error(), targetDepth + skipDepth, true);
	};
	for (const line of iterator) {
		if (depth >= targetDepth) {
			let groups = line?.groups;
			let location = groups?.location;
			if (location) {
				if (groups.lineNo) {
					location += `:${groups.lineNo}`;
				};
				if (groups.columnNo) {
					location += `:${groups.columnNo}`;
				};
				return location;
			} else {
				return "<unmatched>";
			};
		};
		depth ++;
	};
	return stopHere ? "<breached>" : null;
};
/** @param {string} unclean
* @returns {string} */
const replacePaths = (unclean) => {
	let result = unclean;
	for (const [replaceWith, pathPosix, pathUrl, pathWindows] of pathReplace) {
		result = result
			.replaceAll(pathUrl, replaceWith)
			.replaceAll(pathPosix, replaceWith)
			.replaceAll(pathWindows, replaceWith);
	};
	return result;
};
let consoleInvocationCount = 0;
/** @param {0|1|2|3|4} isHook // subject, beforeAll, beforeEach, afterEach, afterAll
* @param {string} name
* @param {Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>} subject
* @param {Leaf.LeafBenchmarkEntry|Leaf.LeafCheckEntry} entry
* @param {LeafBenchmarkSession|LeafCheckSession} context
* @param {{
* 	reporter?: string;
* }} [isBelladonna]
* @returns {Promise<0|1|2>} */
const executeCheck = async function (isHook, name, subject, entry, context, isBelladonna) {
	let passStatus = 0; // [**pass**, flaky, fail]
	deepDebug && RealConsole.debug([
		"subject",
		"beforeAll",
		"beforeEach",
		"afterEach",
		"afterAll"
	][isHook]);
	validatorState([3, 1, 2, 4, 5][isHook]);
	if (isHook > 0) {
		await subject();
	} else {
		currentContext = context;
		context[KeyEntryState] = 1;
		for (let i = 0; i < context[KeyRunCount]; i ++) {
			try {
				consoleInvocationCount = consoleRetrievals;
				context[KeyStartAt] = performance.now();
				await subject(currentContext);
				context[KeyDuration] += performance.now() - context[KeyStartAt];
				if (entry?.timeout > 0 && currentContext[KeyDuration] > entry.timeout) break;
				context[KeyEntryState] = 0;
			} catch (err) {
				let errUnion = err;
				// Test failure.
				context[KeyDuration] += performance.now() - context[KeyStartAt];
				if (entry?.retry > 0) {
					passStatus = 1;
					let timedOut = false;
					for (let j = 1; j <= entry.retry; j ++) {
						validatorState(0);
						if (isBelladonna) {
							switch (isBelladonna.reporter) {
								case null:
								case undefined:
								case "pretty": {
									const printed = consoleInvocationCount < consoleRetrievals;
									printBannerIfChanged(consoleInvocationCount, messages.seperateBodyStop);
									if (printed) {
										await messages.showCheckStartShort(name);
									} else if (j > 1) {
										RealConsole.info("");
										await messages.showCheckStartShort(name);
									};
									await messages.showCheckRetryShort(name, j, errUnion);
									//await messages.showCheckStartShort(name);
									break;
								};
								case "dot": {
									// Retries do not output anything.
									break;
								};
							};
						} else {
							messages.showCheckRetry(name, j, errUnion);
						};
						consoleInvocationCount = consoleRetrievals;
						validatorState([3, 1, 2, 4, 5][isHook]);
						try {
							context[KeyStartAt] = performance.now();
							await subject(currentContext);
							context[KeyDuration] += performance.now() - context[KeyStartAt];
							if (entry?.timeout > 0 && currentContext[KeyDuration] > entry.timeout) {
								timedOut = true;
								throw(new ValidatorInternalText(`Test timed out after ${entry.timeout}ms.`));
								break;
							};
							context[KeyEntryState] = 0;
							break;
						} catch (errRetry) {
							context[KeyDuration] += performance.now() - context[KeyStartAt];
							errUnion = errRetry;
							// Retry failure.
							if (timedOut || j >= entry.retry) {
								// Failure after all retries.
								throw(errRetry);
							};
						};
					};
				} else {
					// Failure without retry.
					passStatus = 2;
					throw(err);
				};
			};
		};
		if (entry?.timeout > 0 && currentContext[KeyDuration] > entry.timeout) {
			// Timeout failure.
			throw(new ValidatorInternalText(`Test timed out after ${entry.timeout}ms.`));
		};
	};
	validatorState(0);
	return passStatus;
};
/** @param {0|1|2|3|4} isHook // subject, beforeAll, beforeEach, afterEach, afterAll
* @param {string} name
* @param {Leaf.LeafTestSubject<Leaf.LeafBenchmarkSession|Leaf.LeafCheckSession>} subject
* @param {Leaf.LeafBenchmarkEntry|Leaf.LeafCheckEntry} entry
* @param {LeafBenchmarkSession|LeafCheckSession} context */
const scheduleJob = function (isHook, name, subject, entry, context) {
	populatePathReplace();
	currentJob = currentJob.then(async () => {
		setConsoleToggle(true);
		await executeCheck(isHook, name, subject, entry, context);
		setConsoleToggle(false);
	}).catch(async (err) => {
		// Collection of the actual final failure.
		context[KeyEmbedError] = err;
		failedAny = true;
		context[KeyEntryState] = 2;
		setConsoleToggle(false);
		validatorState(0);
	})/*.finally(async () => {
		if (isHook === 0 && context[KeyRunCount] > 0) {
			scheduleJob(isHook, name, subject, entry, context);
		};
	})*/;
};

export const runBellValidator = async (context) => {
	if (registered.length < 1) return;
	const path = context?.invokeScript ?? "<not provided>";
	const checkFormat = context?.testReporter ?? "pretty";
	populatePathReplace();
	messages.colourProbe();
	switch (validateType) {
		case 1: {
			// Benchmarks.
			break;
		};
		case 2: {
			// Checks.
			if (messages.isInvalidCheckFormat(checkFormat)) {
				messages.showCheckErrorDesc(new ValidatorInternalText(`invalid value '${checkFormat}' for '--reporter': possible values: ${messages.textCheckFormats}`));
				return;
			};
			if (checkFormat === "pretty") {
				RealConsole.info(messages.bannerCheck
					.replace("<countTest>", registered.length)
					.replace("<nounTest>", messages.nounTest[+ (registered.length >= 2)])
					.replace("<path>", path)
				);
				setConsoleToggle(true);
			} else {
				setConsoleToggle(false);
			};
			consoleInvocationCount = consoleRetrievals;
			let entireDuration = 0;
			validatorState(1);
			setConsoleChangeBanner(messages.seperateHeadStart);
			for (const e of hookAllBefore) {
				try {
					await e.apply(null);
				} catch (err) {
					// What to put in this hook?
				};
			};
			validatorState(0);
			printBannerIfChanged(consoleInvocationCount, messages.seperateHeadStop);
			const errors = [];
			const flakies = [];
			const ignored = [];
			setConsoleChangeBanner(messages.seperateBodyStart);
			for (const e of registered) {
				consoleInvocationCount = consoleRetrievals;
				const [name, subject, entry, registerSite] = e;
				if (checkFormat === "pretty") {
					await messages.showCheckStartShort(name);
				};
				if (entry?.ignore) {
					switch (checkFormat) {
						case "pretty": {
							messages.showCheckStopShort(name, 1, 0);
							break;
						};
						case "dot": {
							await messages.showCheckDotResult(1);
							break;
						};
					};
					ignored.push([name]);
					continue;
				};
				validatorState(2);
				for (const e of hookEachBefore) {
					try {
						await e.apply(null);
					} catch (err) {
						// What to put in this hook?
					};
				};
				validatorState(0);
				const checkContext = getRootContext(LeafCheckSession, name);
				if (entry?.repeats >= 1) {
					checkContext[KeyRunCount] += Math.floor(entry.repeats);
				};
				let isFloppy = false;
				try {
					switch (await executeCheck(0, name, subject, entry, checkContext, {
						reporter: checkFormat
					})) {
						case 1: {
							isFloppy = true;
							flakies.push([name]);
							break;
						};
					};
				} catch (err) {
					// Collection of the actual final failure.
					checkContext[KeyEmbedError] = err;
					failedAny = true;
					checkContext[KeyEntryState] = 2;
					validatorState(0);
					errors.push([name, getStackPath(err, 0), err, registerSite]);
				};
				validatorState(4);
				for (const e of hookEachAfter) {
					try {
						await e.apply(null);
					} catch (err) {
						// What to put in this hook?
					};
				};
				validatorState(0);
				printBannerIfChanged(consoleInvocationCount, messages.seperateBodyStop);
				switch (checkFormat) {
					case "pretty": {
						if (consoleInvocationCount < consoleRetrievals) {
							await messages.showCheckStartShort(name);
						};
						if (isFloppy) {
							RealConsole.info("");
							await messages.showCheckStartShort(name);
						};
						messages.showCheckStopShort(name, checkContext[KeyEntryState] ? 2 : 0, currentContext[KeyDuration] || 0);
						break;
					};
					case "dot": {
						await messages.showCheckDotResult(checkContext[KeyEntryState] ? 2 : 0);
						break;
					};
				};
				entireDuration += currentContext[KeyDuration];
			};
			consoleInvocationCount = consoleRetrievals;
			setConsoleChangeBanner(messages.seperateTailStart);
			validatorState(5);
			for (const e of hookAllAfter) {
				try {
					await e.apply(null);
				} catch (err) {
					// What to put in this hook?
				};
			};
			validatorState(0);
			setConsoleChangeBanner("");
			printBannerIfChanged(consoleInvocationCount, messages.seperateTailStop);
			if (errors.length > 0) {
				RealConsole.info(messages.titleError);
				for (let i = 0; i < errors.length; i ++) {
					if (i > 0) {
						RealConsole.info("");
					};
					const [name, path, err, registerPath] = errors[i];
					RealConsole.info(messages.entryCheckError
						.replace("<name>", name)
						.replace("<location>", replacePaths(path ?? registerPath))
					);
					messages.showCheckErrorDesc(err);
					if (err.stack) {
						RealConsole.info(replacePaths(err.stack.replace(`${err.name}: ${err.message}\n`, "")));
					};
				};
				RealConsole.info(messages.titleFailure);
				for (const [name, path, err, registerPath] of errors) {
					RealConsole.info(messages.entryCheckError
						.replace("<name>", name)
						.replace("<location>", replacePaths(registerPath))
					);
				};
				messages.showCheckFooter(
					entireDuration,
					registered.length - errors.length - ignored.length,
					errors.length, flakies.length, ignored.length
				);
				RealConsole.error(messages.footerCheckFail);
				Deno.exitCode = 1;
			} else {
				messages.showCheckFooter(
					entireDuration,
					registered.length - ignored.length,
					0, flakies.length, ignored.length
				);
			};
			break;
		};
	};
};

// Exposed stuff.
const ValidatorInternals = {};
/** @returns {void} */
ValidatorInternals.benchExternal = function (args) {
	if (useAndTestTypeFail(1)) return;
	const [name, subject, entry] = splitArgs.apply(null, args);
	if (isBellActive) {
		registered.push(args);
	} else {
	};
};
/** @returns {void} */
ValidatorInternals.testExternal = function (args, registerSite) {
	if (useAndTestTypeFail(2)) return;
	messages.colourProbe();
	const [name, subject, entry] = splitArgs.apply(null, args);
	if (isBellActive) {
		if (entry?.ignore) {
			registered.push([name, dummyFunc, {ignore: true}, undefined]);
		} else {
			registered.push([name, subject, entry, getStackPath(registerSite, 1, true)]);
		};
	} else {
		if (entry?.ignore) {
			messages.showCheckStart(name);
			messages.showCheckStop(name, 1, 0);
			return;
		};
		scheduleJob(2, null, async () => {
			messages.showCheckStart(name);
		}, null);
		if (deepDebug && hookEachBefore.length > 0) {
			RealConsole.debug(`Hooked "beforeEach", size ${hookEachBefore.length}.`);
		};
		for (const hook of hookEachBefore) {
			scheduleJob(2, null, hook, null);
		};
		const checkContext = getRootContext(LeafCheckSession, name);
		if (entry?.repeats >= 1) {
			checkContext[KeyRunCount] += Math.floor(entry.repeats);
		};
		scheduleJob(0, name, subject, entry, checkContext);
		if (deepDebug && hookEachBefore.length > 0) {
			RealConsole.debug(`Hooked "afterEach", size ${hookEachBefore.length}.`);
		};
		for (const hook of hookEachAfter) {
			scheduleJob(3, null, hook, null);
		};
		scheduleJob(3, null, async () => {
			messages.showCheckStop(name, currentContext?.[KeyEntryState] ? 2 : 0, currentContext ?
			currentContext[KeyDuration] : 0);
			if (currentContext?.[KeyEmbedError]) {
				const err = currentContext[KeyEmbedError];
				RealConsole.info(messages.titleError);
				RealConsole.info(messages.entryCheckError
					.replace("<name>", name)
					.replace("<location>", replacePaths(getStackPath(err, 0) ?? getStackPath(registerSite, 1, true))));
				messages.showCheckErrorDesc(err);
				if (err.stack) {
					RealConsole.info(replacePaths(err.stack.replace(`${err.name}: ${err.message}\n`, "")));
				};
				RealConsole.info(messages.titleFailure);
				RealConsole.info(messages.entryCheckError
					.replace("<name>", name)
					.replace("<location>", replacePaths(getStackPath(registerSite, 1, true))));
				RealConsole.info("");
			};
			if (failedAny) Deno.exitCode = 1;
		}, null);
	};
};
ValidatorInternals.testBeforeAllExternal = (subject) => {
	if (isBellActive) {
		hookAllBefore.push(subject);
	} else {
		scheduleJob(1, null, subject, null);
	};
};
ValidatorInternals.testAfterAllExternal = (subject) => {
	if (isBellActive) {
		hookAllAfter.unshift(subject);
	} else {
		scheduleJob(4, null, subject, null);
	};
};
ValidatorInternals.testBeforeEachExternal = (subject) => {
	hookEachBefore.push(subject);
};
ValidatorInternals.testAfterEachExternal = (subject) => {
	hookEachAfter.unshift(subject);
};

export {
	ValidatorInternals
};