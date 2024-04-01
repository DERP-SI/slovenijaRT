import maplibregl from "maplibre-gl";
import React, { useContext, useEffect } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import styled from "@emotion/styled";

const MapContainer = styled.div`
    z-index: -1;

    position: relative;
    width: 100%;
    height: 100vh;

    > div {
        position: absolute;
        width: 100%;
        height: 100%;
    }
`;

const Map: React.FC = () => {
    const { map, mapRef } = useContext(MapRenderContext);

    useEffect(() => {
        if (!map || !mapRef || !mapRef.current) return;
        if (map.current) return;

        map.current = new maplibregl.Map({
            container: mapRef.current,
            style: "https://tiles.derp.si/maps/streets-v2/style.json",
            center: [14.505751, 46.056946],
            zoom: 11,
            minZoom: 9,
            renderWorldCopies: false,
            hash: true,
            attributionControl: false,
            dragRotate: false,
            touchZoomRotate: true,
        });

        map.current.addControl(new maplibregl.AttributionControl(), "top-left");

        map.current.addControl(
            new maplibregl.GeolocateControl({
                positionOptions: {
                    enableHighAccuracy: true,
                },
                trackUserLocation: true,
            }),
            "top-right",
        );

        map.current.on("load", () => {
            if (map.current!.getLayer("Other POI"))
                map.current!.setFilter("Other POI", [
                    "all",
                    ["==", "$type", "Point"],
                    ["!=", "class", "bus"],
                    ["!=", "class", "rail"],
                    ["!=", "class", "railway"],
                ]);

            if (map.current!.getLayer("Station")) {
                map.current!.setLayoutProperty("Station", "visibility", "none");
            }
        }); // hides all transit related POIs
    });

    return (
        <>
            <MapContainer>
                <div ref={mapRef} className="map-container" />
            </MapContainer>
        </>
    );
};

export default Map;
