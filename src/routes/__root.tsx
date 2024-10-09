import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
import Map from "components/map/Map";
import StopLayer from "components/map/StopLayer";
import PlanLayer from "components/map/PlanLayer";
import ParkingLayer from "components/map/ParkingLayer";
import MicromobilityLayer from "components/map/MicromobilityLayer";
import Navbar from "components/Navbar";
import SpeedDialLookup from "components/SpeedDialLookup";
import TripVehicleLayer from "src/components/map/TripVehicleLayer";
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { useRouter, useNavigate } from "@tanstack/react-router";
import BackButton from "src/components/BackButton";
import { useRef } from "react";

const Root = () => {
  const router = useRouter()
  const theme = createTheme({
    palette: {
      primary: {
        main: import.meta.env.VITE_THEME_COLOR_PRIMARY,
      },
      secondary: {
        main: import.meta.env.VITE_THEME_COLOR_SECONDARY,
      }
    },
  });
  return (
    <ThemeProvider theme={theme}>
      <div style={{ display: 'flex', flexDirection: 'column', height: "100%" }}>
        <div style={{ flex: 1 }} id="app-inner">
          {/* Hacky way to make Appler users happy */}
          <BackButton />

          <Map />
          <Outlet />
          <StopLayer />
          <PlanLayer />
          <ParkingLayer />
          <MicromobilityLayer />
          <TripVehicleLayer />
        </div>
        <Navbar />
      </div>
    </ThemeProvider>
  );
};

export const Route = createRootRoute({
  component: Root,
});
