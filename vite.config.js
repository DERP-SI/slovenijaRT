import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { TanStackRouterVite } from "@tanstack/router-vite-plugin";
import { VitePWA } from 'vite-plugin-pwa';
import basicSsl from '@vitejs/plugin-basic-ssl'


// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
        TanStackRouterVite(),
        // Auto-generate PWA manifest and service worker
        VitePWA({
            registerType: 'autoUpdate',
            // Enable PWA for dev server
            devOptions: {
                enabled: true
            },
            pwaAssets: {
                image: 'icons/favicon.svg',
                injectThemeColor: true,
            },
            includeAssets: ['assets/favicon.png', 'assets/apple-touch-icon.png', 'assets/mask-icon.svg'],
            manifest: {
              name: 'brezavta.si | Zemljevid mobilnosti',
              short_name: 'brezavta.si',
              description: 'Vse storitve mobilnosti na enem mestu',
              theme_color: '#ffffff',
            }
        }),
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
