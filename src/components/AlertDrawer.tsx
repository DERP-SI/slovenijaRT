import React, { useEffect, useState } from 'react'; // 'React' is the default import
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Typography from '@mui/material/Typography';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import Fade from '@mui/material/Fade';

import BusAlertIcon from '@mui/icons-material/BusAlert';


import { useNavigate } from '@tanstack/react-router';

import { Alert } from 'src/generated/brezavta/requests'

import { Chip, Stack } from "@mui/material";

function extractAlerts({ tripData }) {
    // iterate over stopTimes, check if there are any alerts, if we don't have that ID and language in the list, add it
    // return the list of alerts
    // TODO: language filtering
    let alerts: Alert[] = [];
    tripData.stop_times.forEach(stopTime => {
        if (!stopTime.alerts || stopTime.alerts.length == 0) return;
        stopTime.alerts.forEach(alert => {
            if (alerts.find(a => a.id === alert.id && a.language === alert.language) === undefined) {
                alerts.push(alert);
            }
        });
    });
    return alerts;
}

const Alert = ({ alert }) => {
    const navigate = useNavigate();
    return (
        <div>
            <Typography variant="h6">
                {alert.header}
            </Typography>
            <Typography>
                {alert.description}
            </Typography>
        </div>
    );
}

const AlertDrawer = (tripData) => {
    const alerts = extractAlerts(tripData);

    const [activeAlert, setActiveAlert] = React.useState<string>('')
    const [index, setIndex] = React.useState<number>(0)

    useEffect(() => {
        const interval = setInterval(() => {
            setIndex((index + 1) % alerts.length)
        }, 3000)
        return () => clearInterval(interval)
    }, [index])

    useEffect(() => {
        if (alerts.length > 0) {
            // smooth transition



            setActiveAlert(alerts[index].header)
        }
    }, [alerts])

    if (alerts.length > 0) {
        return (
            <div style={{ width: '100%' }}>
                <Accordion sx={{ width: '100%' }}>
                    <AccordionSummary expandIcon={<ArrowDropDownIcon />}>
                    <Stack direction="row" spacing={1}>
                    <BusAlertIcon sx={{ color: 'orange' }} />
                        <Typography>
                            {activeAlert}
                        </Typography>
                        </Stack>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Typography>
                            {alerts.map(alert => <Alert alert={alert} />)}
                        </Typography>
                    </AccordionDetails>
                </Accordion>
            </div>
        );
    } else {
        return <></>;
    }

}

export default AlertDrawer;