// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

import { getTranslatedDefault } from "../../common/method/process.mjs";
import { env } from "../../ra.node/env/env.mjs";
import { cwd } from "../../ra.node/env/index.mjs";
import { importNodeModule } from "../../ra.node/env/importer.mjs";
import { build } from "../base/buildInfo.mjs";
import { LeafMissing, LeafPermDenied } from "../../common/class/error.mjs";
import { IsPathAbsolute } from "../../common/class/matchers.mjs";
import { toCmd } from "../../ra.node/error/translate.mjs";

const NodeFs = await importNodeModule("node:fs");
const NodePath = await importNodeModule("node:path");

/** @type {Map<import("../../leaf.full/index.d.mts").LeafStdIoMode, import("../../leaf.full/index.d.mts").NodeStdIoMode>} */
export const stdioModeMap = new Map();
stdioModeMap.set("inherit", "inherit");
stdioModeMap.set("null", "ignore");
stdioModeMap.set("piped", "pipe");

export const stdioDefault = getTranslatedDefault(stdioModeMap);

/** @satisfies {Record<import("../../leaf.full/index.d.mts").NodeStdIoMode, import("../../leaf.full/index.d.mts").LeafStdIoMode>} */
export const LeafFromNodeIoMode = {
	"inherit": "inherit",
	"pipe": "piped",
	"ignore": "null"
};
/** @satisfies {Record<import("../../leaf.full/index.d.mts").LeafStdIoMode, import("../../leaf.full/index.d.mts").NodeStdIoMode>} */
export const LeafToNodeIoMode = {
	"inherit": "inherit",
	"piped": "pipe",
	"null": "ignore"
};

