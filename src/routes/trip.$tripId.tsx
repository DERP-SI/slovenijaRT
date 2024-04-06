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

import SensorsIcon from '@mui/icons-material/Sensors';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import DepartureBoardIcon from '@mui/icons-material/DepartureBoard';
import BusAlertIcon from '@mui/icons-material/BusAlert';

import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute('/trip/$tripId')({
  component: Trip,
})

function formatTime(seconds_arrival, seconds_departure, format, type) {
  if (format === 'relative') {
    let seconds = seconds_arrival;
    let now = DateTime.now({ zone: 'Europe/Ljubljana' });
    now = parseInt(now.toFormat('HH')) * 60 * 60 + parseInt(now.toFormat('mm')) * 60 + parseInt(now.toFormat('ss'));
    let time = seconds - now;

    if (time < 0) {
      // compare to departure time
      seconds = seconds_departure;
      time = seconds - now;
      if (time < 0)
        return type == 'final' ? 'Arrived' : 'Departed';
      else
        return 'At station';
    }

    if (time < 60) {
      let dt = type == 'first' ? `${time} s` : 'Arriving';
      return dt;
    }

    if (time > 3600) {
      return DateTime.now().setZone('Europe/Ljubljana').set({ hour: 0, minute: 0, second: 0 }).plus({ seconds: seconds }).toFormat('HH:mm');
    }

    let minutes = Math.floor(time / 60);

    var dt = `${minutes} min`;
  } else {
    var dt = DateTime.now().setZone('Europe/Ljubljana').set({ hour: 0, minute: 0, second: 0 }).plus({ seconds: seconds }).toFormat('HH:mm');
  }
  return dt;
}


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
          "line-opacity": 0.7,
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
          "line-opacity": 0.7,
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
          "circle-color": color,
        },
      });
    } else {
      if (map!.current!.getLayer("vehicles") && color != map!.current!.getPaintProperty("vehicles", "circle-color")) {
        map!.current!.setPaintProperty("vehicles", "circle-color", color);
      }  
      map!.current!.getSource("vehicles").setData({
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
        <ListItem><ListItemText primary="Loading trip details..." /></ListItem>
      </List>
    </BottomSheetPadded>
  }

  if (errorView) {
    return <BottomSheetPadded>
      <List style={{ padding: 0, width: '100%' }}>
        <ListItem><ListItemText primary="Error loading trip details." /></ListItem>
      </List>
    </BottomSheetPadded>
  }

  const clickHandler = (stop_id: string) => {
    console.log(stop_id);
    navigate({
      to: `/stop/${stop_id}`,
    });
  }

  return (
    <BottomSheetPadded>
      <List style={{ padding: 0, width: '100%' }}>
        <ListItem>
          <ListItemText primary={<div>
            <Stack direction="row" spacing={1}>
              <Chip label={<Typography component="span" variant="h6">{trip?.route_short_name}</Typography>} style={{ color: trip.text_color, backgroundColor: trip.color }} />
              <Typography variant="h6">{trip?.trip_headsign}</Typography>
            </Stack>
          </div>} ></ListItemText>
          <Divider />
        </ListItem>
        {trip.stop_times.length > 0 ? trip.stop_times.map((arrival, index) => (
          <ListItem key={index} button onClick={() => clickHandler(arrival.stop.gtfs_id)}>
            <ListItemText primary={
              <div style={{ fontWeight: index == 0 || index == trip.stop_times.length - 1 ? 'bold' : 'normal' }}>
                {arrival.stop.name} {arrival.alerts.length > 0 ? <BusAlertIcon style={{ color: 'orange', marginRight: '5px', fontSize: '1rem' }} /> : <></>}
              </div>
            }
              secondary={<Chip variant="outlined" size="small" label={arrival.stop.code || arrival.stop.gtfs_id} />} />
            <ListItemText primary={<div>
              {arrival.realtime_status === 'CANCELED' && <ErrorOutlineIcon style={{ color: 'red', marginRight: '5px', fontSize: '1rem' }} />}
              {arrival.realtime_status === 'UPDATED' && <SensorsIcon style={{ marginRight: '5px', fontSize: '1rem', animation: 'blink 2s linear infinite' }} />}
              {arrival.realtime_status !== 'CANCELED' && arrival.realtime_status !== 'UPDATED' && <DepartureBoardIcon style={{ marginRight: '5px', fontSize: '1rem' }} />}
              {formatTime(arrival.arrival_realtime, arrival.departure_realtime, 'relative', index == 0 ? 'first' : index == trip.stop_times.length - 1 ? 'final' : 'normal')}
            </div>}
              secondary={arrival.realtime_status}
              style={{ textAlign: 'right', color: arrival.realtime_status === 'CANCELED' ? 'red' : arrival.realtime_status === 'UPDATED' ? 'green' : 'black', minWidth: '8rem' }} />
          </ListItem>
        )) : <ListItem><ListItemText primary="No more arrivals are planned for today." /></ListItem>}
      </List>
    </BottomSheetPadded>
  )
}