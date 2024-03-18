import React, { useContext } from 'react';
import { MapContext } from './mapContext';
import NavigationComponent from './navigation';
import StationArrivalsComponent from './stationArrivals';

const BottomSheet = () => {
  const { bottomSheetContent } = useContext(MapContext);

  return (
    <div>
      {bottomSheetContent === 'navigation' && <NavigationComponent />}
      {bottomSheetContent === 'arrivals' && <StationArrivalsComponent />}
    </div>
  );
};

export default BottomSheet;
