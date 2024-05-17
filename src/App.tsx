import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import React, { useEffect } from "react";
import { MapRenderProvider } from "./contexts/MapRenderContext";

import { App as cApp } from '@capacitor/app';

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
  cApp.addListener('backButton', data => {
    // Handle the back button
    console.log("Back button pressed");
    // if there is no history, exit the app
    if (router.history.index === 0) {
      cApp.exitApp();
    }
    console.log('going back', JSON.stringify(window.history));
    window.history.go(-1)
  });
    useEffect(() => {
        async function loadGeolocation() {
            try {
                const { Geolocation } = await import('@capacitor/geolocation');
                // Use Geolocation here
                console.log("Geolocation is loaded:", Geolocation);
                // set default navigator.geolocation
                navigator.geolocation = {
                    getCurrentPosition: (successCallback, errorCallback, options) => {
                      Geolocation.getCurrentPosition(options).then(
                        (result) => successCallback(result),
                        (error) => errorCallback(error)
                      );
                    },
                    watchPosition: (successCallback, errorCallback, options) => {
                      const id = Geolocation.watchPosition(options, result => {
                        successCallback(result);
                      }, error => {
                        errorCallback(error);
                      });
                      return id;
                    },
                    clearWatch: (id) => {
                      Geolocation.clearWatch({ id });
                    }
                  };

            } catch (e) {
                console.error("Failed to load Geolocation:", e);
                // Handle the failure accordingly
            }
        }

        loadGeolocation();
    }, []);
    

    return (
        <>
            <QueryClientProvider client={queryClient}>
                <MapRenderProvider>
                    <RouterProvider router={router} />
                    <ReactQueryDevtools initialIsOpen={false} />
                </MapRenderProvider>
            </QueryClientProvider>
        </>
    );
};

export default App;
