import { defineConfig, loadEnv } from 'vite';
import react from "@vitejs/plugin-react-swc";
import { TanStackRouterVite } from "@tanstack/router-vite-plugin";
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd());
    return {
        plugins: [
            react(),
            TanStackRouterVite(),
            VitePWA({
                registerType: 'autoUpdate',
                manifest: {
                    name: env.VITE_APP_NAME,
                    short_name: env.VITE_APP_NAME,
                    theme_color: env.VITE_THEME_COLOR_PRIMARY,
                    icons: [
                        {
                            src: 'pwa-192x192.png',
                            sizes: '192x192',
                            type: 'image/png'
                        },
                        {
                            src: 'pwa-512x512.png',
                            sizes: '512x512',
                            type: 'image/png'
                        }
                    ]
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
    };
});

