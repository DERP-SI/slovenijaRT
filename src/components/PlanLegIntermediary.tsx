import React, { useEffect, useState, useRef } from 'react';
import { ListItem, ListItemText, Typography, Stack, Chip, Link } from '@mui/material';
import FiberManualRecordOutlinedIcon from '@mui/icons-material/FiberManualRecordOutlined';
import { DateTime } from 'luxon';

import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';

import { useTranslation } from 'react-i18next';
import { useNavigate } from "@tanstack/react-router";

import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import TrainIcon from '@mui/icons-material/Train';
import DirectionsBikeIcon from '@mui/icons-material/DirectionsBike';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CircleIcon from '@mui/icons-material/Circle';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

import SensorsIcon from '@mui/icons-material/Sensors';

function endStartDiffToMinutes(end, start) {
    return Math.ceil((end - start) / 60000);
}

function calculateLegLength(leg) {
    // flatten the distances in the steps
    const steps = leg.steps;
    let length = 0;
    steps.forEach(step => {
        length += step.distance;
    });
    return length < 1000 ? parseInt(length) + ' m' : (length / 1000).toFixed(1) + ' km';
}

function PlanEntry({ leg, visible }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const commonStyles = {
        paddingTop: '3px',
        paddingBottom: '3px',
        paddingRight: '3px',
        borderRadius: '5px',
        textWrap: 'no-wrap',
        height: '1.5rem'
    };

    const typographyStyles = {
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    };

    let icon = null as any;
    let text = null as any;
    let additionalText = null as any;
    let link = null as any;
    let stopData = null as any;
    let backgroundColor = '';
    let textColor = '';

    const accordionRef = useRef(null);

    if (leg.mode === "WALK") {
        icon = <DirectionsWalkIcon />;
        text = <Typography variant="body1" sx={typographyStyles} >{t('Walk for')} {calculateLegLength(leg).replace('.', ',')} {`(${endStartDiffToMinutes(leg.end_time, leg.start_time)} min)`}</Typography>
    } else if (leg.mode === "BUS" || leg.mode === "RAIL") {
        icon = leg.mode === "BUS" ? <DirectionsBusIcon /> : <TrainIcon />;
        text = <Typography variant="body1" sx={typographyStyles} >{leg.trip.short_name}</Typography>;
        additionalText = (
            <>
                    <Typography variant="body1" sx={{ textWrap: 'wrap' }} >{leg.trip.headsign}</Typography>
                    <Typography variant="body1" sx={{ textWrap: 'wrap' }} >{leg.trip.route_long_name} {leg.realtime ? <SensorsIcon style={{ color: 'green', animation: 'blink 2s linear infinite' }} /> : <></>}</Typography>
            </>
        )
        link = (
            <>
                <NavigateNextIcon sx={{color: 'primary.main', marginLeft: 'auto', cursor: 'pointer', marginRight: '1rem' }}
                    onClick={() => {
                        navigate({
                            to: `/trip/${leg.trip.gtfs_id}`,
                        });
                    }}/>
            </>
        )
        let intermediate_stops = ""
        if (leg.intermediate_stops.length == 0) {
            intermediate_stops = `${t('No intermediate stops')}`
        } else if (leg.intermediate_stops.length == 1) {
            intermediate_stops = `${leg.intermediate_stops.length} ${t('stop')}`
        } else if (leg.intermediate_stops.length == 2) {
            intermediate_stops = `${leg.intermediate_stops.length} ${t('stops2')}`
        } else if (leg.intermediate_stops.length >= 3 && leg.intermediate_stops.length <= 4) {
            intermediate_stops = `${leg.intermediate_stops.length} ${t('stops3-4')}`
        } else {
            intermediate_stops = `${leg.intermediate_stops.length} ${t('stops5-inf')}`
        }
        stopData = (
            <Accordion sx={{ width: '100%', marginTop: '1rem', boxShadow: 'none'  }} ref={accordionRef}>
            <AccordionSummary sx={{ width: '100%' }} expandIcon={leg.intermediate_stops.length > 0 ? <ExpandMoreIcon sx={{color: 'primary.main'}} /> : null}>
                <Typography variant="body1" sx={{ textWrap: 'wrap', color: 'primary.main' }} >{`${intermediate_stops} (${endStartDiffToMinutes(leg.end_time, leg.start_time)} min)`}</Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ width: '100%' }}>
                <ul style={{ listStyleType: 'none', padding: 0 }}>
                {leg.intermediate_stops.map((stop, index) => (
                    <li key={index} style={{paddingBottom: '.5rem'}}>
                        <Stack direction="row" spacing={4} alignItems="center">
                        <div style={{ marginLeft: '-2rem', display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ marginLeft: '-3.55rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Typography variant='caption' sx={{ textWrap: 'wrap', textAlign: 'left', verticalAlign: 'super' }} >
                                    {`${DateTime.fromMillis(stop.departure_time).setZone('Europe/Ljubljana').toFormat('HH:mm')}`} 
                                </Typography>
                            </div>
                            <CircleIcon sx={{fontSize: 'small', backgroundColor: leg.trip.color, color: leg.trip.text_color, padding: '.125rem', borderRadius: '1.5rem'}} />
                        </div>
                        <Link onClick={() => {
                                navigate({
                                    to: `/stop/${stop.gtfs_id}`,
                                });
                            }} sx={{ textDecoration: 'none', color: 'inherit', width: '100%', cursor: 'pointer' }}>
                        <div style={{ width: 'calc(100% - 2rem)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Typography variant="body1" sx={{ textWrap: 'wrap', textAlign: 'left', verticalAlign: 'super' }} >
                                {`${stop.name}`} 
                            </Typography>
                            <NavigateNextIcon sx={{ fontSize: 'small', color: 'primary.main', verticalAlign: 'middle' }} />
                        </div>
                        </Link>
                        </Stack>
                    </li>
                ))}
                </ul>

            </AccordionDetails>
            </Accordion>
        )
        backgroundColor = leg.trip.color;
        textColor = leg.trip.text_color;
    } else if (leg.mode === "BICYCLE") {
        icon = <DirectionsBikeIcon />;
        text = <Typography variant="body1" sx={typographyStyles} >{t('Cycle for')} {calculateLegLength(leg).replace('.', ',')} {`(${endStartDiffToMinutes(leg.end_time, leg.start_time)} min)`}</Typography>
    } else {
        icon = <Typography variant="body1" sx={typographyStyles} >{t('Unknown mode')}</Typography>;
        text = <Typography variant="body1" sx={typographyStyles} >{endStartDiffToMinutes(leg.end_time, leg.start_time)}</Typography>
        backgroundColor = 'red';
        textColor = 'white';
    }

    return (
        <div style={{ width: '100%', visibility: visible ? 'visible' : 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <Stack direction="row" spacing={1} sx={{ textAlign: 'left', display: 'flex', alignItems: 'center', width: '100%' }}>
                <Stack direction="row" spacing={1} sx={{ backgroundColor, color: textColor, ...commonStyles }}>
                    {icon}
                    {text}
                </Stack>
                {additionalText}
            </Stack>
            {link}
            </div>
            <Stack direction="row" spacing={1} sx={{ textAlign: 'left', display: 'flex', alignItems: 'center', width: '100%', marginTop: '1rem' }}>
                {stopData}
            </Stack>
        </div>
    );
}

function getColorForMode(leg) {
    switch (leg.mode) {
        case "WALK":
            return 'darkgrey';
        case "BUS":
            return leg.trip.color;
        case "RAIL":
            return leg.trip.color;
        case "BICYCLE":
            return 'green';
        default:
            return 'red';
    }
}

function PlanLegIntermediary({ type, leg, previousLeg, color, isFirst, isLast }) {
    const time = DateTime.fromMillis(leg.start_time).setZone('Europe/Ljubljana').toFormat('HH:mm');
    const { t } = useTranslation();

    const [lineHeight, setLineHeight] = useState('auto');

    const itemRef = useRef(null);

    useEffect(() => {
        const resizeObserver = new ResizeObserver(entries => {
            for (let entry of entries) {
                setLineHeight(`${entry.target.clientHeight}px`);
            }
        });

        if (itemRef.current) {
            resizeObserver.observe(itemRef.current);
        }

        return () => {
            if (itemRef.current) {
                resizeObserver.unobserve(itemRef.current);
            }
        };
    }, [itemRef]);

    return (
        <>
        <ListItem alignItems="flex-start" ref={itemRef} id={`${leg.start_time}-${leg.end_time}`}>
            <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ width: '100%' }}>
                <ListItemText>
                    <Typography variant="body1" sx={{ width: '3rem', maxWidth: '3rem' }} >{time}</Typography>
                </ListItemText>

                <Stack sx={{ position: 'relative', color: getColorForMode(leg), alignItems: 'top', mr: 2 }}>
                    <FiberManualRecordOutlinedIcon sx={{ fontSize: '2rem', zIndex: 1, color: (previousLeg && previousLeg.mode != leg.mode && leg.mode == 'WALK') ? getColorForMode(previousLeg) : getColorForMode(leg) }} />
                    <Stack
                        sx={{
                            position: 'absolute',
                            top: '0%',
                            left: '50%',
                            transform: 'translate(-50%, 2rem)',
                            mt: '-.5rem', // Adjust based on icon size
                            width: '8px',
                            bgcolor: getColorForMode(leg),
                            zIndex: 0,
                            height: `calc(${lineHeight} - 1rem)`
                        }}
                    />
                </Stack>
                <ListItemText sx={{ width: 'calc(100% - 6rem)', borderBottom: '1px solid lightgrey' }} >
                    <Typography variant="body1" sx={{ width: '100%' }}>{leg.from_point.name == 'Origin' ? t('Origin') : leg.from_point.name}</Typography>
                    <PlanEntry leg={leg} visible={true} />
                </ListItemText>
            </Stack>
        </ListItem>
        {
            isLast && (
                <ListItem alignItems="flex-start" ref={itemRef} id={`${leg.start_time}-${leg.end_time}`}>
                <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ width: '100%' }}>
                    <ListItemText>
                        <Typography variant="body1" sx={{ width: '3rem', maxWidth: '3rem' }} >{DateTime.fromMillis(leg.end_time).setZone('Europe/Ljubljana').toFormat('HH:mm')}</Typography>
                    </ListItemText>
    
                    <Stack sx={{ position: 'relative', color: getColorForMode(leg), alignItems: 'top'}}>
                        <FiberManualRecordOutlinedIcon sx={{ fontSize: '2rem', zIndex: 1 }} />
                    </Stack>
                    <ListItemText sx={{ width: 'calc(100% - 6rem)' }} >
                        <Typography variant="body1" sx={{ width: '100%' }}>{leg.to_point.name == 'Destination' ? t('Destination') : leg.to_point.name}</Typography>
                        <PlanEntry leg={leg} visible={false} />
                    </ListItemText>
                </Stack>
            </ListItem>
            )
        }
        </>
    );
}

export default PlanLegIntermediary;
