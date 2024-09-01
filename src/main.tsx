import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import './i18n';

import { OpenAPI as OpenAPIConfig } from 'src/generated/brezavta/requests/core/OpenAPI';

OpenAPIConfig.BASE = 'https://api.beta.brezavta.si';

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
