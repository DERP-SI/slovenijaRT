#!/bin/sh
set -eu

# Cocoapods isn't happy without this
export LANG=en_US.UTF-8

cd $CI_WORKSPACE

# Install Node to build and wget for the generate script later
brew install node wget

# This is just a test
wget https://api.beta.brezavta.si/openapi.json

# Install build dependencies
npm install --include=dev

# Run code and asset generation
npm run generate

# Build the dist folder
npm run build

# Sync it to the Xcode project
./node_modules/.bin/cap sync ios

# Install iOS project dependencies
cd ios/App/
pod install
