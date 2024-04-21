import { Stack, Typography } from "@mui/material";
import React from "react";
import ScheduleIcon from '@mui/icons-material/Schedule';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTranslation } from 'react-i18next';
import { Plan } from "src/generated/brezavta/requests/models/Plan";
import { Leg } from "src/generated/brezavta/requests/models/Leg";

import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import TrainIcon from '@mui/icons-material/Train';
import DirectionsBikeIcon from '@mui/icons-material/DirectionsBike';

function toMinutes(seconds: number) {
    return Math.ceil(seconds / 60 / 1000);
}

function calculateWidth(planLength: number, legLength: number) {
    return (legLength / planLength) * 100 + '%';
}
function PlanEntry({ leg, planLength, legCount }: { leg: Leg, planLength: number, legCount: number }) {
    const { t } = useTranslation();
    const commonStyles = {
        width: calculateWidth(planLength, leg.end_time - leg.start_time),
        paddingTop: '3px',
        paddingBottom: '3px',
        borderRadius: '5px',
        textWrap: 'no-wrap',
        minWidth: '3.5rem',
    };

    const typographyStyles = {
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    };

    let icon = null as any;
    let text = null as any;
    let backgroundColor = '';
    let textColor = '';
    if (leg.mode === 'WALK' && toMinutes(leg.end_time - leg.start_time) < 5 && legCount > 5) {
        return (
            <></>
        )
    }

    if (leg.mode === "WALK") {
        icon = <DirectionsWalkIcon />;
        text = <Typography variant="body1" sx={typographyStyles} >{toMinutes(leg.end_time - leg.start_time)}</Typography>
        backgroundColor = 'lightgrey';
        textColor = '#333333'
    } else if (leg.mode === "BUS" || leg.mode === "RAIL") {
        icon = leg.mode === "BUS" ? <DirectionsBusIcon /> : <TrainIcon />;
        text = <Typography variant="body1" sx={typographyStyles} >{leg.trip.short_name}</Typography>;
        backgroundColor = leg.trip.color;
        textColor = leg.trip.text_color;
    } else if (leg.mode === "BICYCLE") {
        icon = <DirectionsBikeIcon />;
        text = <Typography variant="body1" sx={typographyStyles} >{toMinutes(leg.end_time - leg.start_time)}</Typography>
        backgroundColor = 'green';
        textColor = 'white';
    } else {
        icon = <Typography variant="body1" sx={typographyStyles} >{t('Unknown mode')}</Typography>;
        text = <Typography variant="body1" sx={typographyStyles} >{toMinutes(leg.end_time - leg.start_time)}</Typography>
        backgroundColor = 'red';
        textColor = 'white';
    }

    return (
        <Stack direction="row" spacing={1} sx={{ backgroundColor, color: textColor, ...commonStyles }}>
            {icon}
            {text}
        </Stack>
    );
}

function PlanDisplay(plan: Plan) {
    const { t } = useTranslation();
    let planLength = plan.plan.legs.map(leg => leg.end_time - leg.start_time).reduce((partialSum, a) => partialSum + a, 0);
    return (
        <Stack direction="row" spacing={0} sx={{width: '100%'}} >
            {plan.plan.legs.map((leg, index) => (
                <PlanEntry key={index} leg={leg} planLength={planLength} legCount={plan.plan.legs.length} />
            ))}
        </Stack>
    );
}

export default PlanDisplay;