import React from 'react';
import { List, ListItem, ListItemText, Chip, Stack, Typography } from '@mui/material';
import SensorsIcon from '@mui/icons-material/Sensors';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import DepartureBoardIcon from '@mui/icons-material/DepartureBoard';
import BusAlertIcon from '@mui/icons-material/BusAlert';
import { useNavigate } from '@tanstack/react-router';

const ArrivalsList = ({ arrivals, formatTime, getNextTime, t }) => {
  const navigate = useNavigate();

  const clickHandler = (tripId) => {
    navigate({
      to: `/trip/${tripId}`,
    });
  };

  return (
    <List style={{ padding: 0, width: '100%' }}>
      {arrivals && arrivals.length > 0 ? (
        arrivals.map((arrival, index) => (
          <ListItem key={index} button onClick={() => clickHandler(arrival.trip_id)}>
            <ListItemText
              primary={
                <Stack direction="row" spacing={1}>
                  <Chip
                    label={<Typography component="span" variant="h6">{arrival.route_short_name}</Typography>}
                    style={{
                      color: arrival.route_color_text,
                      backgroundColor: arrival.route_color_background,
                    }}
                  />
                  {arrival.alerts.length > 0 ? (
                    <BusAlertIcon style={{ color: 'orange', marginRight: '5px', fontSize: '1rem' }} />
                  ) : (
                    <div style={{ width: '24px' }} />
                  )}
                </Stack>
              }
              secondary={arrival.trip_headsign.toUpperCase() + (arrival.trip_id.includes('IJPP') ? ` | ${arrival.agency_name}` : "")}
              style={{ textAlign: 'left' }}
            />
            <ListItemText
            primary={
                <Stack
                direction="row"
                justifyContent="flex-end" // Ensures alignment to the right
                // vertically center the icon and text
                verticalAlign="center"
                alignItems="center"
                sx={{ width: '100%' }} // Full-width container to align text properly
                >
                {arrival.realtime_status === 'CANCELED' ? (
                    <ErrorOutlineIcon style={{ color: 'red', fontSize: '1rem', marginRight: '5px' }} />
                ) : arrival.realtime_status === 'UPDATED' ? (
                    <SensorsIcon style={{ fontSize: '1rem', animation: 'blink 2s linear infinite', marginRight: '5px' }} />
                ) : (
                    <DepartureBoardIcon style={{ fontSize: '1rem', marginRight: '5px' }} />
                )}
                {formatTime(arrival.arrival_realtime, arrival.departure_realtime, 'relative', t)}
                </Stack>
            }
            secondary={getNextTime(arrival, arrivals, index, 'relative', t)}
            sx={{
                textAlign: 'right', // Ensures text alignment to the right
                color: arrival.realtime_status === 'CANCELED' ? 'red' : arrival.realtime_status === 'UPDATED' ? 'green' : 'black',
                minWidth: '8rem', // Maintain the minimum width for consistent alignment
            }}
            />
          </ListItem>
        ))
      ) : (
        <ListItem>
          <ListItemText primary={t("No more arrivals are planned for today.")} />
        </ListItem>
      )}
    </List>
  );
};

export default ArrivalsList;
