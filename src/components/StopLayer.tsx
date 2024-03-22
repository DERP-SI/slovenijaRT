import { useContext, useEffect } from "react";
import useSWR from "swr";
import { MapContext } from "./mapContext";
import { GeoJSONSource } from "maplibre-gl";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const colors = [
  {
    agency: "LPP",
    color: "#016a42",
  },
  {
    agency: "IJPP",
    color: "#004e96",
  },
  {
    agency: "MARPROM",
    color: "#800000",
  },
];

const StopLayer: React.FC<{
  map: React.MutableRefObject<maplibregl.Map | null>;
}> = ({ map }) => {
  const { data, error, isLoading } = useSWR(
    "https://otp-ijpp.tracking.party/otp/routers/default/index/stops/",
    fetcher
  );
  const { displayStationArrivals } = useContext(MapContext);
  useEffect(() => {
    if (!map.current) return;
    if (!data || error) return;
    const source = map.current.getSource("stops") as GeoJSONSource;

    if (!source) {
      map.current.on("load", () => {
        map.current!.addSource("stops", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            features: data.map((x: any) => {
              return {
                type: "Feature",
                geometry: {
                  type: "Point",
                  coordinates: [x.lon, x.lat],
                },
                properties: {
                  name: x.name,
                  agency: x.id.split(":")[0].toUpperCase(),
                  id: x.id,
                },
              };
            }),
          },
        });
        const colorsArray = [];
        colors.forEach((color) => {
          colorsArray.push(color.agency);
          colorsArray.push(color.color);
        });
        colorsArray.push("black");
        map.current!.addLayer({
          id: "stops",
          source: "stops",
          type: "symbol",
          layout: {
            "icon-size": 1,
            "text-size": [
              "step",
              ["zoom"],
              0,
              13, // min zoom
              14, // text size
            ],
            "icon-image": "bus_stop",
            "text-field": "{name}",
            "text-anchor": "top",
            "text-offset": [0, 0.8],
            "text-padding": 1,
            "text-max-width": 8,
          },
          paint: {
            "text-color": ["match", ["get", "agency"], ...colorsArray],
            "icon-opacity": 1,
            "icon-color": "#fff", // color of the bus stop icon
            "text-opacity": 1,
            "text-halo-blur": 0.5,
            "text-halo-color": "#fff",
            "text-halo-width": 3,
            "icon-halo-color": ["match", ["get", "agency"], ...colorsArray],
            "icon-halo-width": 3,
          },
        });
        map.current!.on("mouseenter", "stops", function () {
          map.current!.getCanvas().style.cursor = "pointer";
        });
        map.current!.on("click", "stops", function (e) {
          const id = e.features![0].properties.id;
          const name = e.features![0].properties.name;
          displayStationArrivals(id, name);
        });
      });
      // store the data in local storage
      localStorage.setItem("stops", JSON.stringify(data));
    } else {
      source.setData({
        type: "FeatureCollection",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        features: data.map((x: any) => {
          return {
            type: "Feature",
            geometry: {
              type: "Point",
              coordinates: [x.lon, x.lat],
            },
            properties: {
              name: x.name,
              agency: x.id.split(":")[0].toUpperCase(),
              id: x.id,
            },
          };
        }),
      });
    }
  }, [map, data, error, isLoading, displayStationArrivals]);
  return <></>;
};

export default StopLayer;
