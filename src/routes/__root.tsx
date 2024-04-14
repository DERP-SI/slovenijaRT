import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
import Map from "components/map/Map";
import StopLayer from "components/map/StopLayer";
import Navbar from "components/Navbar";

const Root = () => {
    return (
        <>
            <Outlet />
            <Navbar />
            <Map />
            <StopLayer />
        </>
    );
};

export const Route = createRootRoute({
    component: Root,
});
