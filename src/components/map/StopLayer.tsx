import React, { useEffect, useState, useContext } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useStopsServiceListStopsStopsGet } from "src/generated/brezavta/queries";
import { useNavigate } from "@tanstack/react-router";
import maplibregl from "maplibre-gl";

// Load required images
function loadImages(map) {
    const images = ["ijpp_rail", "ijpp_bus", "lpp_bus", "marprom_bus", "celebus_bus"];
    images.forEach(async (iconName) => {
        if (!map.hasImage(iconName)) {
            const url = `/icons/${iconName}.png`;
            const image = await map.loadImage(url);
            if (image && !map.hasImage(iconName)) {
                map.addImage(iconName, image.data);
            }
        }
    });
}

// Function to set data for a specific agency
const setData = (map, stops, agency, navigate) => {
    const circleLayerId = `stops-circles-${agency.toLowerCase()}`;
    const symbolLayerId = `stops-symbol-${agency.toLowerCase()}`;

    // Check if source exists, if not, add it
    if (!map.getSource(circleLayerId)) {
        map.addSource(circleLayerId, {
            type: "geojson",
            data: {
                type: "FeatureCollection",
                features: [],
            },
        });
    }

    // Check if layer exists, if not, add it
    if (!map.getLayer(circleLayerId)) {
        map.addLayer({
            id: circleLayerId,
            type: "circle",
            source: circleLayerId,
            paint: {
                "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 1, 10, 2, 13, 3],
                "circle-color": ["get", "background_color"],
                "circle-opacity": ["step", ["zoom"], 0, 7, 0.14, 7.5, 0.25, 7.75, 0.5, 8, 1, 14, 0],
            },
            minzoom: 1,
            maxzoom: 13,
        });
    }

    // Ensure the symbol layer exists
    if (!map.getLayer(symbolLayerId)) {
        map.addLayer({
            id: symbolLayerId,
            type: "symbol",
            source: circleLayerId,
            layout: {
                "icon-image": ["get", "icon"],
                "icon-size": ["step", ["zoom"], 0, 8, 0.05, 11, 0.1, 13, 0.14],
                "icon-allow-overlap": true,
                "icon-anchor": "center",
                "text-field": "{name}",
                "text-anchor": "top",
                "text-offset": [0, 1],
                "text-size": ["step", ["zoom"], 0, 18, 13],
                "text-padding": 1,
                "text-max-width": 8,
                "text-allow-overlap": true,
            },
            paint: {
                "text-color": ["get", "background_color"],
                "icon-opacity": 1,
                "text-opacity": 1,
                "text-halo-blur": 0.5,
                "text-halo-color": "#fff",
                "text-halo-width": 3,
            },
            minzoom: 13,
        });

        map.on("mouseenter", symbolLayerId, () => {
            map.getCanvas().style.cursor = "pointer";
        });

        map.on("mouseleave", symbolLayerId, () => {
            map.getCanvas().style.cursor = "";
        });

        map.on("click", symbolLayerId, (e) => {
            const id = e.features[0].properties.id;
            navigate({ to: `/stop/${id}` });
        });
    }

    // Function to add random error to coordinates
    const addRandomError = (coord) => {
        const randomFactor = 0.00007; // Adjust this value to set the amount of error
        return coord + (Math.random() - 0.5) * randomFactor;
    };

    // Set the GeoJSON data for the source
    map.getSource(circleLayerId).setData({
        type: "FeatureCollection",
        features: stops.map((stop) => {
            // Explicitly define all properties to avoid undefined errors
            const { lat, lon, name, gtfs_id, type, background_color, icon_color } = stop;
            const adjustedLat = agency === "CELEBUS" ? addRandomError(lat) : lat;
            const adjustedLon = agency === "CELEBUS" ? addRandomError(lon) : lon;
            return {
                type: "Feature",
                geometry: {
                    type: "Point",
                    coordinates: [adjustedLon, adjustedLat],
                },
                properties: {
                    name,
                    agency,
                    type,
                    id: gtfs_id,
                    background_color,
                    icon_color,
                    icon: `${agency.toLowerCase()}_${type.toLowerCase()}`,
                },
            };
        }),
    });
};

const StopLayer = () => {
    const { map, mapRef } = useContext(MapRenderContext);
    const [stops, setStops] = useState([]);
    const navigate = useNavigate();

    const localStorageKey = "stops";

    const { data, refetch } = useStopsServiceListStopsStopsGet();

    useEffect(() => {
        const storedStops = localStorage.getItem(localStorageKey);
        if (storedStops) {
            setStops(JSON.parse(storedStops));
        }
    }, []);

    useEffect(() => {
        if (data) {
            setStops(data);
            localStorage.setItem(localStorageKey, JSON.stringify(data));
        }
    }, [data]);

    useEffect(() => {
        if (!map || !map.current || !mapRef || !stops.length) {
            console.error("Map or reference is not available.");
            return;
        } else {
            console.log("Map and reference are available.");
        }

        loadImages(map.current); // Ensure icons are loaded

        const uniqueAgencyIDs = ["LPP", "IJPP", "MARPROM", "CELEBUS"];

        if (map.current.isStyleLoaded()) {
            console.log("Map style is loaded.");
            uniqueAgencyIDs.forEach((agency) => {
                console.log("Setting data for agency:", agency);
                const agencyStops = stops.filter(
                    (stop) => stop.gtfs_id.split(":")[0].toUpperCase() === agency
                );
                setData(map.current, agencyStops, agency, navigate);
            });
        } else {
            console.log("Map style is not loaded.");
            map.current.once('styledata', () => {
                console.log("Map has loaded.");
                uniqueAgencyIDs.forEach((agency) => {
                    console.log("Setting data for agency:", agency);
                    const agencyStops = stops.filter(
                        (stop) => stop.gtfs_id.split(":")[0].toUpperCase() === agency
                    );
                    setData(map.current, agencyStops, agency, navigate);
                });
            });
        }
    }, [stops, map, mapRef, navigate]);

    return null;
};

export default StopLayer;
