#!/bin/bash
#echo "Building..."
#shx build
if [ ! -f "$(which tree)" ]; then
	if [ -f "$(which doas)" ]; then
		doas apt install -y tree
	elif [ -f "$(which sudo)" ]; then
		sudo apt install -y tree
	else
		apt install -y tree
	fi
fi

echo "Constructing isolates..."
cp -Llr ./dist isolated/fly-leaf/
cp -Llr ./libs isolated/fly-leaf/
cp -Llr LICENSE isolated/fly-leaf/
cp -Llr README.md isolated/fly-leaf/

echo "Tree structure for the isolates:"
tree isolated

echo "Preparing for Node registries..."
mkdir -p cache/npm
cd isolated/fly-leaf

# `ltgc`
npm pack
if [ "$NPM_AUTH_TOKEN" != "" ]; then
	echo "Publishing to NPM..."
	#echo "//registry.npmjs.org/:_authToken=${NPM_AUTH_TOKEN}" > ~/.npmrc
	npm publish *.tgz --provenance --access public
fi
if [ "$CODEBERG_AUTH_TOKEN" != "" ]; then
	echo "Publishing to Codeberg..."
	echo "//codeberg.org/api/packages/ltgc/npm/:_authToken=${CODEBERG_AUTH_TOKEN}" > ~/.npmrc
	echo "registry=https://codeberg.org/api/packages/ltgc/npm/" >> ~/.npmrc
	npm publish *.tgz --access public
fi
if [ "$ANT_AUTH_TOKEN" != "" ]; then
	echo "Publishing to Ants.land..."
	echo "//npm.ants.land/:_authToken=${ANT_AUTH_TOKEN}" > ~/.npmrc
	echo "registry=https://npm.ants.land" >> ~/.npmrc
	npm publish *.tgz --access public
fi

# `ltgcgo`
mv *.tgz ../../cache/npm
sed -i "s/\"@ltgc\//\"@ltgcgo\//" package.json
npm pack
if [ "$GITHUB_AUTH_TOKEN" != "" ]; then
	echo "Publishing to GitHub..."
	echo "//npm.pkg.github.com/:_authToken=${GITHUB_AUTH_TOKEN}" > ~/.npmrc
	echo "registry=https://npm.pkg.github.com" >> ~/.npmrc
	npm publish *.tgz --provenance --access public
fi
if [ "$CODEFLOE_AUTH_TOKEN" != "" ]; then
	echo "Publishing to CodeFloe..."
	echo "//codefloe.com/api/packages/ltgcgo/npm/:_authToken=${CODEFLOE_AUTH_TOKEN}" > ~/.npmrc
	echo "registry=https://codefloe.com/api/packages/ltgcgo/npm/" >> ~/.npmrc
	npm publish *.tgz --access public
fi
if [ "$HORSIECODE_AUTH_TOKEN" != "" ]; then
	echo "Publishing to These Horsies Rock..."
	echo "//code.thishorsie.rocks/api/packages/ltgcgo/npm/:_authToken=${HORSIECODE_AUTH_TOKEN}" > ~/.npmrc
	echo "registry=https://code.thishorsie.rocks/api/packages/ltgcgo/npm/" >> ~/.npmrc
	npm publish *.tgz --access public
fi

cd ../..
exit