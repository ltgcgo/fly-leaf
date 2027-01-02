// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

"use strict";

// Always activate Fly Leaf globally before running.

import {
	registerKeyExistenceChecks,
	registerPropTypeChecks,
	registerRunnableTypeChecks
} from "../common/existenceTest.mjs";

const victim = self.Leaf ?? self.Deno;

registerKeyExistenceChecks(victim, [
	"addSignalListener",
	"args",
	"build", // More keys here.
	"chdir",
	"cwd",
	"env", // More keys here.
	"execPath",
	"exit",
	"exitCode",
	"gid",
	"hostname",
	"loadavg",
	"mainModule",
	"memoryUsage",
	"noColor",
	"osRelease",
	"osUptime",
	"pid",
	"ppid",
	"refTimer",
	"removeSignalListener",
	"settings",
	"systemMemoryInfo",
	"uid",
	"unrefTimer",
	"version" // More keys here.
], "Deno");

registerPropTypeChecks(victim, {
	"addSignalListener": "function",
	"args": "array",
	"build": "object",
	"chdir": "function",
	"cwd": "function",
	"env": "object",
	"execPath": "function",
	"exit": "function",
	"exitCode": "number",
	"gid": "function",
	"hostname": "function",
	"loadavg": "function",
	"mainModule": "string",
	"memoryUsage": "function",
	"noColor": "boolean",
	"osRelease": "function",
	"osUptime": "function",
	"pid": "number",
	"ppid": "number",
	"refTimer": "function",
	"removeSignalListener": "function",
	"settings": "object",
	"systemMemoryInfo": "function",
	"uid": "function",
	"unrefTimer": "function",
	"version": "object"
}, "Deno");

registerRunnableTypeChecks(victim, {
	"cwd": "string",
	"execPath": "string",
	"gid": "number",
	"hostname": "string",
	"loadavg": "array",
	"memoryUsage": "object",
	"osRelease": "string",
	"osUptime": "number",
	"systemMemoryInfo": "object",
	"uid": "number"
}, "Deno");

registerKeyExistenceChecks(victim?.build, [
	"arch",
	//"env",
	"os",
	"standalone",
	"target",
	"vendor"
], "Deno.build");

registerPropTypeChecks(victim?.build, {
	"arch": "string",
	//"env": "string",
	"os": "string",
	"standalone": "boolean",
	"target": "string",
	"vendor": "string"
}, "Deno.build");

registerKeyExistenceChecks(victim?.env, [
	"delete",
	"get",
	"has",
	"set",
	"toObject"
], "Deno.env");

registerPropTypeChecks(victim?.env, {
	"delete": "function",
	"get": "function",
	"has": "function",
	"set": "function",
	"toObject": "function"
}, "Deno.env");

registerKeyExistenceChecks(victim?.version, [
	"asyncOnly",
	"backend",
	"engine",
	"deno",
	"flyLeaf",
	"release"
], "Deno.env");

registerPropTypeChecks(victim?.version, {
	"asyncOnly": "boolean",
	"backend": "string",
	"engine": "string",
	"deno": "string",
	"flyLeaf": "string",
	"release": "string"
}, "Deno.env");