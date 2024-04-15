import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
import Map from "components/map/Map";
import StopLayer from "components/map/StopLayer";
import PlanLayer from "components/map/PlanLayer";
import Navbar from "components/Navbar";

const Root = () => {
    return (
        <>
            <Map />
            <StopLayer />
            <PlanLayer />
            <Outlet />
            <Navbar />
        </>
    );
};

export const Route = createRootRoute({
    component: Root,
});
