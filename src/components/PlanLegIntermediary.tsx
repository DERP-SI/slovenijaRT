import React from 'react';
import { ListItem, ListItemText, Typography, Stack } from '@mui/material';
import FiberManualRecordOutlinedIcon from '@mui/icons-material/FiberManualRecordOutlined';
import { DateTime } from 'luxon';
import { useTranslation } from 'react-i18next';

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
    return length < 1000 ? parseInt(length) + 'm' : (length / 1000).toFixed(2) + 'km';
}

function PlanLegIntermediary({ type, leg, color, isFirst, isLast }) {
    const time = DateTime.fromMillis(leg.start_time).setZone('Europe/Ljubljana').toFormat('HH:mm');
    const { t } = useTranslation();

    let lineTexts = [];

    if (leg.mode === 'WALK') {
        lineTexts.push(t('Walk ') + calculateLegLength(leg) + ' (' + endStartDiffToMinutes(leg.end_time, leg.start_time) + 'min)');
    } else if (leg.mode === 'BUS') {
        lineTexts.push(t('Bus ') + leg.trip.short_name + ' ' + leg.trip.headsign + ' (' + endStartDiffToMinutes(leg.end_time, leg.start_time) + 'min)');
    } else if (leg.mode === 'RAIL') {
        lineTexts.push(t('Train ') + leg.trip.short_name + ' ' + leg.trip.headsign + ' (' + endStartDiffToMinutes(leg.end_time, leg.start_time) + 'min)');
    } else if (leg.mode === 'BICYCLE') {
        lineTexts.push(t('Bicycle ') + calculateLegLength(leg) + 'm (' + endStartDiffToMinutes(leg.end_time, leg.start_time) + 'min)');
    }

    console.log(lineTexts);

    if (isLast) {
        const endTime = DateTime.fromMillis(leg.end_time).setZone('Europe/Ljubljana').toFormat('HH:mm');
        return (
            <div>
                <ListItem alignItems="flex-start">
                    <Stack direction="row" spacing={1} alignItems="center">
                        <ListItemText>
                            <Typography variant="body1" sx={{ width: '5rem' }} >{time}</Typography>
                        </ListItemText>

                        <Stack sx={{ position: 'relative', color: color, alignItems: 'top', mr: 2 }}>
                            <FiberManualRecordOutlinedIcon sx={{ fontSize: '2rem', zIndex: 1 }} />

                            <Stack
                                sx={{
                                    position: 'absolute',
                                    top: '50%',
                                    left: '50%',
                                    transform: 'translate(-50%, 100%) scaleY(2)',
                                    mt: '-0.5rem', // Adjust based on icon size
                                    width: '4px',
                                    bgcolor: color,
                                    zIndex: 0,
                                    height: 'calc(100%)', // 100% height of container + adjustment
                                }}
                            />
                        </Stack>
                        <ListItemText>
                            <Typography variant="body1">{leg.from_point.name}</Typography>
                            <Stack spacing={0.5}>
                                {lineTexts.map((text, index) => (
                                    <Typography key={index} variant="body2">{text}</Typography>
                                ))}
                            </Stack>
                        </ListItemText>
                    </Stack>
                </ListItem>
                <ListItem alignItems="flex-start">
                    <Stack direction="row" spacing={1} alignItems="center">
                        <ListItemText>
                            <Typography variant="body1" sx={{ width: '5rem' }} >{endTime}</Typography>
                        </ListItemText>
                        <Stack sx={{ position: 'relative', color: color, alignItems: 'top', mr: 2 }}>
                            <FiberManualRecordOutlinedIcon sx={{ fontSize: '2rem', zIndex: 1 }} />
                            {!isLast && (
                                <Stack
                                    sx={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '50%',
                                        transform: 'translate(-50%, 100%) scaleY(2)',
                                        mt: '-0.5rem', // Adjust based on icon size
                                        width: '4px',
                                        bgcolor: color,
                                        zIndex: 0,
                                        height: 'calc(100%)', // 100% height of container + adjustment
                                    }}
                                />
                            )}
                        </Stack>
                        <ListItemText>
                            <Typography variant="body1">{leg.to_point.name}</Typography>
                        </ListItemText>
                    </Stack>
                </ListItem>
            </div>
        )
    }

    return (
        <ListItem alignItems="flex-start">
            <Stack direction="row" spacing={1} alignItems="center">
                <ListItemText>
                    <Typography variant="body1" sx={{ width: '5rem' }} >{time}</Typography>
                </ListItemText>

                <Stack sx={{ position: 'relative', color: color, alignItems: 'top', mr: 2 }}>
                    <FiberManualRecordOutlinedIcon sx={{ fontSize: '2rem', zIndex: 1 }} />
                    {!isLast && (
                        <Stack
                            sx={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, 100%) scaleY(2)',
                                mt: '-0.5rem', // Adjust based on icon size
                                width: '4px',
                                bgcolor: color,
                                zIndex: 0,
                                height: 'calc(100%)', // 100% height of container + adjustment
                            }}
                        />
                    )}
                </Stack>
                <ListItemText>
                    <Typography variant="body1">{leg.from_point.name}</Typography>
                    <Stack spacing={0.5}>
                        {lineTexts.map((text, index) => (
                            <Typography key={index} variant="body2">{text}</Typography>
                        ))}
                    </Stack>
                </ListItemText>
            </Stack>
        </ListItem>
    );
}

export default PlanLegIntermediary;
