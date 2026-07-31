import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// Backend that the dev server proxies to. Override with VITE_PROXY_TARGET.
const BACKEND_URL = process.env.VITE_PROXY_TARGET || "http://localhost:8080";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    server: {
        host: true, // listen on the network, not just localhost — needed to
        // reach the dev server from a phone on the same WiFi
        // To open the dev server through a tunnel (ngrok etc.), add its hostname here.
        allowedHosts: [],
        proxy: {
            // Forward API calls and the socket.io handshake to the backend
            // running on 8080. This means only ONE public URL (this Vite dev
            // server's) needs to be exposed via ngrok/tunnel — the browser
            // talks to this same origin for everything, and Vite quietly
            // relays it to the backend behind the scenes.
            "/api": {
                target: BACKEND_URL,
                changeOrigin: true,
            },
            "/uploads": {
                target: BACKEND_URL,
                changeOrigin: true,
            },
            "/socket.io": {
                target: BACKEND_URL,
                ws: true, // required for Socket.IO's websocket upgrade
                changeOrigin: true,
            },
        },
    },
});
