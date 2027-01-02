// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

const isArrayPlain = (tester) => {
	const verdict = Array.isArray(tester) ||
	tester instanceof Array;
	return verdict;
};
const isArrayTyped = (tester) => {
	if (tester instanceof DataView) return false;
	if (ArrayBuffer.isView(tester)) return true;
	return false;
};

/** @param {"array"|"arraylike"|"bigint"|"boolean"|"function"|"null"|"nullish"|"number"|"object"|"string"|"symbol"|"typedarray"|"undefined"} type */
const isType = (tester, type) => {
	switch (type) {
		case "arraylike": {
			if (
				isArrayPlain(tester) ||
				isArrayTyped(tester)
			) return true;
			break;
		};
		case "array": {
			if (isArrayPlain(tester)) return true;
			break;
		};
		case "null": {
			if (tester === null) return true;
			break;
		};
		case "nullish": {
			if (tester == null) return true;
			break;
		};
		case "typedarray": {
			if (isArrayTyped(tester)) return true;
		};
		default: {
			if (typeof tester === type) return true;
		};
	};
	return false;
};

/** @param {Record<string, any>} obj
* @param {string} key */
export function objectHasKey(obj, key) {
	switch (typeof obj) {
		case "function":
		case "object": {
			if (obj != null) break;
		};
		default: {
			throw(new TypeError(`Object is invalid.`));
		};
	};
	if (key in obj) return;
	throw(new RangeError(`Property "${key}" does not exist.`));
};

/** @param {Record<string, any>} obj
* @param {string} key
* @param {"array"|"arraylike"|"bigint"|"boolean"|"function"|"null"|"nullish"|"number"|"object"|"string"|"symbol"|"typedarray"|"undefined"} type */
export function objectPropIsType(obj, key, type) {
	if (isType(obj[key], type)) return;
	throw(new TypeError(`Property "${key}" is not of type ${type}.`));
};

/** @param {} obj
* @param {string[]} keys
* @param {string} [prefix] */
export function registerKeyExistenceChecks(obj, keys, prefix) {
	if (!obj) return;
	for (const key of keys) {
		self.Deno?.test?.({
			"name": `hasKey:${prefix ? `${prefix}.` : ""}${key}`,
			"fn": function (session) {
				objectHasKey(obj, key);
			}
		});
	};
};

/** @param {Record<string, any>} obj
* @param {Record<string, "array"|"arraylike"|"bigint"|"boolean"|"function"|"null"|"nullish"|"number"|"object"|"string"|"symbol"|"typedarray"|"undefined">} keys
* @param {string} [prefix] */
export function registerPropTypeChecks(obj, keys, prefix) {
	if (!obj) return;
	for (const key in keys) {
		if (key in obj) {
			const type = keys[key];
			self.Deno?.test?.({
				"name": `typeOfProp:["${type}"]:${prefix ? `${prefix}.` : ""}${key}`,
				"fn": function (session) {
					objectPropIsType(obj, key, type);
				}
			});
		};
	};
};

/** The Java definition of a runnable.
* @param {Record<string, any>} obj
* @param {Record<string, "array"|"arraylike"|"bigint"|"boolean"|"function"|"null"|"nullish"|"number"|"object"|"string"|"symbol"|"typedarray"|"undefined">} keys
* @param {string} [prefix] */
export function registerRunnableTypeChecks(obj, keys, prefix) {
	if (!obj) return;
	for (const key in keys) {
		if (key in obj) {
			const type = keys[key];
			self.Deno?.test?.({
				"name": `typeOfRunnable:["${type}"]:${prefix ? `${prefix}.` : ""}${key}`,
				"fn": async function (session) {
					const tester = obj[key];
					if (typeof tester !== "function") {
						throw(new TypeError(`Property "${key}" is not a function.`));
					};
					const result = await tester();
					if (isType(result, type)) return;
					throw(`Result of the runnable property "${key}" is not of type ${type}.`);
				}
			});
		};
	};
};