import React, { useContext } from 'react';
import { MapContext } from './mapContext';
import NavigationComponent from './navigation';
import StationArrivalsComponent from './stationArrivals';
import IconButton from '@mui/material/IconButton';
import AnchorIcon from '@mui/icons-material/Anchor';
import Box from '@mui/material/Box';

const BottomSheet = () => {
  const { bottomSheetContent, updateBottomSheetContent } = useContext(MapContext);

  const toggleBottomSheetContent = () => {
    if (bottomSheetContent === 'navigation') {
      updateBottomSheetContent('arrivals');
    } else {
      updateBottomSheetContent('navigation');
    }
  };

  const bottomSheetStyle = {
    paddingBottom: '60px', // Adjust this value based on the actual height of your navbar
  };

  return (
    <div>
    <Box sx={{ width: 'auto' }} style={bottomSheetStyle}>
      <IconButton onClick={toggleBottomSheetContent} style={{ position: 'absolute', top: -30, right: 10 }}>
        <AnchorIcon />
      </IconButton>
      {bottomSheetContent === 'navigation' && <NavigationComponent />}
      {bottomSheetContent === 'arrivals' && <StationArrivalsComponent />}
    </Box>
    </div>
  );
};

export default BottomSheet;
