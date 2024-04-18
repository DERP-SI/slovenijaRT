import React, { useEffect, useState, useContext } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useStopsServiceListStopsStopsGet } from "src/generated/brezavta/queries";
import { useNavigate } from "@tanstack/react-router";
import { useCacheStore } from "src/lib/state"
import { Stop } from "src/generated/brezavta/requests";

const StopLayer: React.FC = () => {
    const { map, mapRef } = useContext(MapRenderContext);
    const [stops, setStops] = useState<Stop[]>([]);
    const navigate = useNavigate();

    // Load the stops from Local Storage first
    useEffect(() => {
        const stops = localStorage.getItem("stops");
        if (stops) {
            try {
                setStops(JSON.parse(stops));
                //console.debug("stops parsed from local storage");
            } catch (e) {
                console.error("error parsing stops from local storage");
                console.error(e);
            }
        } else {
            console.error("stops not available in local storage");
        }
    }, []);

    const { data } = useStopsServiceListStopsStopsGet();

    useEffect(() => {
        if (data) {
            //console.debug("stops fetched");
            setStops(data);
            // store the data in local storage
            localStorage.setItem("stops", JSON.stringify(data));
        } else {
            console.error("stops not fetched");
        }
    }, [data]);

    useEffect(() => {
        if (!map || !map.current || !mapRef || !mapRef.current) {
            console.error("map or mapRef not available");
            return;
        }
        if (!stops) {
            console.error("stops not available");
            return;
        }

        let source: any = map.current.getSource("stops");

        if (!source) {
            map.current.on("load", () => {
                map.current.addSource("stops", {
                    type: "geojson",
                    data: {
                        type: "FeatureCollection",
                        features: stops.map((x: Stop) => {
                            return {
                                type: "Feature",
                                geometry: {
                                    type: "Point",
                                    coordinates: [x.lon, x.lat]
                                },
                                properties: {
                                    name: x.name,
                                    agency: x.gtfs_id.split(":")[0].toUpperCase(),
                                    type: x.type,
                                    id: x.gtfs_id,
                                    background_color: x.background_color,
                                    icon_color: x.icon_color
                                }
                            }
                        })
                    }
                });
                let colorsArray: any[] = [];
                //console.log(colorsArray)
                // Circle Layer for lower zoom levels
                map.current.addLayer({
                    id: "stops-circles",
                    type: "circle",
                    source: "stops",
                    paint: {
                        "circle-radius": [
                            'interpolate',
                            ['linear'],
                            ['zoom'],
                            1,  
                            1,
                            10,
                            2,  
                            13,
                            3  
                        ],
                        "circle-color": ["get", "background_color"],
                        "circle-opacity": [
                            "step",
                            ["zoom"],
                            0,
                            7,
                            0.125,
                            7.5,
                            0.25,
                            7.75,
                            0.5,
                            8,
                            1,  
                            14,
                            0
                        ],
                    },
                    minzoom: 1,
                    maxzoom: 13 
                });
                map.current.addLayer({
                    id: "stops-underlaid-circles",
                    type: "circle",
                    source: "stops",
                    paint: {
                        "circle-radius": 11, // TODO: Make this a smooth transition from the stops-circle layer, same for the stops layer
                        "circle-color": ["get", "background_color"],
                        "circle-opacity": 1, 
                    },
                    minzoom: 13
                });
             
                map.current.addLayer({
                    id: "stops",
                    type: "symbol",
                    source: "stops",
                    layout: {
                        "icon-image": ["match", ["get", "type"], "BUS", "bus_stop", "RAIL", "railway", "bus_stop"],
                        "text-size": [
                            "step",
                            ["zoom"],
                            0,
                            18, 
                            13, 
                        ],
                        "icon-image": ['match', ['get', 'type'], 'BUS', 'bus_stop', 'RAIL', 'railway', 'bus_stop'],
                        "text-field": "{name}",
                        "text-anchor": "top",
                        "text-offset": [
                            0,
                            1
                        ],
                        "text-padding": 1,
                        "text-max-width": 8,
                        "icon-allow-overlap": true,
                    },
                    paint: {
                        "text-color": ["get", "background_color"],
                        "icon-opacity": 1,
                        'icon-color': ["get", "icon_color"],
                        "text-opacity": 1,
                        "text-halo-blur": 0.5,
                        "text-halo-color": '#fff',
                        "text-halo-width": 3,
                        "icon-halo-color": ["get", "background_color"],
                        "icon-halo-width": 3,

                    },
                    minzoom: 13
                });
                map.current.on("mouseenter", "stops-u<nderlaid-circles", function () {
                    map.current.getCanvas().style.cursor = "pointer";
                });
                map.current.on("mouseleave", "stops-underlaid-circles", function () {
                    map.current.getCanvas().style.cursor = "";
                });
                map.current.on("click", "stops-underlaid-circles", function (e: any) {
                    const id = e.features[0].properties.id;
                    const name = e.features[0].properties.name;
                    //console.debug("clicked on stop", id, name);
                    navigate({ to: `/stop/${id}` });
                });
                //console.debug("stops added");
            })
        } else {
            source.setData({
                type: "FeatureCollection",
                features: stops.map((x: Stop) => {
                    return {
                        type: "Feature",
                        geometry: {
                            type: "Point",
                            coordinates: [x.lon, x.lat]
                        },
                        properties: {
                            name: x.name,
                            agency: x.gtfs_id.split(":")[0].toUpperCase(),
                            type: x.type,
                            id: x.gtfs_id,
                            background_color: x.background_color,
                            icon_color: x.icon_color
                        }
                    }
                })
            });
            //console.debug("stops updated");
        }

    }, [map, mapRef, stops]);

    return <></>;
}

export default StopLayer;