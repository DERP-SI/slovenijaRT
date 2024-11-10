import DirectionsBikeIcon from '@mui/icons-material/DirectionsBike';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk';
import TrainIcon from '@mui/icons-material/Train';
import { Typography } from '@mui/material';


export function getColorForMode(leg, type?) {
    switch (leg.mode) {
        case "WALK":
            return type == 'pill' ? 'white' : 'lightgrey';
        case "BUS":
            return leg.trip.color;
        case "RAIL":
            return leg.trip.color;
        case "BICYCLE":
            return 'green';
        case "CAR":
            return 'blue';
        default:
            return 'red';
    }
}


export function getIconForMode(leg) {
    switch (leg.mode) {
        case "WALK":
            return <DirectionsWalkIcon />;
        case "BUS":
            return <DirectionsBusIcon />;
        case "RAIL":
            return <TrainIcon />;
        case "BICYCLE":
            return <DirectionsBikeIcon />;
        case "CAR":
            return <DirectionsCarIcon />;
        default:
            return <Typography variant="body1" sx={{
                overflow: 'hidden',
            }} > ? </Typography>;
    }
}