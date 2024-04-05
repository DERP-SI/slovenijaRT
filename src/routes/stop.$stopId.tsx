import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";


import { useStopsServiceGetStopStopsStopIdGet } from "src/generated/brezavta/queries";
import { StopDetails } from "src/generated/brezavta/requests";

import BottomSheetPadded from "src/components/BottomSheetPadded";

import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";

import BusAlertIcon from '@mui/icons-material/BusAlert';
import DepartureBoardIcon from '@mui/icons-material/DepartureBoard';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import SensorsIcon from '@mui/icons-material/Sensors';

import { Chip, Stack } from "@mui/material";
import { useNavigate } from "@tanstack/react-router";
import { formatTime } from "src/lib/util";


export const Route = createFileRoute("/stop/$stopId")({
  component: Stop,
});

function getNextTime (arrival, arrivals, index, format) {
  // find next arrival which has the same route id and headsign
  for (let i = index + 1; i < arrivals.length; i++) {
    if (arrival.route_id === arrivals[i].route_id && arrival.trip_headsign === arrivals[i].trip_headsign) {
      return 'Next ' + formatTime(arrivals[i].arrival_realtime, arrivals[i].departure_realtime, format, 'normal');
    }
  }
  return 'Last trip'
}


function Stop() {
  const navigate = useNavigate();
  const { stopId } = Route.useParams();

  const [arrivals, setArrivals] = useState<StopDetails>(undefined);

  const [loading, setLoading] = useState(true);


  let { data } = useStopsServiceGetStopStopsStopIdGet({ stopId: stopId, current: "true" });



  useEffect(() => {
    console.log(data);
    if (data) {
      setArrivals(data);
      setLoading(false);
    }
  }, [data]);


  if (loading) {
    return <BottomSheetPadded>
            <List style={{ padding: 0, width: '100%' }}>
                <ListItem><ListItemText primary="Loading arrivals..." /></ListItem>
            </List>
    </BottomSheetPadded>
  }

  const clickHandler = (trip_id: string) => {
    console.log(trip_id);
    navigate({
      to: `/trip/${trip_id}`,
    });
  }

  return (
    <BottomSheetPadded>
            <List style={{ padding: 0, width: '100%' }}>
                <ListItem>
                    <Typography variant="h6">Arrivals at <b>{arrivals.name}</b></Typography>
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
                        } secondary={(arrival.trip_id.includes('IJPP') ? 'to ' : "") + arrival.trip_headsign + (arrival.trip_id.includes('IJPP') ? ` | ${arrival.agency_name}` : "")} style={{ textAlign: 'left' }} />
                        <ListItemText primary={
                            <div>
                                {arrival.realtime_status === 'CANCELED' && <ErrorOutlineIcon style={{ color: 'red', marginRight: '5px', fontSize: '1rem' }} />}
                                {arrival.realtime_status === 'UPDATED' && <SensorsIcon style={{ marginRight: '5px', fontSize: '1rem', animation: 'blink 2s linear infinite' }} />}
                                {arrival.realtime_status !== 'CANCELED' && arrival.realtime_status !== 'UPDATED' && <DepartureBoardIcon style={{ marginRight: '5px', fontSize: '1rem' }} />}
                                {formatTime(arrival.arrival_realtime, arrival.departure_realtime, 'relative')}
                            </div>} secondary={getNextTime(arrival, arrivals.arrivals, index, 'relative')} style={{ textAlign: 'right', color: arrival.realtime_status === 'CANCELED' ? 'red' : arrival.realtime_status === 'UPDATED' ? 'green' : 'black', minWidth: '8rem' }} />
                    </ListItem>
                )) : <ListItem><ListItemText primary="No more arrivals are planned for today." /></ListItem>}
            </List>

    </BottomSheetPadded>
  );
}

export default Stop;