import React, { useEffect, useState, useContext } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useParkingServiceGetParkingParkingGet } from "src/generated/brezavta/queries";
import { useNavigate } from "@tanstack/react-router";
import { useCacheStore } from "src/lib/state"
import { Parking } from "src/generated/brezavta/requests";

function loadImages(map: maplibregl.Map) {
    const images = ["parking_no_data", "parking_some", "parking_none", "parking_many", "parking_detail_no_data", "parking_detail_some", "parking_detail_none", "parking_detail_many"];
    images.forEach(async (iconName) => {
        if (!map.hasImage(iconName)) {
            let url = `/icons/${iconName}.png`
            let image = await map.loadImage(url);
            if (map.hasImage(iconName)) {
                return;
            }
            map.addImage(iconName, image.data);
            // force repaint
            map.triggerRepaint();
        } else {
            // //console.log(`Image already loaded: ${iconName}`);
        }
    });
}

const ParkingLayer: React.FC = () => {
    const { map, mapRef } = useContext(MapRenderContext);
    const [parkings, setParkings] = useState<Parking[]>([]);

    const { data, refetch } = useParkingServiceGetParkingParkingGet();

    useEffect(() => {
        if (data) {
            //console.log("parkings fetched, setting parkings", data);
            setParkings(data);
        } else {
            //console.log("parkings not fetched");
        }
    }, [data]);

    // refetch once every 1 minute
    useEffect(() => {
        const interval = setInterval(() => {
            refetch();
        }, 60000);

        return () => clearInterval(interval);
    }, [refetch]);

    useEffect(() => {
        loadImages(map.current);
        if (!map || !map.current || !mapRef || !mapRef.current) {
            console.error("Map or mapRef not available");
            return;
        }

        const source = map.current.getSource("parkings");

        if (!source) {
            map.current.once('styledata', () => {
                //console.log("Map has loaded");

                // Create or update source and layer
                if (!map.current.getSource("parkings")) {
                    //console.log("Creating source 'parkings'");
                    map.current.addSource("parkings", {
                        type: "geojson",
                        data: {
                            type: "FeatureCollection",
                            features: []
                        }
                    });
                }

                const source = map.current.getSource("parkings");

                if (source) {
                    //console.log("Source 'parkings' found", parkings);
                    const features = parkings.map((x) => ({
                        type: "Feature",
                        geometry: {
                            type: "Point",
                            coordinates: [x.lon, x.lat]
                        },
                        properties: {
                            icon: `parking_${x.icon.toLocaleLowerCase()}`,
                            detail_icon: `parking_detail_${x.icon.toLocaleLowerCase()}`,
                            title: x.name,
                            capacity: x.capacity,
                            available: x.available || '-'
                        }
                    }));

                    source.setData({
                        type: "FeatureCollection",
                        features: features
                    });

                    if (!map.current.getLayer("parkings-circles")) {
                        map.current.addLayer({
                            id: "parkings-circles",
                            type: "symbol",
                            source: "parkings",
                            layout: {
                                "icon-image": ["get", "icon"],
                                // interpolate based on zoom: 
                                // 0.05 for all zoom levels up to 11
                                // 0.15 for zoom levels 11 - 15.5
                                // 0 for zoom levels 15.5 - 20
                                "icon-size": ["step", ["zoom"], 0, 8, 0.05, 11, 0.1, 13, 0.14, 15, 0],
                                "icon-allow-overlap": true,
                                "icon-anchor": "left"
                            }
                        });
                        map.current.addLayer({
                            id: "parkings-details",
                            type: "symbol",
                            source: "parkings",
                            layout: {
                                "icon-image": ["get", "detail_icon"],
                                // interpolate based on zoom: 
                                // 0.15 for all zoom levels above 15.5
                                "icon-size": ["step", ["zoom"], 0, 15, 0.14],
                                "text-field": ["format",
                                    ["get", "available"],
                                    { "text-color": ["case", ["==", ["get", "available"], "-"], "gray", ["==", ["get", "available"], 0], "red", "green"] },
                                    "\n",
                                    { "text-color": "gray" },
                                    ["get", "capacity"],
                                    { "text-color": "black" }
                                ],
                                "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
                                "text-size": ["step", ["zoom"], 0, 15, 11],
                                // float text to right of icon
                                "text-offset": [3.5, 0],
                                "icon-allow-overlap": true,
                                "icon-anchor": "left",
                                "text-allow-overlap": true
                            }
                        });
                        refetch();
                    }
                    //console.log("parkings layer added", map.current.getLayer("parkings"), map.current.getSource("parkings"));
                } else {
                    console.error("Source 'parkings' not found");
                }
            });

        } else {
            source.setData({
                type: "FeatureCollection",
                features: parkings.map((x) => ({
                    type: "Feature",
                    geometry: {
                        type: "Point",
                        coordinates: [x.lon, x.lat]
                    },
                    properties: {
                        icon: `parking_${x.icon.toLocaleLowerCase()}`,
                        detail_icon: `parking_detail_${x.icon.toLocaleLowerCase()}`,
                        title: x.name,
                        capacity: x.capacity,
                        available: x.available || '-'
                    }
                }))
            });
        }
    }, [map, parkings]);



    return (
        <></>
    )
}

export default ParkingLayer;