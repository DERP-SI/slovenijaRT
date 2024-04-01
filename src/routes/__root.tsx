import { createRootRoute, Link, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
import Map from "components/map/Map";

export const Route = createRootRoute({
    component: () => (
        <>
            <Map />
            <Outlet />
            <hr />
            <div>
                <Link to="/">
          Home
                </Link>
                <Link to="/hihi">
          hi
                </Link>
            </div>
            <TanStackRouterDevtools initialIsOpen={false} />
        </>
    ),
});
