import { createFileRoute } from '@tanstack/react-router'
import React, { useRef, useEffect, useState, useContext } from "react";
import { DateTime } from "luxon";
import BottomSheetPadded from "src/components/BottomSheetPadded";

import { brezavta_api__models__trips__Trip } from "src/generated/brezavta/requests";
import { useTripsServiceGetTripTripsTripIdGet } from "src/generated/brezavta/queries";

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

export const Route = createFileRoute('/trip/$tripId')({
  component: Trip,
})

function formatTime(seconds_arrival, seconds_departure, format) {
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
        return 'Departed';
      else
        return 'At station';
    }

    if (time < 60) {
      let dt = `${time} s`;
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
  const navigate = useNavigate()
  const { tripId } = Route.useParams()

  const [trip, setTrip] = useState<brezavta_api__models__trips__Trip | null>(null);

  const [loading, setLoading] = useState(true)

  const { data } = useTripsServiceGetTripTripsTripIdGet({ tripId })

  useEffect(() => {
    if (data) {
      setTrip(data);
      setLoading(false);
    }
  }, [data]);

  if (loading) {
    return <BottomSheetPadded>
      <List style={{ padding: 0, width: '100%' }}>
        <ListItem><ListItemText primary="Loading trip details..." /></ListItem>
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
          <ListItemText primary={`${trip.route_short_name} - ${trip.trip_headsign}`} ></ListItemText>
          <Divider />
        </ListItem>
        {trip.stop_times.length > 0 ? trip.stop_times.map((arrival, index) => (
          <ListItem key={index} onClick={() => clickHandler(arrival.stop.gtfs_id)}>
            <ListItemText primary={
              <div>
                {arrival.stop.name} {arrival.alerts.length > 0 ? <BusAlertIcon style={{ color: 'orange', marginRight: '5px', fontSize: '1rem' }} /> : <div style={{ width: '24px' }}> </div> }
              </div> 
            }
              secondary={arrival.stop.code || arrival.stop.gtfs_id} />
            <ListItemText primary={<div>
              {arrival.realtime_status === 'CANCELED' && <ErrorOutlineIcon style={{ color: 'red', marginRight: '5px', fontSize: '1rem' }} />}
              {arrival.realtime_status === 'UPDATED' && <SensorsIcon style={{ marginRight: '5px', fontSize: '1rem', animation: 'blink 2s linear infinite' }} />}
              {arrival.realtime_status !== 'CANCELED' && arrival.realtime_status !== 'UPDATED' && <DepartureBoardIcon style={{ marginRight: '5px', fontSize: '1rem' }} />}
              {formatTime(arrival.arrival_realtime, arrival.departure_realtime, 'relative')}
            </div>} 
             secondary={arrival.realtime_status}
            style={{ textAlign: 'right', color: arrival.realtime_status === 'CANCELED' ? 'red' : arrival.realtime_status === 'UPDATED' ? 'green' : 'black', minWidth: '8rem' }} />
          </ListItem>
        )) : <ListItem><ListItemText primary="No more arrivals are planned for today." /></ListItem>}
      </List>
    </BottomSheetPadded>
  )
}