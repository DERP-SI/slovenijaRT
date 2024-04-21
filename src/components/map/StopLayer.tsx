import React, { useEffect, useState, useContext } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useStopsServiceListStopsStopsGet } from "src/generated/brezavta/queries";
import { useNavigate } from "@tanstack/react-router";
import { useCacheStore } from "src/lib/state";
import { Stop } from "src/generated/brezavta/requests";
import maplibregl from "maplibre-gl";

function loadImages(map: maplibregl.Map) {
    const images = ['ijpp_rail', 'ijpp_bus', 'lpp_bus', 'marprom_bus'];
    images.forEach(async (iconName) => {
        if (!map.hasImage(iconName)) {
            const url = `/icons/${iconName}.png`;
            const image = await map.loadImage(url);
            if (map.hasImage(iconName)) {
                return;
            }
            map.addImage(iconName, image.data);
        }
    });
}

const StopLayer: React.FC = () => {
    const { map, mapRef } = useContext(MapRenderContext);
    const [stops, setStops] = useState<Stop[]>([]);
    const navigate = useNavigate();

    const localStorageKey = 'stops';

    // Load stops from local storage or fetch from service
    const { data, refetch } = useStopsServiceListStopsStopsGet();

    useEffect(() => {
        setStops(data);
    }, [data]);

    useEffect(() => {
        if (!map || !map.current || !mapRef || !mapRef.current) {
            console.error("map or mapRef not available");
            return;
        }
        loadImages(map.current); // Ensure icons are loaded

        let source = map.current.getSource("stops-circles-lpp");
        if (!source) {
            map.current.on('load', () => {
                const uniqueAgencyIDs = ["LPP", "IJPP", "MARPROM"]

                console.log('uniqueAgencyIDs', uniqueAgencyIDs);


                uniqueAgencyIDs.forEach((agency) => {
                    const agencyStops = stops.filter((stop) => stop.gtfs_id.split(":")[0].toUpperCase() === agency);
                    console.log('agencyStops', agencyStops);

                    console.log('map loaded', agency);
                    const agencySource = {
                        type: "geojson",
                        data: {
                            type: "FeatureCollection",
                            features: agencyStops.map((stop) => ({
                                type: "Feature",
                                geometry: {
                                    type: "Point",
                                    coordinates: [stop.lon, stop.lat],
                                },
                                properties: {
                                    name: stop.name,
                                    agency,
                                    type: stop.type,
                                    id: stop.gtfs_id,
                                    background_color: stop.background_color,
                                    icon_color: stop.icon_color,
                                    icon: `${agency.toLowerCase()}_${stop.type.toLowerCase()}`,
                                },
                            })),
                        },
                    };

                    const circleLayerId = `stops-circles-${agency.toLowerCase()}`;
                    const symbolLayerId = `stops-symbol-${agency.toLowerCase()}`;

                    if (!map.current.getSource(circleLayerId)) {
                        map.current.addSource(circleLayerId, agencySource);

                        map.current.addLayer({
                            id: circleLayerId,
                            type: "circle",
                            source: circleLayerId,
                            paint: {
                                "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 1, 10, 2, 13, 3],
                                "circle-color": ["get", "background_color"],
                                "circle-opacity": ["step", ["zoom"], 0, 7, 0.125, 7.5, 0.25, 7.75, 0.5, 8, 1, 14, 0],
                            },
                            minzoom: 1,
                            maxzoom: 13,
                        });
                    }

                    if (!map.current.getSource(symbolLayerId)) {
                        map.current.addLayer({
                            id: symbolLayerId,
                            type: "symbol",
                            source: circleLayerId,
                            layout: {
                                "icon-image": ["get", "icon"],
                                "icon-size": ["step", ["zoom"], 0, 8, 0.05, 11, 0.1, 13, 0.125],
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
                                "text-halo-color": '#fff',
                                "text-halo-width": 3,
                            },
                            minzoom: 13,
                        });

                        map.current.on("mouseenter", symbolLayerId, function () {
                            map.current.getCanvas().style.cursor = "pointer";
                        });

                        map.current.on("mouseleave", symbolLayerId, function () {
                            map.current.getCanvas().style.cursor = "";
                        });

                        map.current.on("click", symbolLayerId, function (e: any) {
                            const id = e.features[0].properties.id;
                            navigate({ to: `/stop/${id}` });
                        });
                        refetch();
                    }
                });
            });
        } else {
            const uniqueAgencyIDs = ["LPP", "IJPP", "MARPROM"]
            for (let i = 0; i < uniqueAgencyIDs.length; i++) {
                const agency = uniqueAgencyIDs[i];
                const agencyStops = stops.filter((stop) => stop.gtfs_id.split(":")[0].toUpperCase() === agency);

                map.current.getSource(`stops-circles-${agency.toLowerCase()}`).setData({
                    type: "FeatureCollection",
                    features: agencyStops.map((stop) => ({
                        type: "Feature",
                        geometry: {
                            type: "Point",
                            coordinates: [stop.lon, stop.lat],
                        },
                        properties: {
                            name: stop.name,
                            agency,
                            type: stop.type,
                            id: stop.gtfs_id,
                            background_color: stop.background_color,
                            icon_color: stop.icon_color,
                            icon: `${agency.toLowerCase()}_${stop.type.toLowerCase()}`,
                        },
                    })),
                });
            }
        }

        }, [stops, map, mapRef]);

    return null;
};

export default StopLayer;
