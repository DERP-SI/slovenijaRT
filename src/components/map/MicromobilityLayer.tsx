import maplibregl from "maplibre-gl";
import React, { useContext, useEffect } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useGetMicromobilityMicromobilityGet } from "src/generated/brezavta/queries";
import { bindCursorPointer } from "src/lib/util";

// Function to load required images
function loadImages(map: maplibregl.Map, accepted_providers: string[]) {
    const images: string[] = [];
    accepted_providers.forEach((provider) => {
        ["no_data", "some", "none", "many", "single"].forEach((icon) => {
            images.push(`${provider}_${icon}`);
            if (icon !== 'single') {
                images.push(`${provider}_detail_${icon}`);
            }
        });
    });

    images.forEach(async (iconName) => {
        if (!map.hasImage(iconName)) {
            const url = `${import.meta.env.VITE_BASE_PATH}/icons/${iconName}.png`;
            const image = await map.loadImage(url);
            map.addImage(iconName, image.data);
        }
    });
}

function getIconName(operator: string, icon: string, detail: boolean = false) {
    operator = operator.replace('_ljubljana', 'ljubljana').replace('_maribor', 'maribor');
    operator = operator.split('_')[0];
    let str = detail && icon != 'SINGLE' ? `${operator}_detail_${icon}` : `${operator}_${icon}`;
    return str.toLowerCase();
}

const accepted_providers = [
    "nextbike_cf",
    "nextbike_cn",
    "avant2go_si",
    "greengo_544",
    "greengo_603",
    "greengo_1117",
    "greengo_1238",
    "scbikes_gbike",
    "nextbike_cc",
    "jcdecaux_ljubljana",
    "nextbike_ck",
    "scbikes_pokolo",
    "scbikes_kras",
    "nextbike_ce",
    "scbikes_sobota",
    "nextbike_cx",
    "scbikes_gonm",
    "scbikes_posbikes",
    "jcdecaux_maribor",
    "scbikes_biciklanc",
    "scbikes_pors",
    "scbikes_kulu",
    "kvik",
    "sharengo"
];

const MicromobilityLayer: React.FC = () => {
    const { map, mapLoaded } = useContext(MapRenderContext);

    const { data: micromobilities, refetch } = useGetMicromobilityMicromobilityGet();

    // refetch once every 1 minute
    useEffect(() => {
        const interval = setInterval(() => {
            refetch();
        }, 60000);

        return () => clearInterval(interval);
    }, [refetch]);

    const updateAllSources = () => {
        const micromobilitySources = Object.keys(map!.current!.getStyle().sources).filter((source) => source.startsWith("micromobilities-"));
        // update sources
        for (const source of micromobilitySources) {
            const network = source.split("-")[1];
            const networkStops = micromobilities.filter((m) => m.network === network);

            map!.current!.getSource(source).setData({
                type: "FeatureCollection",
                features: networkStops.map((m) => ({
                    type: "Feature",
                    geometry: {
                        type: "Point",
                        coordinates: [m.lon, m.lat],
                    },
                    properties: {
                        id: m.id,
                        icon: getIconName(m.network, m.icon, false),
                        detail_icon: getIconName(m.network, m.icon, true),
                        title: m.name,
                        capacity: m.spaces,
                        available: m.vehicles || '0',
                        floating: m.type === "FLOATING" ? 1 : 0,
                        network: m.network,
                    },
                })),
            });
        }
    }

    const tryCreateAllSources = () => {
        for (const network of accepted_providers) {
            const sourceId = `micromobilities-${network.toLowerCase()}`;
            const source = map!.current!.getSource(sourceId);

            if (source) continue;
        
            const circleLayerId = `micromobilities-circles-${network.toLowerCase()}`;
            const symbolLayerId = `micromobilities-symbol-${network.toLowerCase()}`;

            // Add empty source for layer
            map!.current!.addSource(sourceId, {
                type: "geojson",
                data: {
                    type: "FeatureCollection",
                    features: []
                },
            });

            // Lower layer
            map!.current!.addLayer({
                id: circleLayerId,
                type: "symbol",
                source: sourceId,
                layout: {
                    "icon-image": ["get", "icon"],
                    // interpolate based on zoom: 
                    // 0.05 for all zoom levels up to 11
                    // 0.15 for zoom levels 11 - 15.5
                    // 0 for zoom levels 15.5 - 20
                    "icon-size": ["step", ["zoom"], 0, 8, 0.03, 11, 0.05, 13, 0.14, 15, 0],
                    "icon-allow-overlap": true,
                    "icon-anchor": "left"
                },
            });

            // Upper layer
            map!.current!.addLayer({
                id: symbolLayerId,
                type: "symbol",
                source: sourceId,
                layout: {
                    "icon-image": ["get", "detail_icon"],
                    // 0.15 for all zoom levels above 15.5
                    "icon-size": ["step", ["zoom"], 0, 15, 0.14],
                    "text-field": ["format",
                        ["get", "available"],
                        { "text-color": ["case", ["==", ["get", "available"], "0"], "red", ["==", ["get", "available"], 0], "red", "green"] },
                        "\n",
                        { "text-color": "gray" },
                        ["get", "capacity"],
                        { "text-color": "black" }
                    ],
                    "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
                    "text-size": ["step", ["zoom"], 0, 15, ["case", ["==", ["get", "floating"], 1], 0, 11]],
                    // float text to right of icon
                    "text-offset": [3.5, 0],
                    "icon-allow-overlap": true,
                    "icon-anchor": "left",
                    "text-allow-overlap": true,
                },
                minzoom: 13,
            });

            bindCursorPointer(map, symbolLayerId);

            /*map!.current!.on("click", symbolLayerId, (e: any) => {
                const id = e.features[0].properties.id;
                navigate({ to: `/micromobility/${id}` });
            });*/
        }
    }

    useEffect(() => {
        if (!mapLoaded || !micromobilities) return;

        tryCreateAllSources();
        updateAllSources()
    }, [mapLoaded, micromobilities]);

    return null;
};

export default MicromobilityLayer;
