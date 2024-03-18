import React, { useRef, useEffect, useState, useContext } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './map.css';
import { MapContext } from './mapContext';
import StopLayer from './StopLayer';

export default function Map({onLocationSelect}) {
  const { mapState, setMapState } = useContext(MapContext);
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [lng] = useState(14.505751);
  const [lat] = useState(46.056946);
  const [zoom] = useState(11);
  const [API_KEY] = useState('YOUR_MAPTILER_API_KEY_HERE');
  const marker = useRef(null);

  useEffect(() => {
    if (map.current) {
      return;
    } // stops map from intializing more than once

    map.current = new maplibregl.Map({
      container: mapContainer.current,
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

    map.current.addControl(new maplibregl.AttributionControl(), 'top-left');


    map.current.addControl(new maplibregl.GeolocateControl({
      positionOptions: {
        enableHighAccuracy: true
      },
      trackUserLocation: true
    }), 'top-right');

    map.current.on('load', () => {
      if (map.current.getLayer("Other POI"))
        map.current.setFilter("Other POI", [
          "all",
          ["==", "$type", "Point"],
          ["!=", "class", "bus"],
          ["!=", "class", "rail"],
          ["!=", "class", "railway"]
        ])

      if (map.current.getLayer("Station"))
        map.current.setLayoutProperty("Station", "visibility", "none")
    }) // hides all transit related POIs


  }, [API_KEY, lng, lat, zoom]);


  const toggleLocationPicker = (showPicker) => {
    if (showPicker) {
      if (!marker.current) {
        marker.current = new maplibregl.Marker({ draggable: true })
          .setLngLat(map.current.getCenter())
          .addTo(map.current);

        marker.current.on('dragend', () => {
          const lngLat = marker.current.getLngLat();
          onLocationSelect(`${lngLat.lat}, ${lngLat.lng}`);
        });
      }
    } else {
      if (marker.current) {
        marker.current.remove();
        marker.current = null;
      }
    }
  };

  return (
    <div className="map-wrap">
      <div ref={mapContainer} className="map" />
      <StopLayer map={map} />
    </div>
  );
}