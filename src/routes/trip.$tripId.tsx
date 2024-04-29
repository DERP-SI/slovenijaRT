import React, { useEffect, useReducer, useContext } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { DateTime } from "luxon";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import {
    useTripsServiceGetTripTripsTripIdGet,
    useTripsServiceGetTripGeometryTripsTripIdGeometryGet,
    useTripsServiceGetVehicleLocationsTripsTripIdVehiclesGet,
} from "src/generated/brezavta/queries";
import { useTranslation } from "react-i18next";
import {
    List,
    ListItem,
    ListItemText,
    Divider,
    Typography,
    Chip,
    Stack,
    Box,
    CircularProgress,
} from "@mui/material";
import BusAlertIcon from "@mui/icons-material/BusAlert";

import BottomSheetPadded from "src/components/BottomSheetPadded";
import TripArrivals from "src/components/TripArrivals";
import AlertDrawer from "src/components/AlertDrawer";

export const Route = createFileRoute("/trip/$tripId")({
    component: Trip,
});

const initialState = {
    trip: null,
    polyline: null,
    vehicleLocations: null,
    loading: true,
    error: false,
    color: "#000000",
};

function tripReducer(state, action) {
    switch (action.type) {
        case "SET_TRIP":
            return { ...state, trip: action.payload, loading: false };
        case "SET_POLYLINE":
            return { ...state, polyline: action.payload };
        case "SET_VEHICLE_LOCATIONS":
            return { ...state, vehicleLocations: action.payload };
        case "SET_COLOR":
            return { ...state, color: action.payload };
        case "SET_ERROR":
            return { ...state, error: true, loading: false };
        default:
            throw new Error("Unknown action type");
    }
}

function Trip() {
    const [state, dispatch] = useReducer(tripReducer, initialState);
    const { map } = useContext(MapRenderContext);
    const { tripId } = Route.useParams();
    const { t } = useTranslation();

    const { data, error, refetch } = useTripsServiceGetTripTripsTripIdGet({
        tripId,
        date: DateTime.now().toFormat("yyyyMMdd"),
    });

    const { data: geodata } = useTripsServiceGetTripGeometryTripsTripIdGeometryGet({ tripId });
    const { data: vehicleLocation, refetch: refetchVehicles } = useTripsServiceGetVehicleLocationsTripsTripIdVehiclesGet({
        tripId,
    });

    // Periodically refetch data, but clean up the interval on unmount
    useEffect(() => {
        const interval = setInterval(() => {
            refetch();
            refetchVehicles();
        }, 30000);

        return () => {
            clearInterval(interval); // Cleanup interval on component unmount
        };
    }, [refetch, refetchVehicles]);

    // Handle trip data loading and error states
    useEffect(() => {
        if (data) {
            dispatch({ type: "SET_TRIP", payload: data });
            dispatch({ type: "SET_COLOR", payload: data.color });
        } else if (error) {
            dispatch({ type: "SET_ERROR" });
        }
    }, [data, error]);

    // Update polyline data
    useEffect(() => {
        if (geodata) {
            dispatch({ type: "SET_POLYLINE", payload: geodata });
        }
    }, [geodata]);

    // Update vehicle locations
    useEffect(() => {
        if (vehicleLocation) {
            dispatch({ type: "SET_VEHICLE_LOCATIONS", payload: vehicleLocation });
        }
    }, [vehicleLocation]);

    const { trip, vehicleLocations } = state; // Define trip here

    const vehicleLayer = map?.current?.getLayer("vehicles");
    const polylineLayer = map?.current?.getLayer("tripPolyline");

    // Function to update the map with the new polyline data
    const updatePolylineLayer = () => {
        if (!state.polyline || map?.current === undefined) {
            return;
        }

        const sourceData = {
            type: "FeatureCollection",
            features: [
                {
                    type: "Feature",
                    geometry: {
                        type: "LineString",
                        coordinates: state.polyline.coordinates,
                    },
                    properties: {
                        color: state.polyline.properties.color || state.color,
                    },
                },
            ],
        };

        const mapInstance = map.current;

        if (mapInstance.getLayer("tripPolyline")) {
            mapInstance.getSource("tripPolyline").setData(sourceData);
        }
    };

    useEffect(() => {
        if (map?.current) {
            const mapInstance = map.current;

            if (mapInstance.isStyleLoaded() && mapInstance.getSource("tripPolyline")) {
                updatePolylineLayer();
            } else {
                mapInstance.on("styledata", updatePolylineLayer);
            }
        }
    }, [state.polyline, state.color, map, polylineLayer]);

    // Function to update vehicle location data on the map
    const updateVehiclesLayer = () => {
        if (!state.vehicleLocations || map?.current === undefined) {
            return;
        }

        const sourceData = {
            type: "FeatureCollection",
            features: state.vehicleLocations.map((vehicle) => ({
                type: "Feature",
                geometry: {
                    type: "Point",
                    coordinates: [vehicle.lon, vehicle.lat],
                },
                properties: {
                    color: vehicle.color || state.color,
                },
            })),
        };

        if (map.current.getLayer("vehicles")) {
            map.current.getSource("vehicles").setData(sourceData);
        }

        if (state.vehicleLocations.length > 0) {
            map.current.flyTo({
                center: [state.vehicleLocations[0].lon, state.vehicleLocations[0].lat],
                zoom: 15,
            });
        }
    };

    useEffect(() => {
        if (map?.current && state.vehicleLocations) {
            const mapInstance = map.current;

            if (mapInstance.isStyleLoaded() && mapInstance.getSource("vehicles")) {
                updateVehiclesLayer();
            } else {
                mapInstance.on("styledata", updateVehiclesLayer);
            }
        }
    }, [state.vehicleLocations, state.color, map, vehicleLayer]);

    // Check if the trip has alerts
    const hasAlerts = (trip) => {
        return trip?.stop_times?.some((stopTime) => stopTime.alerts.length > 0);
    };

    // Handle loading and error states
    if (state.loading) {
        return (
            <BottomSheetPadded>
                <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: window.innerHeight / 2 }}>
                    <CircularProgress />
                </Box>
            </BottomSheetPadded>
        );
    }

    if (state.error) {
        return (
            <BottomSheetPadded>
                <List style={{ padding: 0, width: "100%" }}>
                    <ListItem>
                        <ListItemText primary={t("Error loading trip details.")} />
                    </ListItem>
                </List>
            </BottomSheetPadded>
        );
    }

    return (
        <BottomSheetPadded>
            <List style={{ padding: 0, width: "100%" }}>
                <ListItem>
                    <Stack direction="row" spacing={1}>
                        <Chip
                            label={<Typography component="span" variant="h6">{trip?.route_short_name}</Typography>}
                            style={{ color: trip?.text_color, backgroundColor: trip?.color }}
                        />
                        <Typography variant="h6">{trip?.trip_headsign}</Typography>
                        {hasAlerts(trip) && <BusAlertIcon sx={{ color: "orange" }} />}
                    </Stack>
                </ListItem>
                <Divider />
                <ListItem sx={{ display: "flex", flexDirection: "column", alignItems: "left" }}>
                    {vehicleLocations?.length > 0 ? (
                        <Typography variant="small">
                            {t("Vehicle") + ": " + vehicleLocations.map((x) => x.vehicle.plate || x.vehicle.id).join(", ")}
                        </Typography>
                    ) : null}
                    <Divider sx={{ width: "100%" }} />
                </ListItem>
                <ListItem sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <AlertDrawer tripData={trip} />
                    <TripArrivals tripData={trip} />
                </ListItem>
            </List>
        </BottomSheetPadded>
    );
}

export default Trip;
