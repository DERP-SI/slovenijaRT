import React, { useEffect, useState } from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import SensorsIcon from '@mui/icons-material/Sensors';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import DepartureBoardIcon from '@mui/icons-material/DepartureBoard';
import BusAlertIcon from '@mui/icons-material/BusAlert';
import useSWR from 'swr'
import { DateTime } from "luxon";
import './StationArrivals.css';


const fetcher = url => fetch(url).then(r => r.json());

const formatTime = (seconds_arrival, seconds_departure, format) => {
    if (format === 'relative') {
        let seconds = seconds_arrival;
        let now = DateTime.now({ zone: 'Europe/Ljubljana' });
        now = parseInt(now.toFormat('HH')) * 60 * 60 + parseInt(now.toFormat('mm')) * 60 + parseInt(now.toFormat('ss'));
        let time = seconds - now;

        if (time < 0) {
            return 'Departed';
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
};

const StationArrivalsComponent = ({ stopId, stopName, isBottomSheetOpen, setIsBottomSheetOpen }) => {

    let date = new Date().toISOString().split('T')[0].replace(/-/g, '');

    const { data, error, isLoading } = useSWR(`http://127.0.0.1:8000/stops/${stopId}/arrivals?current=true`, fetcher, { refreshInterval: 10000 });

    const [arrivals, setArrivals] = useState([]);

    useEffect(() => {
        if (!data || error) return;
        setArrivals(data);
        setIsBottomSheetOpen(true);

    }, [stopId, data, error, isLoading]);

    if (isLoading) return <Typography>Loading...</Typography>;
    if (error) return <Typography>Error: {error.message}</Typography>;

    console.log(arrivals);

    //

    return (
        <div style={{ padding: '10px' }}>
            <List style={{ padding: 0, width: '100%' }}>
                <ListItem>
                    <Typography variant="h6">Arrivals at <b>{stopName}</b></Typography>
                    <Divider />
                </ListItem>
                {arrivals.length > 0 ? arrivals.map((arrival, index) => (
                    <ListItem key={index}>
                        <ListItemText primary={
                            <div>
                                {arrival.route_short_name} {arrival.alerts.length > 0 ? <BusAlertIcon style={{ color: 'orange', marginRight: '5px', fontSize: '1rem' }} /> : <div style={{ width: '24px' }}> </div> }
                            </div>
                        } secondary={(arrival.trip_id.includes('IJPP') ? 'to ' : "") + arrival.trip_headsign + (arrival.trip_id.includes('IJPP') ? ` | ${arrival.agency_name}` : "")} style={{ textAlign: 'left' }} />
                        <ListItemText primary={
                            <div>
                                {arrival.realtime_status === 'CANCELED' && <ErrorOutlineIcon style={{ color: 'red', marginRight: '5px', fontSize: '1rem' }} />}
                                {arrival.realtime_status === 'UPDATED' && <SensorsIcon style={{ marginRight: '5px', fontSize: '1rem', animation: 'blink 2s linear infinite' }} />}
                                {arrival.realtime_status !== 'CANCELED' && arrival.realtime_status !== 'UPDATED' && <DepartureBoardIcon style={{ marginRight: '5px', fontSize: '1rem' }} />}
                                {formatTime(arrival.arrival_realtime, arrival.departure_realtime, 'relative')}
                            </div>} secondary={arrival.realtime_status} style={{ textAlign: 'right', color: arrival.realtime_status === 'CANCELED' ? 'red' : arrival.realtime_status === 'UPDATED' ? 'green' : 'black', minWidth: '8rem' }} />
                    </ListItem>
                )) : <ListItem><ListItemText primary="No more arrivals are planned for today." /></ListItem>}
            </List>
        </div>
    );
};

export default StationArrivalsComponent;
