// MapContext.js
import React, { createContext, useState } from 'react';

export const MapContext = createContext();

export const MapProvider = ({ children }) => {
    const [mapState, setMapState] = useState(null); // Ensure proper default state initialization
    const [bottomSheetContent, setBottomSheetContent] = useState('navigation'); // 'navigation' or 'arrivals'
    const [selectedStopId, setSelectedStopId] = useState(null);
    const [selectedStopName, setSelectedStopName] = useState(null);
    const [showStationArrivals, setShowStationArrivals] = useState(false); // State to control the visibility of station arrivals

    const displayStationArrivals = (stopId, name) => {
        setSelectedStopId(stopId);
        setSelectedStopName(name);
        setBottomSheetContent('arrivals'); // Ensure this updates the state to show the arrivals view
        setShowStationArrivals(true);
    };

    // ... other context values and functions

    return (
        <MapContext.Provider value={{
            mapState,
            setMapState,
            bottomSheetContent,
            setBottomSheetContent,
            showStationArrivals,
            setShowStationArrivals, // Include the setter function in the context
            displayStationArrivals, // Include the function in the context
            selectedStopId,
            setSelectedStopId, // Include the setter function in the context
            selectedStopName,
            setSelectedStopName, // Include the setter function in the context
        }}>
            {children}
        </MapContext.Provider>
    );
};
