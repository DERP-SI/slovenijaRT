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

import { useNavigate } from "@tanstack/react-router";
import TripArrivals from 'src/components/TripArrivals';
import AlertDrawer from 'src/components/AlertDrawer';
import BusAlertIcon from '@mui/icons-material/BusAlert';
import ScheduleIcon from '@mui/icons-material/Schedule';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { useTranslation } from 'react-i18next';
import DepartureTime from 'src/components/DepartureTime';

interface PlanProps {
  mode: string
  coordinates: string
}

export const Route = createFileRoute('/plan/')({
  component: () => Plan()
})

function Plan() {
  const { t } = useTranslation();
  const { map, mapRef } = useContext(MapRenderContext);
  const navigate = useNavigate()
  const { mode, coordinates } = Route.useParams()

  const [origin, setOrigin] = useState<string | null>(null)
  const [destination, setDestination] = useState<string | null>(null)
  const [departureTime, setDepartureTime] = useState<DateTime | null>(null)


  const getLocation = (type: 'origin' | 'destination') => {
    navigate({
      to: `/plan/select/${type}`,
    });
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
                {t('Select origin')}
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
                {t('Select destination')}
              </div>
            }
            onClick={() => getLocation('destination')}
            variant="outlined"
            fullWidth
          />
        </ListItem>
        <ListItem>
          <DepartureTime />
        </ListItem>
        <ListItem>
        </ListItem>
      </List>
    </BottomSheetPadded>
  )
}
