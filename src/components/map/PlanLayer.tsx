import React, { useEffect, useState, useContext } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useNavigate } from "@tanstack/react-router";

const PlanLayer: React.FC = () => {
    const { map, mapRef } = useContext(MapRenderContext);
    const navigate = useNavigate();


    useEffect(() => {
        if (!map || !map.current || !mapRef || !mapRef.current) {
            console.error("map or mapRef not available");
            return;
        }
        let source: any = map.current.getSource("planView");

        if (!source) {
            map.current.on("load", () => {
                map.current.addSource("planView", {
                    type: "geojson",
                    data: {
                        type: "FeatureCollection",
                        features: []
                    }
                });
                map.current.addLayer({
                    'id': 'planView',
                    'type': 'line',
                    'source': 'planView',
                    'paint': {
                        'line-color': ['get', 'color'],
                        'line-width': 5,
                        'line-opacity': 0.75
                    }
                });
                map.current.addSource("planVehicleLocations", {
                    type: "geojson",
                    data: {
                        type: "FeatureCollection",
                        features: []
                    }
                });
                map.current.addLayer({
                    'id': 'planVehicleLocations',
                    'type': 'symbol',
                    'source': 'planVehicleLocations',
                    'layout': {
                        "icon-image": "pulsing-dot",
                        "icon-allow-overlap": true,
                    },
                    'paint': {
                        "icon-color": ["get", "color"],
                        "icon-halo-color": "#fff",
                        "icon-halo-width": 1,
                    },
                });
            });
        }
    })


    return <></>;
}

export default PlanLayer;