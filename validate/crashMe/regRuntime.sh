#!/bin/bash
ROOT_DIR=$(realpath $(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" &> /dev/null && pwd))
tick=0
end=40
while [ "$tick" -lt "$end" ]; do
	printf "Case $(($tick+1)): "
	NO_COLOR=1 CRASH_CASE=$tick deno test --allow-env "${ROOT_DIR}/regRuntime.mjs" 2>/dev/null | grep -E "\(in promise\)|\.\.\."
	tick=$(($tick+1))
done
echo "Test finished." # Exit code should be 0 by now.
exit