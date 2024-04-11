import { Accordion, AccordionSummary, AccordionDetails, Button, Input, Stack, Typography } from "@mui/material";
import React from "react";
import ScheduleIcon from '@mui/icons-material/Schedule';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTranslation } from 'react-i18next';
import { DateTime } from "luxon";

function DepartureTime() {
    const { t } = useTranslation();

    const [open, setOpen] = React.useState(false);

    const [type, setType] = React.useState('DEPART');

    const [time, setTime] = React.useState<string>(DateTime.now({ zone: 'Europe/Ljubljana' }).toISO());

    function showModal() {
        console.log('showModal');
        setOpen(true);
    }

    function setToNow() {
        setTime(DateTime.now({ zone: 'Europe/Ljubljana' }).toISO());
        setOpen(false);
    }

    function setTimeType(type: string) {
        if (type === 'DEPART') {
            setType('DEPART');
        } else {
            setType('ARRIVE');
        }
    }

    function generateString() {
        let baseString = '';
        if (type === 'DEPART') {
            baseString = t('Depart')
        } else {
            baseString = t('Arrive')
        }
        let localDate = DateTime.fromISO(time).setZone('Europe/Ljubljana')
        // if today or tomorrow
        if (localDate.toFormat('yyyy-MM-dd') === DateTime.now({ zone: 'Europe/Ljubljana' }).toFormat('yyyy-MM-dd')) {
            baseString = baseString + ' ' + t('today');
        } else if (localDate.toFormat('yyyy-MM-dd') === DateTime.now({ zone: 'Europe/Ljubljana' }).plus({ days: 1 }).toFormat('yyyy-MM-dd')) {
            baseString = baseString + ' ' + t('tomorrow');
        } else {
            baseString = baseString + ' ' + localDate.toFormat('dd.MM.')
        }
        return baseString + ' ' + t('at') + ' ' + localDate.toFormat('HH:mm');
    }

    return (
        <Accordion sx={{ width: '100%', boxShadow: 'none', margin: 0, padding: 0 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'primary.main' }} />} sx={{ margin: 0, padding: '0 .5rem 0 .5rem' }}>
                <Stack direction="row" spacing={1} button onClick={showModal}>
                    <ScheduleIcon sx={{ color: 'primary.main' }} />
                    <Typography variant="body1" sx={{ color: 'primary.main' }} >{generateString()}</Typography>
                </Stack>
            </AccordionSummary>
            <AccordionDetails>
                <Stack direction="column" spacing={1}>
                    <Stack direction="row" spacing={1} wrap justifyContent="center">
                        <Button variant={type === 'DEPART' ? 'contained' : 'outlined'} sx={{ boxShadow: 'none', width: '10rem' }} onClick={() => setTimeType('DEPART')}>{t('Departure')}</Button>
                        <Button variant={type === 'ARRIVE' ? 'contained' : 'outlined'} sx={{ boxShadow: 'none', width: '10rem' }} onClick={() => setTimeType('ARRIVE')}>{t('Arrival')}</Button>
                    </Stack>
                    <Stack direction="row" spacing={1} wrap justifyContent="center">
                        <Input
                            type="datetime-local"
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            locale="sl-SI"
                            language="sl" />
                        <Button onClick={setToNow}>{t('Now')}</Button>
                    </Stack>
                </Stack>
            </AccordionDetails>
        </Accordion>
    );
}

export default DepartureTime;