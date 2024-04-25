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
import LocationOnIcon from '@mui/icons-material/LocationOn';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Input from '@mui/material/Input';
import InputLabel from '@mui/material/InputLabel';
import InputAdornment from '@mui/material/InputAdornment';

import { useNavigate, useRouterState } from "@tanstack/react-router";
import TripArrivals from 'src/components/TripArrivals';
import AlertDrawer from 'src/components/AlertDrawer';
import BusAlertIcon from '@mui/icons-material/BusAlert';
import ScheduleIcon from '@mui/icons-material/Schedule';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddLocationAltIcon from '@mui/icons-material/AddLocationAlt';

import HomeIcon from '@mui/icons-material/Home';
import WorkIcon from '@mui/icons-material/Work';
import SchoolIcon from '@mui/icons-material/School';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import StarIcon from '@mui/icons-material/Star';

import { useTranslation } from 'react-i18next';
import DepartureTime from 'src/components/DepartureTime';

interface PlanProps {
  mode: string
  coordinates: string
}

interface ResultProps {
  latitude: number | null
  longitude: number | null
  name: string
}

interface Time {
  datetime: string | null
  type: string | null
}

interface Poi {
  type: string
  name: string
  icon: any
  id: string
  data: any
}

export const Route = createFileRoute('/plan/')({
  component: () => Plan()
})

function Plan() {
  const { t } = useTranslation();
  const { map, mapRef } = useContext(MapRenderContext);
  const navigate = useNavigate();
  const state = useRouterState();
  const { mode, coordinates } = Route.useParams()

  const [origin, setOrigin] = useState<ResultProps>({
    latitude: null,
    longitude: null,
    name: t('Select origin')
  })
  const [destination, setDestination] = useState<ResultProps>({
    latitude: null,
    longitude: null,
    name: t('Select destination')
  })
  const [departureTime, setDepartureTime] = useState<Time>({
    datetime: DateTime.now({ zone: 'Europe/Ljubljana' }).toISO(),
    type: 'DEPART'
  });

  console.debug('passed context:', state?.location?.state)

  const [pois, setPois] = useState<Poi[]>([
    {
      type: 'addPoi',
      name: t('Add home'),
      icon: <AddLocationAltIcon />,
      id: 'addPoi'
  },
  {
      type: 'addPoi',
      name: t('Add work'),
      icon: <AddLocationAltIcon />,
      id: 'addPoi'
  },
  {
      type: 'addPoi',
      name: t('Add other location'),
      icon: <AddLocationAltIcon />,
      id: 'addPoi'
  }
  ])

  const [redirected, setRedirected] = useState(false);


  const getLocation = (type: 'origin' | 'destination') => {
    //console.log('gl', departureTime);
    navigate({
      to: `/plan/select/${type}`,
      state: {
        originData: origin,
        destinationData: destination,
        departureTime: departureTime,
      }
    });
  }

  useEffect(() => {
    if (state?.location.state?.originData) {
      setOrigin(state.location.state.originData);
    } else {
      setOrigin({
        latitude: null,
        longitude: null,
        name: t('Select origin')
      });
    }
    if (state?.location.state?.destinationData) {
      setDestination(state.location.state.destinationData);
    } else {
      setDestination({
        latitude: null,
        longitude: null,
        name: t('Select destination')
      });
    }

    if (state?.location.state?.departureTime) {
      //console.log('state', state.location.state.departureTime);
      setDepartureTime(state.location.state.departureTime);
    } else {
      //console.log('state no dep time');
      setDepartureTime({
        datetime: DateTime.now({ zone: 'Europe/Ljubljana' }).toISO(),
        type: 'DEPART'
      });
    }
  }, [state]);

  useEffect(() => {
    if (origin.latitude && origin.longitude && destination.latitude && destination.longitude && !redirected) {
      setRedirected(true);
      //console.log('redirecting', origin, destination, departureTime);
      navigate({
        to: `/plan/TRANSIT,WALK/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}/${departureTime.datetime}/${departureTime.type}/null` // this is a very bad hack, forgive me
      });
    }
  }
    , [origin, destination, departureTime]);

  // try to load pois from local storage
  useEffect(() => {
    if (localStorage.getItem('pois')) {
      let pois = JSON.parse(localStorage.getItem('pois')!);
      console.log('pois', pois);
      // iterate over the pois and fix the icons
      pois.forEach((poi: Poi) => {
        switch (poi.icon) {
          case 'home':
            poi.icon = <HomeIcon />;
            break;
          case 'work':
            poi.icon = <WorkIcon />;
            break;
          case 'school':
            poi.icon = <SchoolIcon />;
            break;
          case 'fitness':
            poi.icon = <FitnessCenterIcon />;
            break;
          case 'star':
            poi.icon = <StarIcon />;
            break;
          default:
            poi.icon = <AddLocationAltIcon />;
            break;
        }
      });
      pois.push({
        type: 'addPoi',
        name: t('Add POI'),
        icon: <AddLocationAltIcon />,
        id: 'addPoi'
      });
      setPois(pois);
    }
  }, []);

  const handleDepartureTimeChange = (newTime) => {
    if (!newTime.datetime) {
      newTime.datetime = DateTime.now({ zone: 'Europe/Ljubljana' }).toISO();
      //console.log('newTimeF', newTime);
    }
    //console.log('newTime', newTime);
    setDepartureTime(newTime);
  }


  return (
    <BottomSheetPadded>
      <List style={{ padding: 0, width: '100%' }}>
        <ListItem>
          <Typography variant="h6">{t('Where to?')}</Typography>
        </ListItem>
        <ListItem>
          <TextField
            label={
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <LocationOnIcon />
                {origin.name}
              </div>
            }
            onClick={() => getLocation('origin')}
            variant="outlined"
            fullWidth
          />
        </ListItem>
        <ListItem>
          <TextField
            label={
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <LocationOnIcon />
                {destination.name}
              </div>
            }
            onClick={() => getLocation('destination')}
            variant="outlined"
            fullWidth
          />
        </ListItem>
        <ListItem>
          <DepartureTime value={departureTime}
            onChange={handleDepartureTimeChange} />
        </ListItem>
        <ListItem>
          <Divider sx={{ width: '100%' }} />
        </ListItem>
        <ListItem>
          <Typography variant="h6">{t('Points of interest')}</Typography>
        </ListItem>
        <ListItem sx={{ width: '100%', overflowX: 'auto' }}>
          <Stack direction="row" spacing={1}>
            {pois.map((poi, index) => (
              <Chip key={index} label={poi.name} icon={poi.icon} onClick={() => {
                if (poi.type === 'addPoi') {
                  navigate({
                    to: '/plan/poi'
                  });
                } else if (poi.type === 'poi') {
                  // get current location of user
                  navigator.geolocation.getCurrentPosition((position) => {
                    let coords = position.coords;
                    console.log('coords', coords, 'poi', poi);
                    navigate({
                      to: `/plan/TRANSIT,WALK/${coords.longitude},${coords.latitude};${poi.data.lon},${poi.data.lat}/${departureTime.datetime}/${departureTime.type}/null`
                    });
                  });            
                } else {
                  console.log(poi)
                }
              }} />
            ))}
          </Stack>
        </ListItem>
      </List>
    </BottomSheetPadded>
  )
}
