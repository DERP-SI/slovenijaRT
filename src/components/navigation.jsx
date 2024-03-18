import React, { useState } from 'react';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LocationSelectionComponent from './locationSelectionComponent';

const NavigationComponent = () => {
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [isLocationSelectorOpen, setIsLocationSelectorOpen] = useState(false);
  const [locationType, setLocationType] = useState('');

  const openLocationSelector = (type) => {
    setLocationType(type);
    setIsLocationSelectorOpen(true);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const location = `Lat: ${position.coords.latitude}, Long: ${position.coords.longitude}`;
          // geocode
          const response = await fetch(`http://pelias.mirinda.ts.pirnet.si/v1/reverse?point.lat=${position.coords.latitude}&point.lon=${position.coords.longitude}`);
          const data = await response.json();
          const address = data.features[0].properties.label;
          handleLocationSelect(address);
        },
        (error) => {
          console.error("Error getting location: ", error);
        }
      );
    } else {
      console.error("Geolocation is not supported by this browser.");
    }
  };

  const handleLocationSelect = (location) => {
    if (locationType === 'source') {
      setSource(location);
    } else if (locationType === 'destination') {
      setDestination(location);
    }
    setIsLocationSelectorOpen(false);
  };

  const handleClose = () => {
    setIsLocationSelectorOpen(false);
  };

  return (
    <div style={{ padding: '10px' }}>
      <Typography variant="h6">Where to today?</Typography>
      <TextField
        label="Source"
        variant="outlined"
        fullWidth
        margin="normal"
        value={source}
        onFocus={() => openLocationSelector('source')}
      />
      <TextField
        label="Destination"
        variant="outlined"
        fullWidth
        margin="normal"
        value={destination}
        onFocus={() => openLocationSelector('destination')}
      />
      {isLocationSelectorOpen && (
        <LocationSelectionComponent
          onLocationSelect={handleLocationSelect}
          useCurrentLocation={getCurrentLocation}
          onClose={handleClose}
        />
      )}
    </div>
  );
};

export default NavigationComponent;
