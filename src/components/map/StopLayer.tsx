import { useNavigate } from "@tanstack/react-router";
import maplibregl from "maplibre-gl";
import { useContext, useEffect } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useListStopsStopsGet } from "src/generated/brezavta/queries";
import { Stop } from "src/generated/brezavta/requests/types.gen";
import { addRandomError, useSimpleCache } from "src/lib/util";

// Load required images
function loadImages(map) {
    const images = ["ijpp_rail", "ijpp_bus", "lpp_bus", "marprom_bus", "celebus_bus"];
    images.forEach(async (iconName) => {
        if (!map.hasImage(iconName)) {
            const url = `${import.meta.env.VITE_BASE_PATH}/icons/${iconName}.png`;
            const image = await map.loadImage(url);
            if (image && !map.hasImage(iconName)) {
                map.addImage(iconName, image.data);
            }
        }
    });
}

// Function to set data for a specific agency
const setData = (map: maplibregl.Map, stops: Stop[], agency: string, navigate) => {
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
    const { map, mapLoaded } = useContext(MapRenderContext);
    const navigate = useNavigate();

    const { data } = useListStopsStopsGet();
    const stops = useSimpleCache(data, "stops", [])

    useEffect(() => {
        if (!map || !map.current || !mapLoaded) return;

        loadImages(map.current);

        const uniqueAgencyIDs = ["LPP", "IJPP", "MARPROM", "CELEBUS"];

        for (const agency of uniqueAgencyIDs) {
            console.log("Setting data for agency:", agency);
            const agencyStops = stops.filter(
                (stop) => stop.gtfs_id.split(":")[0].toUpperCase() === agency
            );
            setData(map.current, agencyStops, agency, navigate);
        }

    }, [map, mapLoaded, stops, navigate]);

    return null;
};

export default StopLayer;
