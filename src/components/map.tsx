import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import StopLayer from "./StopLayer";
import "./map.css";

export default function Map() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [lng] = useState(14.505751);
  const [lat] = useState(46.056946);
  const [zoom] = useState(11);
  const [API_KEY] = useState("YOUR_MAPTILER_API_KEY_HERE");

  useEffect(() => {
    if (map.current) {
      return;
    } // stops map from intializing more than once

    map.current = new maplibregl.Map({
      container: mapContainer.current!,
      style: `https://tiles.derp.si/maps/streets-v2/style.json`,
      center: [lng, lat],
      zoom: zoom,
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
      "top-right"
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

      if (map.current!.getLayer("Station"))
        map.current!.setLayoutProperty("Station", "visibility", "none");
    }); // hides all transit related POIs
  }, [API_KEY, lng, lat, zoom]);

  return (
    <div className="map-wrap">
      <div ref={mapContainer} className="map" />
      <StopLayer map={map} />
    </div>
  );
}
