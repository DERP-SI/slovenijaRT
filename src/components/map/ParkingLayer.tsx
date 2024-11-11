import React, { useContext, useEffect } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useGetParkingParkingGet } from "src/generated/brezavta/queries";

function loadImages(map: maplibregl.Map) {
    const images = ["parking_no_data", "parking_some", "parking_none", "parking_many", "parking_detail_no_data", "parking_detail_some", "parking_detail_none", "parking_detail_many"];
    images.forEach(async (iconName) => {
        if (!map.hasImage(iconName)) {
            const url = `${import.meta.env.VITE_BASE_PATH}/icons/${iconName}.png`
            const image = await map.loadImage(url);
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
    const { map, mapLoaded } = useContext(MapRenderContext);

    const { data: parkingsData, refetch } = useGetParkingParkingGet();


    // refetch once every 1 minute
    useEffect(() => {
        const interval = setInterval(() => {
            refetch();
        }, 60000);

        return () => clearInterval(interval);
    }, [refetch]);

    useEffect(() => {
        if (!map || !map.current || !mapLoaded) return;
        
        loadImages(map.current);
        
        // Add the source and layers
        let source = map.current.getSource("parkings");
        if (!source) {
            addParkingLayer(map.current)
        }
        source = map.current.getSource("parkings")!;

        // Update the data
        const parkings = parkingsData || [];
        console.debug(parkings, parkings.map)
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
    }, [map, parkingsData, mapLoaded]);
    

    return (
        <></>
    )
}

export default ParkingLayer;

function addParkingLayer(map: import("maplibre-gl").Map) {

        // map.once('styledata', () => {
            //console.log("Map has loaded");

            // Create or update source and layer
            if (!map.getSource("parkings")) {
                map.addSource("parkings", {
                    type: "geojson",
                    data: {
                        type: "FeatureCollection",
                        features: []
                    }
                });
            }


            if (!map.getLayer("parkings-circles")) {
                map.addLayer({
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
                map.addLayer({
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
                        "text-font": ["Noto Sans Regular"],
                        "text-size": ["step", ["zoom"], 0, 15, 11],
                        // float text to right of icon
                        "text-offset": [3.5, 0],
                        "icon-allow-overlap": true,
                        "icon-anchor": "left",
                        "text-allow-overlap": true
                    }
                });
            }
        // });

}
