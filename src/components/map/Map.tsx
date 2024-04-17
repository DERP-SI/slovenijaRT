import maplibregl from "maplibre-gl";
import 'maplibre-gl/dist/maplibre-gl.css';

import React, { useContext, useEffect } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import styled from "@emotion/styled";

const MapContainer = styled.div`
    position: absolute;
    width: 100%;
    height: calc(100vh);

    > div {
        height: calc(100vh);
    }
`;

const Map: React.FC = () => {
    const { map, mapRef } = useContext(MapRenderContext);

    useEffect(() => {
        if (!map || !mapRef || !mapRef.current) return;
        if (map.current) return;

        map.current = new maplibregl.Map({
            container: mapRef.current,
            style: "https://tiles.tracking.party/maps/streets-v2/style.json",
            center: [14.505751, 46.056946],
            zoom: 11,
            minZoom: 6.5,
            renderWorldCopies: false,
            hash: true,
            attributionControl: false,
            dragRotate: false,
            touchZoomRotate: true,
        });

        // add attribution
        map.current.addControl(new maplibregl.AttributionControl(), 'top-left');


        map.current.addControl(new maplibregl.GeolocateControl({
          positionOptions: {
            enableHighAccuracy: true
          },
          trackUserLocation: true
        }), 'top-right');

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
