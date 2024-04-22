import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { TanStackRouterVite } from "@tanstack/router-vite-plugin";
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(), 
        TanStackRouterVite(),
        VitePWA({ registerType: 'autoUpdate' }),
    ],
    resolve: {
        alias: {
            src: "/src",
            components: "/src/components",
            assets: "/src/assets",
            lib: "/src/lib",
            generated: "/src/generated",
        },
    },
});
