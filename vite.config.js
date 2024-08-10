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
    server: {
        host: true, // This will enable LAN access, by allowing the server to listen on all addresses, including LAN.
        port: 5173, // You can specify the port you want the server to run on.
    },
});
