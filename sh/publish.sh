#!/bin/bash
#echo "Building..."
#shx build
echo "Publishing to JSR..."
deno publish --allow-dirty --no-check --config ./deno.json
exit