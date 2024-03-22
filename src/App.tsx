import React, { Suspense, useState } from "react";
import { BrowserRouter as Router, useLocation } from "react-router-dom";
import Navbar from "./components/navbar";
import BottomSheet from "./components/bottomSheet"; // Import your bottom sheet component
import SwipeableDrawer from "@mui/material/SwipeableDrawer";
import { MapProvider } from "./components/mapContext";
import "./App.css";

const Map = React.lazy(() => import("./components/map"));

function AppWrapper() {
  const location = useLocation();

  // State to control the bottom sheet visibility
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(true);

  const toggleBottomSheet = () => {
    // set the bottom sheet to be navigation type
    setIsBottomSheetOpen(!isBottomSheetOpen);
  };

  return (
    <div className="App">
      <div className="main-content">
        <Suspense fallback={<div>Loading...</div>}>
          <div
            style={{ display: location.pathname === "/" ? "block" : "none" }}
          >
            <Map />
          </div>
          <div
            style={{
              display: location.pathname === "/info" ? "block" : "none",
            }}
          >
            <div>Info</div>
          </div>
        </Suspense>
      </div>
      <Navbar onRoutesClick={toggleBottomSheet} />
      {/* Bottom Sheet */}
      <SwipeableDrawer
        anchor="bottom"
        open={isBottomSheetOpen}
        onOpen={() => setIsBottomSheetOpen(true)}
        onClose={() => setIsBottomSheetOpen(false)}
      >
        <BottomSheet
          isBottomSheetOpen={isBottomSheetOpen}
          setIsBottomSheetOpen={setIsBottomSheetOpen}
        />
      </SwipeableDrawer>
    </div>
  );
}

function App() {
  return (
    <MapProvider>
      <Router>
        <AppWrapper />
      </Router>
    </MapProvider>
  );
}

export default App;
