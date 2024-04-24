import React, { useEffect, useState, useContext } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { DateTime } from "luxon";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import {
    brezavta_api__models__trips__Trip,
    LineStringModel,
    VehicleLocation,
} from "src/generated/brezavta/requests";
import {
    useTripsServiceGetTripTripsTripIdGet,
    useTripsServiceGetTripGeometryTripsTripIdGeometryGet,
    useTripsServiceGetVehicleLocationsTripsTripIdVehiclesGet,
} from "src/generated/brezavta/queries";
import { useNavigate } from "@tanstack/react-router";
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

function Trip() {
    const { map, mapRef } = useContext(MapRenderContext);
    const navigate = useNavigate();
    const { tripId } = Route.useParams();

    const [trip, setTrip] = useState<brezavta_api__models__trips__Trip | null>(null);
    const [polyline, setPolyline] = useState<LineStringModel | null>(null);
    const [loading, setLoading] = useState(true);
    const [errorView, setError] = useState(false);
    const [color, setColor] = useState("#000000");
    const [vehicleLocations, setVehicleLocations] = useState<VehicleLocation[] | null>(null);

    const { t } = useTranslation();

    const { data, error, refetch } = useTripsServiceGetTripTripsTripIdGet({
        tripId,
        date: DateTime.now().toFormat("yyyyMMdd"),
    });

    const { data: geodata } = useTripsServiceGetTripGeometryTripsTripIdGeometryGet({ tripId });
    const { data: vehicleLocation, refetch: refetchVehicles } = useTripsServiceGetVehicleLocationsTripsTripIdVehiclesGet({
        tripId,
    });

    // Handle loading and error state
    useEffect(() => {
        if (data) {
            setTrip(data);
            if (data.color !== color) {
                setColor(data.color); // Ensure color is updated properly
            }
            setLoading(false);
        } else if (error) {
            setError(true);
            setLoading(false);
        }
    }, [data, error, color]);

    // Update polyline when geodata changes
    useEffect(() => {
        if (geodata) {
            setPolyline(geodata);
        }
    }, [geodata]);

    // Update vehicle locations
    useEffect(() => {
        if (vehicleLocation) {
            setVehicleLocations(vehicleLocation);
        }
    }, [vehicleLocation]);

    // Handle polyline layer updates
    useEffect(() => {
        if (!map || !map.current || !mapRef || !mapRef.current || !polyline) {
            return;
        }

        const updatePolylineLayer = () => {
            const sourceData = {
                type: "FeatureCollection",
                features: [
                    {
                        type: "Feature",
                        geometry: {
                            type: "LineString",
                            coordinates: polyline.coordinates,
                        },
                        properties: {
                            color,
                        },
                    },
                ],
            };

            if (map.current.getLayer("trip-polyline")) {
                map.current.getSource("trip-polyline").setData(sourceData);
            } else {
                map.current.addSource("trip-polyline", {
                    type: "geojson",
                    data: sourceData,
                });

                map.current.addLayer({
                    id: "trip-polyline",
                    type: "line",
                    source: "trip-polyline",
                    paint: {
                        "line-color": ["get", "color"],
                        "line-width": 5,
                        "line-opacity": 0.75,
                    },
                });
            }
        };

        if (map.current.isStyleLoaded()) {
            updatePolylineLayer(); // Update the polyline if style is loaded
        } else {
            map.current.once("styledata", updatePolylineLayer); // Add event listener for style load
        }
    }, [map, mapRef, polyline, color]);

    // Handle vehicle locations updates
    useEffect(() => {
        if (!vehicleLocations || !map || !map.current || !mapRef || !mapRef.current) {
            return;
        }

        if (vehicleLocations.length > 0) {
            map.current.flyTo({
                center: [vehicleLocations[0].lon, vehicleLocations[0].lat],
                zoom: 15,
            });
        }

        if (color === "#000000" && vehicleLocations.length > 0) {
            setColor(vehicleLocations[0].color || "#000000");
        }

        const updateVehiclesLayer = () => {
            const sourceData = {
                type: "FeatureCollection",
                features: vehicleLocations.map((vehicle) => ({
                    type: "Feature",
                    geometry: {
                        type: "Point",
                        coordinates: [vehicle.lon, vehicle.lat],
                    },
                    properties: {
                        color: vehicle.color || color
                    },
                })),
            };

            if (map.current.getLayer("vehicles")) {
                map.current.getSource("vehicles").setData(sourceData);
            } else {
                map.current.addSource("vehicles", {
                    type: "geojson",
                    data: sourceData,
                });

                map.current.addLayer({
                    id: "vehicles",
                    type: "symbol",
                    source: "vehicles",
                    layout: {
                        "icon-image": "pulsing-dot",
                        "icon-allow-overlap": true,
                    },
                    paint: {
                        "icon-color": ["get", "color"],
                        "icon-halo-color": "#fff",
                        "icon-halo-width": 1,
                    },
                });
            }
        };

        if (map.current.isStyleLoaded()) {
            updateVehiclesLayer(); // Update vehicle layer if style is loaded
        } else {
            map.current.once("styledata", updateVehiclesLayer); // Add event listener for style load
        }
    }, [map, mapRef, vehicleLocations, color]);

    // Refetch data periodically to keep it up-to-date
    useEffect(() => {
        const interval = setInterval(refetchVehicles, 30000);
        return () => clearInterval(interval);
    }, [refetchVehicles]);

    useEffect(() => {
        const interval = setInterval(refetch, 30000);
        return () => clearInterval(interval);
    }, [refetch]);

    // Handle rendering logic based on loading/error state
    if (loading) {
        return (
            <BottomSheetPadded>
                <Box
                    sx={{ display: "flex", height: window.innerHeight / 2, justifyContent: "center", alignItems: "center" }}
                >
                    <CircularProgress />
                </Box>
            </BottomSheetPadded>
        );
    }

    if (errorView) {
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

    const hasAlerts = (trip) => trip.stop_times.some((stopTime) => stopTime.alerts.length > 0);

    return (
        <BottomSheetPadded>
            <List style={{ padding: 0, width: "100%" }}>
                <ListItem
                    sx={{
                        position: "sticky",
                        top: 0,
                        backgroundColor: "background.paper",
                        zIndex: 10,
                    }}
                >
                    <Stack direction="row" spacing={1}>
                        <Chip
                            label={
                                <Typography component="span" variant="h6">
                                    {trip?.route_short_name}
                                </Typography>
                            }
                            style={{ color: trip?.text_color, backgroundColor: trip?.color }}
                        />
                        <Typography variant="h6">{trip?.trip_headsign}</Typography>
                        {hasAlerts(trip) && <BusAlertIcon sx={{ color: "orange" }} />}
                    </Stack>
                    <Divider />
                </ListItem>
                <ListItem sx={{ display: "flex", flexDirection: "column", alignItems: "left" }}>
                    <ListItemText
                        primary={
                            vehicleLocations?.length > 0 ? (
                                <Typography variant="small">
                                    {t("Vehicle: ") +
                                        vehicleLocations.map((x) => x.vehicle.plate || x.vehicle.id).join(", ")}
                                </Typography>
                            ) : (
                                <></>
                            )
                        }
                    />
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
