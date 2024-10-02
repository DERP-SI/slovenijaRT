import { createFileRoute } from "@tanstack/react-router";
import React, { useContext, useEffect, useState } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";

export const Route = createFileRoute("/")({
    component: Index,
});

function Index() {
    const { map, mapRef } = useContext(MapRenderContext);

    return (
        <></>
    );
}
