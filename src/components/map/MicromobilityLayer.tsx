import React, { useEffect, useState, useContext } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useMicromobilityServiceGetMicromobilityMicromobilityGet } from "src/generated/brezavta/queries";
import { useNavigate } from "@tanstack/react-router";
import { useCacheStore } from "src/lib/state"
import { Micromobility } from "src/generated/brezavta/requests";

let accepted_providers = [
    "avant2go_si",
    "jcdecaux_ljubljana"
]

function loadImages(map: maplibregl.Map) {
    let images = [];
    for (let provider of accepted_providers) {
        for (let icon of ["no_data", "some", "none", "many", "single"]) {
            images.push(`${provider}_${icon}`);
            if (icon != 'single')
                images.push(`${provider}_detail_${icon}`);
        }
    }
    images.forEach(async (iconName) => {
        try {
            if (!map.hasImage(iconName)) {
                let url = `icons/${iconName}.png`
                let image = await map.loadImage(url);
                if (map.hasImage(iconName)) {
                    return;
                }
                map.addImage(iconName, image.data);
                // force repaint
                map.triggerRepaint();
            } else {
                //console.log(`Image already loaded: ${iconName}`);
            }
        } catch (e) {
            return;
        }
    });
}

const MicromobilityLayer: React.FC = () => {
    const { map, mapRef } = useContext(MapRenderContext);
    const [micromobilities, setMicromobilities] = useState<Micromobility[]>([]);

    const { data } = useMicromobilityServiceGetMicromobilityMicromobilityGet();

    useEffect(() => {
        if (data) {
            setMicromobilities(data);
        } else {
            //console.log("micromobilities not fetched");
        }
    }, [data]);

    useEffect(() => {
        loadImages(map.current);
        if (!map || !map.current || !mapRef || !mapRef.current) {
            console.error("Map or mapRef not available");
            return;
        }

        const source = map.current.getSource("micromobilities");

        if (!source) {
            map.current.on("load", () => {
                //console.log("Map has loaded");

                // Create or update source and layer
                if (!map.current.getSource("micromobilities")) {
                    //console.log("Creating source 'micromobilities'");
                    map.current.addSource("micromobilities", {
                        type: "geojson",
                        data: {
                            type: "FeatureCollection",
                            features: []
                        }
                    });
                }

                const source = map.current.getSource("micromobilities");

                if (source) {
                    const features = micromobilities.map((x) => ({
                        type: "Feature",
                        geometry: {
                            type: "Point",
                            coordinates: [x.lon, x.lat]
                        },
                        properties: {
                            icon: `${x.network}_${x.icon.toLocaleLowerCase()}`,
                            detail_icon: `${x.network}_detail_${x.icon.toLocaleLowerCase()}`,
                            title: x.name,
                            capacity: x.spaces,
                            available: x.vehicles || '0',
                            floating: x.type == "FLOATING" ? 1 : 0,
                            network: x.network
                        }
                    }));

                    source.setData({
                        type: "FeatureCollection",
                        features: features
                    });

                    if (!map.current.getLayer("micromobilities-circles")) {
                        map.current.addLayer({
                            id: "micromobilities-circles",
                            type: "symbol",
                            source: "micromobilities",
                            layout: {
                                "icon-image": ["get", "icon"],
                                // interpolate based on zoom: 
                                // 0.05 for all zoom levels up to 11
                                // 0.15 for zoom levels 11 - 15.5
                                // 0 for zoom levels 15.5 - 20
                                "icon-size": ["step", ["zoom"], 0, 8, 0.05, 11, 0.1, 13, 0.15, 15, 0],
                                "icon-allow-overlap": true,
                                "icon-anchor": "left"
                            }
                        });
                        // check why the circles layer isnt 
                        map.current.addLayer({
                            id: "micromobilities-details",
                            type: "symbol",
                            source: "micromobilities",
                            layout: {
                                "icon-image": ["get", "detail_icon"],
                                // 0.15 for all zoom levels above 15.5
                                "icon-size": ["step", ["zoom"], 0, 15, 0.15],
                                "text-field": ["format",
                                    ["get", "available"],
                                    { "text-color": ["case", ["==", ["get", "available"], "0"], "red", ["==", ["get", "available"], 0], "red", "green"] },
                                    "\n",
                                    { "text-color": "gray" },
                                    ["get", "capacity"],
                                    { "text-color": "black" }
                                ],
                                "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
                                "text-size": ["step", ["zoom"], 0, 15, ["case", ["==", ["get", "floating"], 1], 0, 12]],
                                // float text to right of icon
                                "text-offset": [3.5, 0],
                                "icon-allow-overlap": true,
                                "icon-anchor": "left",
                            },
                        });
                    }
                    //console.log("micromobilities layer added", map.current.getLayer("micromobilities"), map.current.getSource("micromobilities"));
                } else {
                    console.error("Source 'micromobilities' not found");
                }
            });

        } else {
            source.setData({
                type: "FeatureCollection",
                features: micromobilities.map((x) => ({
                    type: "Feature",
                    geometry: {
                        type: "Point",
                        coordinates: [x.lon, x.lat]
                    },
                    properties: {
                        icon: `${x.network}_${x.icon.toLocaleLowerCase()}`,
                        detail_icon: x.type != "FLOATING" ? `${x.network}_detail_${x.icon.toLocaleLowerCase()}` : `${x.network}_${x.icon.toLocaleLowerCase()}`,
                        title: x.name,
                        capacity: x.spaces,
                        available: x.vehicles || '0',
                        floating: x.type == "FLOATING" ? 1 : 0,
                        network: x.network
                    }
                }))
            });
            //console.log("micromobilities layer updated", map.current.getLayer("micromobilities"), map.current.getSource("micromobilities"));
        }
    }, [map, micromobilities]);



    return (
        <></>
    )
}

export default MicromobilityLayer;