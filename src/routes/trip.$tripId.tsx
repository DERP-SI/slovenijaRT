import { createFileRoute } from '@tanstack/react-router'
import React, { useRef, useEffect, useState, useContext } from "react";
import { DateTime } from "luxon";
import BottomSheetPadded from "src/components/BottomSheetPadded";
import { MapRenderContext } from "src/contexts/MapRenderContext";

import { brezavta_api__models__trips__Trip, LineStringModel, VehicleLocation } from "src/generated/brezavta/requests";
import { useTripsServiceGetTripTripsTripIdGet, useTripsServiceGetTripGeometryTripsTripIdGeometryGet, useTripsServiceGetVehicleLocationsTripsTripIdVehiclesGet } from "src/generated/brezavta/queries";

import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';

import { useNavigate } from "@tanstack/react-router";
import TripArrivals from 'src/components/TripArrivals';
import AlertDrawer from 'src/components/AlertDrawer';
import BusAlertIcon from '@mui/icons-material/BusAlert';
import { useTranslation } from 'react-i18next';



export const Route = createFileRoute('/trip/$tripId')({
  component: Trip,
})



function Trip() {
  const { map, mapRef } = useContext(MapRenderContext);
  const navigate = useNavigate()
  const { tripId } = Route.useParams()

  const [trip, setTrip] = useState<brezavta_api__models__trips__Trip | null>(null);

  const [polyline, setPolyline] = useState<LineStringModel | null>(null);

  const [loading, setLoading] = useState(true)

  const [errorView, setError] = useState(false)

  const [color, setColor] = useState('#000000')

  const [vehicleLocations, setVehicleLocations] = useState<VehicleLocation[] | null>(null);

  const { t } = useTranslation();

  const { data, error, refetch } = useTripsServiceGetTripTripsTripIdGet({ tripId: tripId, date: DateTime.now().toFormat('yyyyMMdd') });


  useEffect(() => {
    if (data) {
      if (data!.color !== color) {
        setColor(data!.color);
      }
      setTrip(data);
      setLoading(false);
    } else if (error) {
      console.error(error);
      setLoading(false);
      setError(true);
    }
  }, [data, error]);

  const { data: geodata } = useTripsServiceGetTripGeometryTripsTripIdGeometryGet({ tripId: tripId });

  useEffect(() => {
    if (geodata) {
      setPolyline(geodata);
    }
  }, [geodata]);


  useEffect(() => {
    if (!map || !map.current || !mapRef || !mapRef.current) {
      console.error("map or mapRef not available");
      return;
    }
    if (!polyline) {
      console.error("polyline not available");
      return;
    }

    console.log(polyline);

    // remove the layer if it already exists
    if (map.current.getLayer("trip-polyline")) {
      map.current.removeLayer("trip-polyline");
      map.current.addLayer({
        id: "trip-polyline",
        type: "line",
        source: "trip-polyline",
        layout: {
          "line-join": "round",
          "line-cap": "round",
        },
        paint: {
          "line-color": color,
          "line-width": 5,
          "line-opacity": 0.5,
        },
      });
    } else {
      map.current.addLayer({
        id: "trip-polyline",
        type: "line",
        source: "trip-polyline",
        layout: {
          "line-join": "round",
          "line-cap": "round",
        },
        paint: {
          "line-color": color,
          "line-width": 5,
          "line-opacity": 0.5,
        },
      });
    }


    // remove the source if it already exists
    if (!map.current.getSource("trip-polyline")) {
      map.current.addSource("trip-polyline", {
        type: "geojson",
        data: {
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: polyline.coordinates,
          },
        },
      });
    } else {
      console.log("updating source");
      map.current.getSource("trip-polyline").setData({
        type: "Feature",
        geometry: {
          type: "LineString",
          coordinates: polyline.coordinates,
        },
      });
    }


  }, [map, mapRef, polyline, color]);

  useEffect(() => {
    // hide all stops that are not in the trip
    if (!map || !map.current || !mapRef || !mapRef.current) {
      console.error("map or mapRef not available");
      return;
    }
    if (!trip) {
      console.error("trip not available");
      return;
    }

    // hide all stops that are not in the trip
    map.current.setFilter("stops", [
      "in",
      "gtfs_id",
      ...trip.stop_times.map((x) => x.stop.gtfs_id),
    ]);
    

  }, [map, mapRef, trip])


  const { data: vehicleLocation, refetch: refetch2 } = useTripsServiceGetVehicleLocationsTripsTripIdVehiclesGet({ tripId: tripId });

  useEffect(() => {
    if (vehicleLocation) {
      setVehicleLocations(vehicleLocation);
    }
  }, [vehicleLocation]);

    // refetch once every 15 seconds
    useEffect(() => {
      const interval = setInterval(() => {
        refetch();
      }, 30000);
      return () => clearInterval(interval);
    }, [refetch]);

      // refetch once every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetch2();
    }, 30000);
    return () => clearInterval(interval);
  }, [refetch2]);
  
  useEffect(() => {
    if (!map || !map.current || !mapRef || !mapRef.current) {
      console.error("map or mapRef not available");
      return;
    }
    if (!vehicleLocations) {
      console.error("vehicleLocations not available");
      return;
    }

    /*if (map!.current!.getLayer("vehicles") && color != map!.current!.getPaintProperty("vehicles", "circle-color")) {
      map!.current!.setPaintProperty("vehicles", "circle-color", color);
    }  */

    // center map on the first vehicle
    if (vehicleLocations.length > 0) {
      map.current.flyTo({
        center: [vehicleLocations[0].lon, vehicleLocations[0].lat - 0.0025],
        zoom: 15,
      });
    }
    // create layer for vehicles
    if (!map.current.getLayer("vehicles")) {
      map.current.addLayer({
        id: "vehicles",
        type: "circle",
        source: {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: vehicleLocations.map((vehicle) => {
              return {
                type: "Feature",
                geometry: {
                  type: "Point",
                  coordinates: [vehicle.lon, vehicle.lat],
                },
                properties: {
                  title: vehicle.vehicle!.plate,
                  icon: "bus",
                },
              };
            }),
          },
        },
        // for now just make it a circle
        paint: {
          "circle-radius": 10,
          "circle-color": vehicleLocations.length > 0 ? vehicleLocations[0].color : color,
          "circle-stroke-width": 3,
          "circle-stroke-color": "#fff",
        },
      });
    } else {
      // update the color of the vehicles
      map.current.setPaintProperty("vehicles", "circle-color", color);
      map!.current!.getSource("vehicles")!.setData({
        type: "FeatureCollection",
        features: vehicleLocations.map((vehicle) => {
          return {
            type: "Feature",
            geometry: {
              type: "Point",
              coordinates: [vehicle.lon, vehicle.lat],
            },
            properties: {
              title: vehicle.vehicle!.plate,
              icon: "bus",
            },
          };
        }),
      });
    }

  }, [map, mapRef, vehicleLocations, color]);



  if (loading) {
    return <BottomSheetPadded>
      <List style={{ padding: 0, width: '100%' }}>
        <ListItem><ListItemText primary={t("Loading trip details...")} /></ListItem>
      </List>
    </BottomSheetPadded>
  }

  if (errorView) {
    return <BottomSheetPadded>
      <List style={{ padding: 0, width: '100%' }}>
        <ListItem><ListItemText primary={t("Error loading trip details.")} /></ListItem>
      </List>
    </BottomSheetPadded>
  }

  function hasAlerts(trip: brezavta_api__models__trips__Trip) {
    for (const stopTime of trip.stop_times) {
      if (stopTime.alerts.length > 0) {
        return true;
      }
    }
    return false;
  }


  return (
    <BottomSheetPadded>
      <List style={{ padding: 0, width: '100%' }}>
        <ListItem
              sx={{
                position: 'sticky',
                top: 0, // stick to the top of the container
                backgroundColor: 'background.paper', // use the theme's background color
                zIndex: 10, // ensure it stacks above other items when scrolling
              }}
              >
          <ListItemText primary={<div>
            <Stack direction="row" spacing={1}>
              <Chip label={<Typography component="span" variant="h6">{trip?.route_short_name}</Typography>} style={{ color: trip.text_color, backgroundColor: trip.color }} />
              <Typography variant="h6">{trip?.trip_headsign}</Typography>
              {hasAlerts(trip) && <BusAlertIcon sx={{ color: 'orange' }} />}
            </Stack>
          </div>} ></ListItemText>
          <Divider />
        </ListItem>
        <ListItem sx={{ display: 'flex', flexDirection: 'column', alignItems: 'left' }}>
          <ListItemText primary={vehicleLocations && vehicleLocations.length > 0 ? (<Typography variant="small">{t("Operated by ") + " " + vehicleLocations[0].vehicle.operator_name}</Typography>) : (<></>)} />
          <ListItemText primary={vehicleLocations && vehicleLocations.length > 0 ? (<Typography variant="small">{t("Vehicle: ") + " " + vehicleLocations.map(x => x.vehicle.plate || x.vehicle.id).join(', ')}</Typography>) : (<></>)} />
          <Divider sx={{ width: '100%' }} />
        </ListItem>
        <ListItem sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <AlertDrawer tripData={trip} />
        <TripArrivals tripData={trip} />
        </ListItem>
      </List>
    </BottomSheetPadded>
  )
}