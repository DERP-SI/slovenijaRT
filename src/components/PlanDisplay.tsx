import { Stack, Typography } from "@mui/material";
import { useTranslation } from 'react-i18next';
import { Plan } from "src/generated/brezavta/requests/models/Plan";
import { Leg } from "src/generated/brezavta/requests/models/Leg";

import { getIconForMode } from "src/lib/modes";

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

    let text = null as any;
    let backgroundColor = '';
    let textColor = '';
    if (leg.mode === 'WALK' && toMinutes(leg.end_time - leg.start_time) < 5 && legCount > 5) {
        return (
            <></>
        )
    }

    const icon = getIconForMode(leg);

    if (leg.mode === "WALK") {
        text = <Typography variant="body1" sx={typographyStyles} >{toMinutes(leg.end_time - leg.start_time)}</Typography>
        backgroundColor = 'lightgrey';
        textColor = '#333333'
    } else if (leg.mode === "BUS" || leg.mode === "RAIL") {
        const trip = leg.trip!;
        text = <Typography variant="body1" sx={typographyStyles} >{trip.short_name}</Typography>;
        backgroundColor = trip.color;
        textColor = trip.text_color;
    } else if (leg.mode === "BICYCLE") {
        text = <Typography variant="body1" sx={typographyStyles} >{toMinutes(leg.end_time - leg.start_time)}</Typography>
        backgroundColor = 'green';
        textColor = 'white';
    } else {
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