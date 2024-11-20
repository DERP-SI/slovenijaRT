import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { client } from "./generated/brezavta/requests/services.gen";
import './i18n';

client.setConfig({
    baseUrl: import.meta.env.VITE_API_BASE_URL,
    throwOnError: true, // If you want to handle errors on `onError` callback of `useQuery` and `useMutation`, set this to `true`
});

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
