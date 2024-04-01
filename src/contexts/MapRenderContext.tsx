import { PropsWithChildren, createContext, useRef } from "react";
import maplibregl from "maplibre-gl";

export const MapRenderContext = createContext<{
  map: React.MutableRefObject<maplibregl.Map | null> | null;
  mapRef: React.RefObject<HTMLDivElement> | null;
}>({
    map: null,
    mapRef: null,
});

export const MapRenderProvider: React.FC<PropsWithChildren> = ({ children }) => {
    const map = useRef<maplibregl.Map | null>(null);
    const mapRef = useRef<HTMLDivElement>(null);

    return (
        <MapRenderContext.Provider
            value={{
                map,
                mapRef,
            }}
        >
            {children}
        </MapRenderContext.Provider>
    );
};
