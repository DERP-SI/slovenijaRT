import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
import Map from "components/map/Map";
import StopLayer from "components/map/StopLayer";
import Navbar from "components/Navbar";

const Root = () => {
    return (
        <>
            <Map />
            <StopLayer />
            <Outlet />
            <Navbar />
            <TanStackRouterDevtools initialIsOpen={false} />
        </>
    );
};

export const Route = createRootRoute({
    component: Root,
});
