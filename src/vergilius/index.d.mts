// 2023 © Lightingale Community, WingBlade Author(s)
// 2026-2026 © Lightingale Community
// Licensed under GNU LGPL v3.0+ license.

/** Run a clean up routine to get rid of the runtime-specific features within scope.
* @param thisTarget The `globalThis` object.
* @param denoCompatible The Deno/Fly Leaf global object. */
export function executeCleanUp(thisTarget: typeof globalThis, denoCompatible: any): void;

/** Allow Vergilius to read the configs and re-initialise.
* @param denoCompatible The Deno/Fly Leaf global object. */
export function init(denoCompatible: any): void;

/** Determine if the current call originated from an internal source. */
export function isCallSiteInternal(): boolean;