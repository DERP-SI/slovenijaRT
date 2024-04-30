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

const Root = () => {
    const style = ``
    console.log(window.getComputedStyle(document.documentElement).getPropertyValue("--sab"))
    return (
        <div style={{style}}>
            <Map />
            <Outlet />
            <Navbar />
            <SpeedDialLookup />
            <StopLayer />
            <PlanLayer />
            <ParkingLayer />
            <MicromobilityLayer />
            <TripVehicleLayer />
        </div>
    );
};

export const Route = createRootRoute({
    component: Root,
});
