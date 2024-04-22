#!/bin/sh
# TODO: NEJC FIGURE OUT WHY THIS IS BROKEN!!!
sed -i 's/BASE: \x27\x27/BASE: \x27https:\/\/api.beta.brezavta.si\x27/' src/generated/brezavta/requests/core/OpenAPI.ts