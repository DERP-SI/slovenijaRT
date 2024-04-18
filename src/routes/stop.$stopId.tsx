import { createFileRoute } from "@tanstack/react-router";
import React, { useRef, useEffect, useState, useContext } from "react";
import { DateTime } from "luxon";


import { StopDetails } from "src/generated/brezavta/requests";
import { useStopsServiceGetStopStopsStopIdGet } from "src/generated/brezavta/queries";

import BottomSheetPadded from "src/components/BottomSheetPadded";

import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";

import SensorsIcon from '@mui/icons-material/Sensors';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import DepartureBoardIcon from '@mui/icons-material/DepartureBoard';
import BusAlertIcon from '@mui/icons-material/BusAlert';

import { useNavigate } from "@tanstack/react-router";
import { Box, Chip, CircularProgress, Stack } from "@mui/material";

import { useTranslation } from 'react-i18next';
import { MapRenderContext } from "src/contexts/MapRenderContext";


export const Route = createFileRoute("/stop/$stopId")({
  component: Stop,
});

function formatTime (seconds_arrival, seconds_departure, format, t) {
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
            return t('Departed');
          else
            return t('In') + ' ' + Math.ceil(time / 60) + ' ' + t('min');
      }

      if (time < 60) {
          let dt = t('1 min');
          return dt;
      }

      if (time > 3600) {
          return DateTime.now().setZone('Europe/Ljubljana').set({ hour: 0, minute: 0, second: 0 }).plus({ seconds: seconds }).toFormat('HH:mm');
      }

      let minutes = Math.ceil(time / 60);

      var dt = `${minutes} min`;
  } else {
      var dt = DateTime.now().setZone('Europe/Ljubljana').set({ hour: 0, minute: 0, second: 0 }).plus({ seconds: seconds }).toFormat('HH:mm');
  }
  return dt;
}

function getNextTime (arrival, arrivals, index, format, t) {
  // find next arrival which has the same route id and headsign
  for (let i = index + 1; i < arrivals.length; i++) {
    if (arrival.route_id === arrivals[i].route_id && arrival.trip_headsign === arrivals[i].trip_headsign) {
      return t('Next') + ' ' + formatTime(arrivals[i].arrival_realtime, arrivals[i].departure_realtime, format, t);
    }
  }
  return t('Last trip')
}


function Stop() {
  const navigate = useNavigate();
  const { stopId } = Route.useParams();

  const [arrivals, setArrivals] = useState<StopDetails>(undefined);

  const [loading, setLoading] = useState(true);

  const { t } = useTranslation();

  let { data, refetch } = useStopsServiceGetStopStopsStopIdGet({ stopId: stopId, current: "true"});

  const {map, mapRef} = useContext(MapRenderContext);

  const [centered, setCentered] = useState(false);

  useEffect(() => {
    if (map && mapRef && arrivals && !centered) {
      map.current.flyTo({
        center: [arrivals.lon, arrivals.lat],
        zoom: 15,
        essential: true
      });
      setCentered(true);
    }
  }, [map, mapRef, arrivals, centered]);


  useEffect(() => {
    //console.log(data);
    if (data) {
      setArrivals(data);
      setLoading(false);
    }
  }, [data]);

  // refetch once every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 15000);
    return () => clearInterval(interval);
  }, [refetch]);


  if (loading) {
    return <BottomSheetPadded>
        <Box sx={{ display: 'flex', height: window.innerHeight / 2 , justifyContent: 'center', alignItems: 'center' }}>
          <CircularProgress />
        </Box>
    </BottomSheetPadded>
  }

  const clickHandler = (trip_id: string) => {
    //console.log(trip_id);
    navigate({
      to: `/trip/${trip_id}`,
    });
  }

  return (
    <BottomSheetPadded>
            <List style={{ padding: 0, width: '100%' }}>
                <ListItem>
                    <Typography variant="h6">{t('Arrivals at')} <b>{arrivals.name}</b></Typography>
                    <Divider />
                </ListItem>
                {arrivals.arrivals.length > 0 ? arrivals.arrivals.map((arrival, index) => (
                    <ListItem key={index} button onClick={() => clickHandler(arrival.trip_id)}>
                        <ListItemText primary={
                            <div>
                                <Stack direction="row" spacing={1}>
                                  <Chip label={<Typography component="span" variant="h6">{arrival?.route_short_name}</Typography>} style={{ color: arrival.route_color_text, backgroundColor: arrival.route_color_background }} />
                                  {arrival.alerts.length > 0 ? <BusAlertIcon style={{ color: 'orange', marginRight: '5px', fontSize: '1rem' }} /> : <div style={{ width: '24px' }}> </div> }
                                </Stack>
                            </div>
                        } secondary={arrival.trip_headsign.toUpperCase() + (arrival.trip_id.includes('IJPP') ? ` | ${arrival.agency_name}` : "")} style={{ textAlign: 'left' }} />
                        <ListItemText primary={
                            <div>
                                {arrival.realtime_status === 'CANCELED' && <ErrorOutlineIcon style={{ color: 'red', marginRight: '5px', fontSize: '1rem' }} />}
                                {arrival.realtime_status === 'UPDATED' && <SensorsIcon style={{ marginRight: '5px', fontSize: '1rem', animation: 'blink 2s linear infinite' }} />}
                                {arrival.realtime_status !== 'CANCELED' && arrival.realtime_status !== 'UPDATED' && <DepartureBoardIcon style={{ marginRight: '5px', fontSize: '1rem' }} />}
                                {formatTime(arrival.arrival_realtime, arrival.departure_realtime, 'relative', t)}
                            </div>} secondary={getNextTime(arrival, arrivals.arrivals, index, 'relative', t)} style={{ textAlign: 'right', color: arrival.realtime_status === 'CANCELED' ? 'red' : arrival.realtime_status === 'UPDATED' ? 'green' : 'black', minWidth: '8rem' }} />
                    </ListItem>
                )) : <ListItem><ListItemText primary={t("No more arrivals are planned for today.")} /></ListItem>}
            </List>

    </BottomSheetPadded>
  );
}

export default Stop;