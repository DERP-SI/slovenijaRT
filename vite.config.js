import { TanStackRouterVite } from "@tanstack/router-vite-plugin";
import react from "@vitejs/plugin-react-swc";
import { defineConfig, loadEnv } from "vite";
import { VitePWA } from 'vite-plugin-pwa';


// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd());
    return {
        //base: env.VITE_BASE_PATH,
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
                    image: 'public/logo.svg',
                    injectThemeColor: true,
                    overrideManifestIcons: true,
                },
                // includeAssets: ['assets/favicon.png', 'assets/apple-touch-icon.png', 'assets/mask-icon.svg'],
                manifest: {
                    name: env.VITE_APP_NAME,
                    short_name: env.VITE_APP_NAME_SHORT,
                    theme_color: env.VITE_THEME_COLOR_PRIMARY,
                    description: env.VITE_APP_DESCRIPTION,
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
    };
});
