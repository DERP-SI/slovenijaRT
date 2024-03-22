// MapContext.js
import React, { PropsWithChildren, createContext, useState } from "react";

export const MapContext = createContext<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mapState: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setMapState: React.Dispatch<any>;
  bottomSheetContent: "navigation" | "arrivals";
  setBottomSheetContent: React.Dispatch<React.SetStateAction<"navigation" | "arrivals">>;
  selectedStopId: string | null;
  setSelectedStopId: React.Dispatch<React.SetStateAction<string | null>>;
  selectedStopName: string | null;
  setSelectedStopName: React.Dispatch<React.SetStateAction<string | null>>;
  showStationArrivals: boolean;
  setShowStationArrivals: React.Dispatch<React.SetStateAction<boolean>>;
  displayStationArrivals: (stopId: string, name: string) => void;
}>(
  // @ts-expect-error We will fill it later
  null
);

export const MapProvider: React.FC<PropsWithChildren> = ({ children }) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [mapState, setMapState] = useState<any>(null); // Ensure proper default state initialization
  const [bottomSheetContent, setBottomSheetContent] = useState<
    "navigation" | "arrivals"
  >("navigation"); // 'navigation' or 'arrivals'
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [selectedStopName, setSelectedStopName] = useState<string | null>(null);
  const [showStationArrivals, setShowStationArrivals] = useState(false); // State to control the visibility of station arrivals

  const displayStationArrivals = (stopId: string, name: string) => {
    setSelectedStopId(stopId);
    setSelectedStopName(name);
    setBottomSheetContent("arrivals"); // Ensure this updates the state to show the arrivals view
    setShowStationArrivals(true);
  };

  // ... other context values and functions

  return (
    <MapContext.Provider
      value={{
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
      }}
    >
      {children}
    </MapContext.Provider>
  );
};
