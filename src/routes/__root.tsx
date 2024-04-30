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
    let styles = window.getComputedStyle(document.documentElement)
    for (let i = 0; i < styles.length; i++) {
        let name = styles[i]
        let value = styles.getPropertyValue(name)
        console.log(`${name}:${value};`);
    }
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
