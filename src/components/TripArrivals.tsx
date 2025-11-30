import { Box, ListItemButton, Stack, useTheme } from '@mui/material'
import List from '@mui/material/List'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { DateTime } from 'luxon'
import { useEffect, useRef, useState } from 'react'

import DepartureBoardIcon from '@mui/icons-material/DepartureBoard'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import SensorsIcon from '@mui/icons-material/Sensors'

import { Link } from '@tanstack/react-router'

import { useTranslation } from 'react-i18next'

import type { FormatType } from 'src/lib/util'
import { formatTime } from 'src/lib/util'
import ItineraryCircle from './ItineraryCircle'

function formatDelay(seconds_arrival: number) {
    if (seconds_arrival >= 30) {
        return `+${Math.ceil(seconds_arrival / 60)} min`
    }
    else {
        return `-${Math.ceil(Math.abs(seconds_arrival) / 60)} min`
    }
}



const BusStop = ({
    stop, sequence, realtime, realtimeStatus, arrivalRealtime, departureRealtime, isLast, isFirst, color, isPassed, stopRef, gtfsId, delay,
}) => {
    const [timeFormat, setTimeFormat] = useState<FormatType>('relative') // State to manage time format
    const { t } = useTranslation()
    const theme = useTheme()

    const toggleTimeFormat = (event) => {
        event.stopPropagation() // This stops the click event from propagating to parent elements
        setTimeFormat(prevFormat => prevFormat === 'relative' ? 'absolute' : 'relative')
    }

    return (

        <ListItemButton
                ref={stopRef}
                component={Link}
                href={`/stop/${gtfsId}`}
                sx={{
                    'width': '100%',
                    paddingTop: 0,
                    paddingBottom: 0,
                    minHeight: '3rem',
                    '&::after': {
                        content: '""',
                        position: 'absolute',
                        top: "calc(50% + 6px)",  // 50 % + half circle height..ish
                        left: 'calc(16px + 1rem - 4px)',  // MUI ListItem padding + half element width - half line width
                        height: isLast ? '0%' : '100%',
                        width: '8px',
                        bgcolor: !isPassed ? color : 'lightgrey',
                        zIndex: -1,
                    },
                }}
            >
            <Box
            sx={{
                display: 'flex',
                width: "2rem",
                justifyContent: 'center',
                marginRight: ".5rem"
            }}
            >
                <ItineraryCircle color={!isPassed ? color : 'lightgrey'} size={isFirst || isLast ? 18 : 16} style={{ } } />
            </Box>
                <ListItemText
                    primary={<Typography sx={{ fontWeight: 'bold', opacity: isPassed ? 0.3 : 1 }}>{stop.name}</Typography>}
                />
                <ListItemText
                    sx={{ textAlign: 'right', opacity: isPassed ? 0.3 : 1, color: realtimeStatus === 'CANCELED' ? 'red' : realtimeStatus === 'UPDATED' ? theme.palette.success.main : theme.palette.text.primary }}
                    primary={(
                        <Stack direction="row" sx={{
                            justifyContent: "flex-end",
                            alignItems: "center",
                        }}>
                            {realtimeStatus === 'CANCELED' && (
                                <ErrorOutlineIcon sx={{ color: 'red', marginRight: '5px', fontSize: '1rem' }} />
                            )}
                            {realtimeStatus === 'UPDATED' && (
                                <SensorsIcon sx={{ marginRight: '5px', fontSize: '1rem', animation: 'blink 2s linear infinite', color: theme.palette.success.main }} />
                            )}
                            {realtimeStatus !== 'CANCELED' && realtimeStatus !== 'UPDATED' && (
                                <DepartureBoardIcon sx={{ marginRight: '5px', fontSize: '1rem' }} />
                            )}
                            <Stack direction="column" onClick={toggleTimeFormat} style={{ cursor: 'pointer' }}>
                                {
                                    // Show arrival and departure time separately when different
                                   arrivalRealtime == departureRealtime
                                    ? formatTime(arrivalRealtime, departureRealtime, timeFormat, t, undefined, 'arrival', realtimeStatus === 'UPDATED')
                                    : (
                                        <>
                                        <div>
                                            {formatTime(arrivalRealtime, departureRealtime, timeFormat, t, undefined, 'arrival', realtimeStatus === 'UPDATED')}
                                        </div>
                                        <div>
                                            {formatTime(arrivalRealtime, departureRealtime, timeFormat, t, undefined, 'departure', realtimeStatus === 'UPDATED')}
                                        </div>
                                        </>
                                    )
                                }
                            </Stack>
                        </Stack>
                    )}
                    secondary={Math.abs(delay) > 29 ? "(" + formatDelay(delay) + ")" : null}
                />
            </ListItemButton>
    )
}

function figureOutIfBusHasPassed(stopTime, tripData) {
    if (stopTime.passed) return true
    const nowSecondsFromMidnight = DateTime.now().toSeconds() - DateTime.now().startOf('day').toSeconds()
    // iterate over all stops, check if there is a stop that has a realtime departure time, if it's only after the current stop, then the bus has passed
    if (stopTime.realtime && stopTime.departure_realtime > nowSecondsFromMidnight) {
        return false
    }
    else {
        // if the any of the stops after the current stop has a realtime departure time, then the bus has passed
        const index = tripData.stop_times.findIndex(stop => stop.stop.gtfs_id === stopTime.stop.gtfs_id)
        const stopsAfterCurrent = tripData.stop_times.slice(index + 1)
        const hasPassed = stopsAfterCurrent.some(stop => stop.realtime && stop.departure_realtime < nowSecondsFromMidnight)
        if (!hasPassed) {
            // just do a simple time check
            return stopTime.departure_realtime < nowSecondsFromMidnight
        }
        else {
            return true
        }
    }
}

const BusTracker = ({ tripData }) => {
    const { stop_times, trip_headsign } = tripData
    const arrivalRefs = useRef([])
    const scrollRef = useRef(null)
    arrivalRefs.current = []

    const scrollToFirstArrival = () => {
        if (scrollRef.current) {
            return
        }
        const firstArrivalIndex = stop_times.findIndex(stopTime => figureOutIfBusHasPassed(stopTime, tripData) === false)
        if (firstArrivalIndex !== -1 && firstArrivalIndex !== 0) {
            arrivalRefs.current[firstArrivalIndex > 1 ? firstArrivalIndex - 2 : firstArrivalIndex > 1 ? firstArrivalIndex - 1 : firstArrivalIndex].scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            })
            scrollRef.current = true
        }
        else if (firstArrivalIndex === 0) {
            // do nothing
        }
    }

    useEffect(() => {
        scrollToFirstArrival()
    }, [tripData]) // run effect when tripData changes

    return (
        <List sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
            {stop_times.map((stopTime, index) => (
                <BusStop
                    key={stopTime.stop.gtfs_id}
                    gtfsId={stopTime.stop.gtfs_id}
                    stop={stopTime.stop}
                    sequence={stopTime.sequence}
                    realtime={stopTime.realtime}
                    realtimeStatus={stopTime.realtime_status}
                    arrivalRealtime={stopTime.arrival_realtime}
                    departureRealtime={stopTime.departure_realtime}
                    delay={stopTime.arrival_delay}
                    color={tripData.color}
                    isFirst={index === 0}
                    isLast={index === stop_times.length - 1}
                    isPassed={figureOutIfBusHasPassed(stopTime, tripData)}
                    stopRef={el => arrivalRefs.current[index] = el} // Assign the ref
                />
            ))}
        </List>
    )
}

export default BusTracker