const envSnapshot = env.toObject();
const existPaths = (paths, mustBeFolder = false, workingDir = cwd()) => {
	const result = [];
	let hasCwd = false;
	for (const path of paths) {
		switch (path) {
			case "":
			case ".":
			case "./": {
				if (hasCwd) break;
				result.push(workingDir);
				hasCwd = true;
				break;
			};
			default: {
				try {
					const stat = NodeFs.statSync(
						IsPathAbsolute.test(path) ?
						path :
						NodePath.resolve(workingDir, path)
					);
					if (
						mustBeFolder ? stat.isDirectory() : stat.isFile()
					) result.push(path);
				} catch (err) {};
			};
		};
	};
	return result;
};
const getOsPaths = (workingDir = cwd()) => {
	if (typeof envSnapshot["PATH"] === "string") {
		const sanitised = new Set();
		if (build.os === "windows") {
			sanitised.add("");
		};
		for (const path of envSnapshot["PATH"].split(NodePath.delimiter)) {
			if (typeof path === "string") {
				sanitised.add(path);
			};
		};
		return existPaths(sanitised, true, workingDir);
	} else {
		switch (build.os) {
			case "windows": {
				const systemRoot = envSnapshot["SYSTEMROOT"] ??
					envSnapshot["WINDIR"] ??
					"C:\\Windows";
				return existPaths([
					"",
					`${systemRoot}\\System32`,
					`${systemRoot}`,
					`${systemRoot}\\System32\\wbem`,
					`${systemRoot}\\System32\\WindowsPowerShell\\v1.0`,
					`${systemRoot}\\System32\\OpenSSH`
				], true, workingDir);
				break;
			};
			default: {
				return existPaths([
					`/usr/local/sbin`,
					`/usr/local/bin`,
					`/usr/sbin`,
					`/usr/bin`,
					`/sbin`,
					`/bin`
				], true, workingDir);
			};
		};
	};
};
const forceReadBuffer = function (fd, bufferView, offset, size) {
	let loopGuard = 0;
	let readPos = offset, readEnd = offset + size;
	while (readPos < readEnd) {
		readPos += NodeFs.readSync(
			fd, bufferView,
			readPos - offset,
			readEnd - readPos,
			readPos
		);
		if (++ loopGuard > 64) break;
	};
};
const commandValid = function (path, isNotWindows = false, outerError = {}) {
	outerError.code = undefined;
	try {
		const fileStat = NodeFs.statSync(path);
		if (!fileStat.isFile()) return false;
		if (isNotWindows) {
			NodeFs.accessSync(path, NodeFs.constants.X_OK);
		} else {
			NodeFs.accessSync(path, NodeFs.constants.F_OK);
			if (/\.exe$/i.test(path)) {
				if (fileStat.size < 0x44) throw(undefined);
				const fd = NodeFs.openSync(path, "r");
				let thrownError;
				try {
					const peHeaderPtrRaw = new DataView(new ArrayBuffer(4));
					forceReadBuffer(fd, peHeaderPtrRaw, 0x003C, 0x0004);
					const peHeaderPtrVal = peHeaderPtrRaw.getUint32(0, true);
					const peHeaderDataRaw = new DataView(new ArrayBuffer(4));
					forceReadBuffer(fd, peHeaderDataRaw, peHeaderPtrVal, 4);
					if (
						peHeaderDataRaw.getUint32(0, true) !== 0x00004550
					) throw(undefined);
				} catch (err) {
					thrownError = err;
				} finally {
					NodeFs.closeSync(fd);
				};
				if (thrownError) throw(thrownError);
			};
		};
		return true;
	} catch (err) {
		outerError.code = err?.code;
	};
	return false;
};
// Follows libuv
const commandWindows = function (path, outerError = {}) {
	if (/\.\w+$/.test(path)) {
		if (commandValid(path, false, outerError)) return true;
	};
	if (commandValid(`${path}.com`, false, outerError)) return true;
	if (commandValid(`${path}.exe`, false, outerError)) return true;
	return false;
};
export const assertCwdSync = function (command, workingDir = cwd()) {
	if (typeof command !== "string") {
		throw(new TypeError("Command must be a string."));
	};
	try {
		const folder = NodeFs.opendirSync(workingDir);
		folder.closeSync();
	} catch (err) {
		const newError = new LeafMissing(`Failed to spawn '${command}': No such cwd '${NodePath.resolve(cwd(), workingDir)}'`);
		"code" in err && (newError.code = err.code);
		throw(newError);
	};
};
/** @param {string} command */
export const assertCommandSync = function (command, workingDir = cwd()) {
	if (typeof command !== "string") {
		throw(new TypeError("Command must be a string."));
	};
	const osPaths = getOsPaths(workingDir);
	let resolvedPath;
	if (build.os === "windows") {
		if (/^[A-Za-z]:|[\\/]/.test(command)) {
			resolvedPath = NodePath.resolve(workingDir, command);
			if (commandWindows(resolvedPath)) {
				return;
			};
		} else {
			for (const osPath of osPaths) {
				if (commandWindows(
					NodePath.resolve(osPath || workingDir, command)
				)) {
					return;
				};
			};
		};
	} else {
		let errorAccess = false;
		const outerError = {};
		if (command.includes(NodePath.sep)) {
			resolvedPath = NodePath.resolve(workingDir, command);
			if (commandValid(
				resolvedPath, true,
				outerError
			)) return;
			errorAccess = outerError.code === "EACCES" ? resolvedPath : undefined;
		} else {
			for (const osPath of osPaths) {
				const path = NodePath.resolve(
					osPath || workingDir,
					command
				);
				if (commandValid(
					path, true,
					outerError
				)) return;
				if (!errorAccess) {
					errorAccess = outerError.code === "EACCES" ? path : undefined;
				};
			};
		};
		if (errorAccess) {
			throw(toCmd("spawn", {code: "EACCES", errno: 13, path: resolvedPath ?? command}));
			//throw(new LeafPermDenied(`Failed to spawn '${errorAccess}': Permission denied (os error 13)`));
		};
	};
	throw(toCmd("spawn", {code: "ENOENT", errno: 2, path: resolvedPath ?? command}));
	//throw(new LeafMissing(`Failed to spawn '${command}': entity not found`));
};