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

import { useNavigate } from "@tanstack/react-router";
import TripArrivals from 'src/components/TripArrivals';
import AlertDrawer from 'src/components/AlertDrawer';
import BusAlertIcon from '@mui/icons-material/BusAlert';
import { useTranslation } from 'react-i18next';

export const Route = createFileRoute('/plan/$mode/$coordinates')({
  component: () => <Plan />,
})

function Plan() {
  const { map, mapRef } = useContext(MapRenderContext);
  const navigate = useNavigate()
  const { mode, coordinates } = Route.useParams()

  return (
    <BottomSheetPadded>
      <Typography variant="h6">Plan</Typography>
      <Typography variant="body1">Mode: {mode}</Typography>
      <Typography variant="body1">Coordinates: {coordinates}</Typography>
    </BottomSheetPadded>
  )
}

export default Plan;