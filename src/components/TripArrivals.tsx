import React, { useEffect, useRef } from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import FiberManualRecordOutlinedIcon from '@mui/icons-material/FiberManualRecordOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { DateTime } from 'luxon';
import { Box } from '@mui/material';

import SensorsIcon from '@mui/icons-material/Sensors';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import DepartureBoardIcon from '@mui/icons-material/DepartureBoard';
import BusAlertIcon from '@mui/icons-material/BusAlert';

import { useNavigate } from "@tanstack/react-router";

import { useTranslation } from 'react-i18next';

// Helper function to convert seconds to HH:MM format
function formatTime(seconds_arrival, seconds_departure, format, t) {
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
    } else if (format === 'delay') {
      if (Math.abs(seconds_arrival) <= 59) {
        return '';
      } else if (seconds_arrival >= 60) {
        return `+${Math.ceil(seconds_arrival / 60)} min`;
      } else {
        return `-${Math.ceil(Math.abs(seconds_arrival) / 60)} min`;
      }
    } else {
      let seconds = seconds_arrival;
      let now = DateTime.now({ zone: 'Europe/Ljubljana' });
        var dt = DateTime.now().setZone('Europe/Ljubljana').set({ hour: 0, minute: 0, second: 0 }).plus({ seconds: seconds_arrival }).toFormat('HH:mm');
    }
    return dt;
}

const BusStop = ({ stop, sequence, realtime, realtimeStatus, arrivalRealtime, departureRealtime, isLast, isFirst, color, isPassed, stopRef, gtfsId, delay }) => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const clickHandler = (stop_id: string) => {
      console.log(stop_id);
      navigate({
        to: `/stop/${stop_id}`,
      });
    }
    return (
        <Box
          ref={stopRef}
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            width: '100%',
            height: '3rem',
            position: 'relative', // Relative because we're going to use a pseudo-element for the line
            '&::after': {
              content: '""',
              position: 'absolute',
              top: '67%',
              left: '0.72rem',
              height: isLast ? '0%' : '66%', // Half height for the last item, full height for others
              width: '8px',
              bgcolor: !isPassed ? color : 'lightgrey',
              zIndex: -1, // Ensure the line is behind the icons
            }
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 'auto',
              justifyContent: 'center',
              height: '2rem',
              position: 'relative', // So that the icon is above the pseudo-element line
              zIndex: 1, // Above the line
            }}
          >
            {(isFirst || isLast) && <FiberManualRecordIcon sx={{ fontSize: '2rem', color: !isPassed ? color : 'lightgrey' }} />}
            {!(isFirst || isLast) && <FiberManualRecordOutlinedIcon sx={{ fontSize: '2rem', color: !isPassed ? color : 'lightgrey' }} />}
          </ListItemIcon>
          <ListItem
            sx={{
              width: '100%',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              height: (isFirst || isLast) ? '4rem' : '3rem',
              paddingTop: 0,
              paddingBottom: 0,
            }}
            button
            onClick={() => clickHandler(gtfsId)}
          >
            <ListItemText
              primary={<Typography sx={{ fontWeight: 'bold', opacity: isPassed ? 0.3 : 1 }}>{stop.name}</Typography>}
            />
            <ListItemText
              sx={{ textAlign: 'right', opacity: isPassed ? 0.3 : 1, color: realtimeStatus === 'CANCELED' ? 'red' : realtimeStatus === 'UPDATED' ? 'green' : 'black' }}
              primary={(
                <>
                  {realtimeStatus === 'CANCELED' && (
                    <ErrorOutlineIcon sx={{ color: 'red', marginRight: '5px', fontSize: '1rem' }} />
                  )}
                  {realtimeStatus === 'UPDATED' && (
                    <SensorsIcon sx={{ marginRight: '5px', fontSize: '1rem', animation: 'blink 2s linear infinite', color: 'green' }} />
                  )}
                  {realtimeStatus !== 'CANCELED' && realtimeStatus !== 'UPDATED' && (
                    <DepartureBoardIcon sx={{ marginRight: '5px', fontSize: '1rem' }} />
                  )}
                  {formatTime(arrivalRealtime, departureRealtime, 'relative', t)}
                </>
              )}
              secondary={(
                <>
                  {formatTime(delay || 0, delay || 0, 'delay', t)}
                </>
              )}
            />
          </ListItem>
        </Box>
      );
    };

function figureOutIfBusHasPassed(stopTime, tripData) {
    const nowSecondsFromMidnight = DateTime.now().toSeconds() - DateTime.now().startOf('day').toSeconds();
    // iterate over all stops, check if there is a stop that has a realtime departure time, if it's only after the current stop, then the bus has passed
    if (stopTime.realtime && stopTime.departure_realtime > nowSecondsFromMidnight) {
        return false;
    } else {
        // if the any of the stops after the current stop has a realtime departure time, then the bus has passed
        const index = tripData.stop_times.findIndex((stop) => stop.stop.gtfs_id === stopTime.stop.gtfs_id);
        const stopsAfterCurrent = tripData.stop_times.slice(index + 1);
        const hasPassed = stopsAfterCurrent.some((stop) => stop.realtime && stop.departure_realtime < nowSecondsFromMidnight);
        if (!hasPassed) {
            // just do a simple time check
            return stopTime.departure_realtime < nowSecondsFromMidnight;
        } else {
            return true;
        }
    }

}

const BusTracker = ({ tripData }) => {
    const { stop_times, trip_headsign } = tripData;
    const arrivalRefs = useRef([]);
    const scrollRef = useRef(null);
    arrivalRefs.current = [];
    
    const scrollToFirstArrival = () => {
      if (scrollRef.current) {
        return;
      }
        const firstArrivalIndex = stop_times.findIndex((stopTime) => figureOutIfBusHasPassed(stopTime, tripData) === false);
        if (firstArrivalIndex !== -1 && firstArrivalIndex !== 0) {
            arrivalRefs.current[firstArrivalIndex > 1 ? firstArrivalIndex - 2 : firstArrivalIndex > 1 ? firstArrivalIndex - 1 : firstArrivalIndex].scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            });
            scrollRef.current = true;
        } else if (firstArrivalIndex === 0) {
            // do nothing
        }
    };

    useEffect(() => {
        scrollToFirstArrival();
    }, [tripData]); // run effect when tripData changes

    return (
        <List sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
            {stop_times.map((stopTime, index) => (
                <BusStop
                    key={stopTime.stop.gtfs_id}
                    gtfsId={stopTime.stop.gtfs_id}
                    stop={stopTime.stop}
                    sequence={stopTime.sequence}
                    realtime={stopTime.realtime}
                    realtimeStatus={stopTime.realtime_status}
                    arrivalRealtime={stopTime.arrival_realtime}
                    departureRealtime={stopTime.departure_realtime}
                    delay={stopTime.arrival_delay}
                    color={tripData.color}
                    isFirst={index === 0}
                    isLast={index === stop_times.length - 1}
                    isPassed={figureOutIfBusHasPassed(stopTime, tripData)}
                    stopRef={el => arrivalRefs.current[index] = el} // Assign the ref
                />
            ))}
        </List>
    );
};

export default BusTracker;
