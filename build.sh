#!/bin/sh

npm run generate

npm run build

if [ "$1" = "android" ]; then
    ./node_modules/.bin/cap sync android
    ./node_modules/.bin/cap build android --keystorepath android.keystore --keystorepass android --keystorealias android --keystorealiaspass android
fi
