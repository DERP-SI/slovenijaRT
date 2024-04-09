import { Stack, Typography } from "@mui/material";
import React from "react";
import ScheduleIcon from '@mui/icons-material/Schedule';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTranslation } from 'react-i18next';
import { DateTime } from "luxon";
import { AdapterLuxon } from '@mui/x-date-pickers/AdapterLuxon';
import { DesktopDateTimePicker } from '@mui/x-date-pickers/DesktopDateTimePicker';


function DepartureTime() {
    const { t } = useTranslation();

    const [open, setOpen] = React.useState(false);

    const [type, setType] = React.useState('DEPART');

    const [time, setTime] = React.useState<DateTime>(DateTime.now({ zone: 'Europe/Ljubljana' }));

    function showModal() {
        console.log('showModal');
        setOpen(true);
    }

    if (open) {
        // render MobileDateTimePicker here
        return ( <></> )
    }

    return (
        <Stack direction="row" spacing={1} button onClick={showModal}>
            <ScheduleIcon sx={{ color: 'primary.main' }} />
            <Typography variant="body1" sx={{ color: 'primary.main' }} >{t('Departure time')}</Typography>
            <ExpandMoreIcon sx={{ color: 'primary.main' }} />
        </Stack>
    );
}

export default DepartureTime;