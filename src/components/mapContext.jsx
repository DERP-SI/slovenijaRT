// MapContext.js
import React, { createContext, useState } from 'react';

export const MapContext = createContext();

export const MapProvider = ({ children }) => {
  const [mapState, setMapState] = useState(/* initial map state */);
  const [bottomSheetContent, setBottomSheetContent] = useState('navigation'); // 'navigation' or 'arrivals'

  // other context values and functions

  return (
    <MapContext.Provider value={{ mapState, setMapState, bottomSheetContent, setBottomSheetContent }}>
      {children}
    </MapContext.Provider>
  );
};
