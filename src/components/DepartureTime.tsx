import { Accordion, AccordionSummary, AccordionDetails, Button, Input, Stack, Typography } from "@mui/material";
import React, { useEffect } from "react";
import ScheduleIcon from '@mui/icons-material/Schedule';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTranslation } from 'react-i18next';
import { DateTime } from "luxon";

function DepartureTime({value, onChange}) {
    const { t } = useTranslation();

    const [open, setOpen] = React.useState(false);

    const [type, setType] = React.useState(value.type);
    const [time, setTime] = React.useState<string>(value.datetime);
    const [init, setInit] = React.useState(false);

    //console.log('Initiating DepartureTime', value);

    function showModal() {
        //console.log('showModal');
        setOpen(true);
        setInit(true);
    }

    function setToNow() {
        //console.log('setToNow');
        setTime(DateTime.now({ zone: 'Europe/Ljubljana' }).toISO());
        setInit(true);
        setOpen(false);
    }

    function setTimeType(type_loc: string) {
        //console.log('setTimeType', type_loc);
        if (type_loc === type) return;
        if (type_loc === 'DEPART') {
            setType('DEPART');
        } else {
            setType('ARRIVE');
        }
        
        setInit(true);
    }

    function setTimeFromInput(time_loc: string) {
        //console.log('setTimeFromInput', time_loc);
        setTime(time_loc);
        setInit(true);
    }

    useEffect(() => {
        if (!init) return;
        //console.log('onChange', type, time);
        // if it was 
        onChange({type: type, datetime: time});
        timeString = generateString();
    }, [type, time, init]);

    function generateString() {
        let baseString = '';
        //console.log('generateString', type, time)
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

    let timeString = generateString();

    return (
        <Accordion sx={{ width: '100%', boxShadow: 'none', margin: 0, padding: 0 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'primary.main' }} />} sx={{ margin: 0, padding: '0 .5rem 0 .5rem' }} expanded={open.toString()}>
                <Stack direction="row" spacing={1} button onClick={showModal}>
                    <ScheduleIcon sx={{ color: 'primary.main' }} />
                    <Typography variant="body1" sx={{ color: 'primary.main' }} >{timeString}</Typography>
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
                            value={time.split('.')[0]}
                            onChange={(e) => setTimeFromInput(e.target.value)}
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