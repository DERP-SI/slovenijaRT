import { createFileRoute } from "@tanstack/react-router";
import React, { useEffect, useState, useContext } from "react";
import { DateTime } from "luxon";
import BottomSheetPadded from "src/components/BottomSheetPadded";
import { CircularProgress, Box, Typography, Divider, ToggleButton, ToggleButtonGroup, List, ListItem, Chip, Stack, OutlinedInput } from "@mui/material";
import { useNavigate } from "@tanstack/react-router";
import { useTranslation } from 'react-i18next';
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useStopsServiceGetStopStopsStopIdGet, useStopsServiceListScheduleStopsStopIdScheduleDateGet } from "src/generated/brezavta/queries";
import ArrivalsList from 'src/components/ArrivalsList'; // Import the new component
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

export const Route = createFileRoute("/stop/$stopId")({
  component: Stop,
});

function Stop() {
  const navigate = useNavigate();
  const { stopId } = Route.useParams();
  const { t } = useTranslation();
  const { map, mapRef } = useContext(MapRenderContext);

  const [arrivals, setArrivals] = useState(undefined);
  const [tab, setTab] = useState('arrivals');
  const [loading, setLoading] = useState(true);
  const [centered, setCentered] = useState(false);
  const [schedule, setSchedule] = useState([]);
  const [scheduleDate, setScheduleDate] = useState(DateTime.now().setZone('Europe/Ljubljana').toFormat('yyyyMMdd'));

  const date = DateTime.now().setZone('Europe/Ljubljana').toFormat('yyyyMMdd');

  const { data, refetch } = useStopsServiceGetStopStopsStopIdGet({ stopId: stopId, date: date, current: true });

  const { data: scheduleData, refetch: refetchSchedule } = useStopsServiceListScheduleStopsStopIdScheduleDateGet({ stopId: stopId, date: scheduleDate });

  useEffect(() => {
    if (data) {
      setArrivals(data);
      setLoading(false);
    }
  }, [data]);

  useEffect(() => {
    if (scheduleData) {
      setSchedule(scheduleData);
    }
  }, [scheduleData]);

  // Center map on stop location
  useEffect(() => {
    if (map && mapRef && arrivals && !centered) {
      map.current.flyTo({
        center: [arrivals.lon, arrivals.lat],
        zoom: 15,
      });
      setCentered(true);
    }
  }, [map, mapRef, arrivals, centered]);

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
    } else {
      var dt = DateTime.now().setZone('Europe/Ljubljana').set({ hour: 0, minute: 0, second: 0 }).plus({ seconds: seconds_arrival }).toFormat('HH:mm');
    }
    return dt;
  }

  function getNextTime(arrival, arrivals, index, format, t) {
    // find next arrival which has the same route id and headsign
    for (let i = index + 1; i < arrivals.length; i++) {
      if (arrival.route_id === arrivals[i].route_id && arrival.trip_headsign === arrivals[i].trip_headsign) {
        return t('Next') + ' ' + formatTime(arrivals[i].arrival_realtime, arrivals[i].departure_realtime, format, t);
      }
    }
    return t('Last trip')
  }

  function isPassed(seconds) {
    let now = DateTime.now({ zone: 'Europe/Ljubljana' });
    now = parseInt(now.toFormat('HH')) * 60 * 60 + parseInt(now.toFormat('mm')) * 60 + parseInt(now.toFormat('ss'));
    let time = seconds - now;

    if (time < 0 && date === scheduleDate) {
      return true;
    }
    return false;
  }



  if (loading) {
    return (
      <BottomSheetPadded>
        <Box sx={{ display: 'flex', height: window.innerHeight / 2, justifyContent: 'center', alignItems: 'center' }}>
          <CircularProgress />
        </Box>
      </BottomSheetPadded>
    );
  }

  return (
    <BottomSheetPadded>
      <List>
        <ListItem>
          <Typography variant="h6">{arrivals.name}</Typography>
          <Divider />
        </ListItem>
        <ListItem>
          <ToggleButtonGroup
            value={tab}
            exclusive
            fullWidth
            size="small"
            onChange={(event) => setTab(event.target.value)}
            sx={{ justifyContent: 'center', color: 'primary.main' }}
          >
            <ToggleButton value="arrivals">{t('Arrivals')}</ToggleButton>
            <ToggleButton value="timetable">{t('Timetable')}</ToggleButton>
          </ToggleButtonGroup>

        </ListItem>
      </List>
      <div style={{ display: tab === 'arrivals' ? 'block' : 'none' }}>
      <ArrivalsList
        arrivals={arrivals.arrivals}
        formatTime={formatTime}
        getNextTime={getNextTime}
        t={t}
      />
      </div>
      <div style={{ display: tab === 'timetable' ? 'block' : 'none' }}>
        <List>
          <ListItem>
          <OutlinedInput
                type="date"
                fullWidth
                size="small"
                value={scheduleDate.substring(0, 4) + '-' + scheduleDate.substring(4, 6) + '-' + scheduleDate.substring(6, 8)}
                onChange={(e) => {
                  setScheduleDate(e.target.value.replace(/-/g, ''));
                  refetchSchedule();
                }}
              />
          </ListItem>
          {
            schedule.schedule.map((item, index) => {
              return (
                <>
                <ListItem key={index + 'l'}>
                  <Stack direction="row" spacing={1} sx={{ width: '100%', verticalAlign: 'center' }}>
                  <Chip
                    label={<Typography component="span" variant="h6">{item.route_short_name}</Typography>}
                    style={{
                      color: item.route_color_text,
                      backgroundColor: item.route_color_background,
                    }}
                  />
                  <Typography component="span" variant="body2">{item.trip_headsign.toUpperCase()}</Typography>
                  </Stack>
                </ListItem>
                { /* flex so it forms a box */}
                <ListItem key={index + 's'} sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {
                      item.times.map((stop_time, index) => {
                        return (
                          <Chip key={index} 
                            variant="outlined" 
                            label={<span style={{animation: stop_time.realtime && !isPassed(stop_time.departure_time) ? 'blink 2s linear infinite' : 'none'}}>{formatTime(stop_time.departure_time, stop_time.departure_time, 'absolute', t)}</span>} 
                            sx={{ opacity: isPassed(stop_time.departure_time) ? 0.5 : 1, color: stop_time.realtime && !isPassed(stop_time.departure_time) ? 'green' : 'black', margin: '.125rem' }}
                            onClick={() => {
                              navigate({
                                to: `/trip/${stop_time.trip_id}`,
                              });
                            }}
                          />
                        )
                      })
                    
                    }
                </ListItem>
                </>
              )
            })
          }
        </List>
      </div>
    </BottomSheetPadded>
  );
}

export default Stop;
