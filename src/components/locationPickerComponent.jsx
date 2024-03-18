import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css'; // Import Maplibre GL CSS

const LocationPickerComponent = ({ onLocationSelected, onClose }) => {
  const mapContainer = useRef(null);
  const marker = useRef(null);
  const [map, setMap] = useState(null);


  useEffect(() => {
    const newMap = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.derp.si/maps/streets-v2/style.json', // Use your map style URL
      center: [14.505751, 46.056946],
      zoom: 12,
    });

    const newMarker = new maplibregl.Marker({ draggable: true })
      .setLngLat([14.505751, 46.056946])
      .addTo(newMap);

    setMap(newMap);
    marker.current = newMarker;

    // Add dragend event listener to the marker
    newMarker.on('dragend', () => {
      const lngLat = newMarker.getLngLat();
      onLocationSelected(lngLat);
    });

    return () => {
      newMap.remove(); // Clean up the map when the component is unmounted
    };
  }, []);

  return (
    <div>
      <div ref={mapContainer} style={{ height: '400px' }} />
      <button onClick={() => onClose()}>Close</button>
    </div>
  );
};

export default LocationPickerComponent;
