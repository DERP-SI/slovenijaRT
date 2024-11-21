import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import React, { useEffect } from 'react'
import { MapRenderProvider } from './contexts/MapRenderContext'

import { App as capacitorApp } from '@capacitor/app'

import './App.css'

import { setupCapacitorNavigation } from './lib/capacitorStuff'
import { routeTree } from './routeTree.gen'

const queryClient = new QueryClient()
const router = createRouter({
    //basepath: import.meta.env.VITE_BASE_PATH,
    routeTree,
    context: {
        queryClient,
    },
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
})
declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router
    }
}

const App: React.FC = () => {
    // Capacitor-specific stuff
    useEffect(() => {
        setupCapacitorNavigation(capacitorApp, router)
    // loadCapacitorGeolocation();
    }, [])

    return (
        <>
            <QueryClientProvider client={queryClient}>
                <MapRenderProvider>
                    <RouterProvider router={router} />
                    <ReactQueryDevtools initialIsOpen={false} />
                </MapRenderProvider>
            </QueryClientProvider>
        </>
    )
}

export default App
