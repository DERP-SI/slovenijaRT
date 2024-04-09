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
import { Box, Stack } from '@mui/material';

import SensorsIcon from '@mui/icons-material/Sensors';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import DepartureBoardIcon from '@mui/icons-material/DepartureBoard';
import BusAlertIcon from '@mui/icons-material/BusAlert';

import { useNavigate } from "@tanstack/react-router";

import { useTranslation } from 'react-i18next';


function PlanLegPoint({
    time,
    icon,
    color,
    name
}) {
    let convertedTime = DateTime.fromMillis(time).setZone('Europe/Ljubljana').toFormat('HH:mm');
    return (
        <ListItem>
            <Stack direction="row" spacing={1} alignItems="center">
                <ListItemText>
                    <Typography variant="body1" sx={{ width: '5rem' }} >{convertedTime}</Typography>
                </ListItemText>
                <ListItemIcon sx={{ color: color }}>
                    {icon}
                </ListItemIcon>
                <ListItemText>
                    <Typography variant="body1">{name}</Typography>
                </ListItemText>
            </Stack>
        </ListItem>
    )
}

export default PlanLegPoint;