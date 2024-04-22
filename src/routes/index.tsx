import { createFileRoute } from "@tanstack/react-router";
import React, { useContext, useEffect, useState } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";

export const Route = createFileRoute("/")({
    component: Index,
});

function Index() {
    const { map, mapRef } = useContext(MapRenderContext);

    if (map && map.current) {
        console.log("Map loaded", mapRef);
        // resize the container to 100%
        if (mapRef.current.style.height !== "100vh" || mapRef.current.style.width !== "100vw") {
            mapRef.current.style.height = "100vh";
            mapRef.current.style.width = "100vw";
            map.current.resize();
        }
    }
    return (
        <></>
    );
}
