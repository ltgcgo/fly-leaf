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
cp -Llr ../../dist isolated/fly-leaf/dist
cp -Llr ../../libs isolated/fly-leaf/libs
cp LICENSE isolated/fly-leaf/

echo "Tree structure for the isolates:"
tree isolated

echo "Preparing for Node registries..."
mkdir -p cache/npm
cd isolated/fly-leaf

npm pack
mv *.tgz ../../cache/npm

cd ../..
exit