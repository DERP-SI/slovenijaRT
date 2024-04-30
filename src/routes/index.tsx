import { createFileRoute } from "@tanstack/react-router";
import React, { useContext, useEffect, useState } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";

export const Route = createFileRoute("/")({
    component: Index,
});

function Index() {
    const { map, mapRef } = useContext(MapRenderContext);

    if (map && map.current) {
        if (mapRef.current.style.height !== "calc(100vh - env(safe-area-inset-bottom) - 40px)" || mapRef.current.style.width !== "100vw") {
            mapRef.current.style.height = "calc(100vh - env(safe-area-inset-bottom) - 40px)";
            mapRef.current.style.width = "100vw";
            map.current.resize();
        }
    }
    return (
        <></>
    );
}
