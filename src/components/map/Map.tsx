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

function hexToRgb(hex) {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    hex = hex.replace(shorthandRegex, function (m, r, g, b) {
        return r + r + g + g + b + b;
    });

    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}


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
            map.current.on("styleimagemissing", async (e) => {
                if (e.id == " ") return;
                try {
                    console.log("Missing image:", e.id, map.current.getImage(e.id));
                    let image = await map.current.loadImage(`icons/${e.id}.png`);
                    if (map.current.hasImage(e.id)) return;
                    map.current.addImage(e.id, image.data);
                } catch (e) {
                    console.error(e);
                }
            });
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
        const createPulsingDot = () => {
            const size = 250;
            return {
                width: size,
                height: size,
                data: new Uint8Array(size * size * 4),
                onAdd: function () {
                    const canvas = document.createElement('canvas');
                    canvas.width = this.width;
                    canvas.height = this.height;
                    this.context = canvas.getContext('2d');
                },
                render: function () {
                    const duration = 1000;
                    const t = (performance.now() % duration) / duration;
                    const radius = (size / 2) * 0.3;
                    const outerRadius = (size / 2) * 0.7 * t + radius;
                    const context = this.context;

                    context.clearRect(0, 0, this.width, this.height);
                    context.beginPath();
                    context.arc(this.width / 2, this.height / 2, outerRadius, 0, Math.PI * 2);
                    context.fillStyle = `rgba(255, 200, 200, ${1 - t})`; // Default light red color
                    context.fill();

                    context.beginPath();
                    context.arc(this.width / 2, this.height / 2, radius, 0, Math.PI * 2);
                    context.fillStyle = 'white'; // Default darker red color
                    context.strokeStyle = 'white';
                    context.lineWidth = 2 + 4 * (1 - t);
                    context.fill();
                    context.stroke();

                    this.data = context.getImageData(0, 0, this.width, this.height).data;
                    map.current.triggerRepaint();
                    return true;
                }
            };
        };

        map.current.addImage('pulsing-dot', createPulsingDot(), { pixelRatio: 5, sdf: true });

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
