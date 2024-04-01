import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
import Map from "components/map/Map";
import React from "react";
import { MapRenderProvider } from "./contexts/MapRenderContext";

import "./App.css";

import { routeTree } from "./routeTree.gen";

const queryClient = new QueryClient();
const router = createRouter({
    routeTree,
    context: {
        queryClient,
    },
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
});
declare module "@tanstack/react-router" {
    interface Register {
        router: typeof router;
    }
}

const App: React.FC = () => {
    return (
        <>
            <QueryClientProvider client={queryClient}>
                <MapRenderProvider>
                    <Map />
                    <RouterProvider router={router} />
                    <ReactQueryDevtools initialIsOpen={false} />
                    <TanStackRouterDevtools initialIsOpen={false} />
                </MapRenderProvider>
            </QueryClientProvider>
        </>
    );
};

export default App;
