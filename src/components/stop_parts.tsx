import { StopDetails, StopType } from "src/generated/brezavta/requests";


import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import TrainIcon from '@mui/icons-material/Train';
import TramIcon from '@mui/icons-material/Tram';
import SubwayIcon from '@mui/icons-material/Subway';
import PinDropIcon from '@mui/icons-material/PinDrop';


export function getIconForStop(stop: StopDetails) {
    switch (stop.type) {
        case StopType.BUS:
            return <DirectionsBusIcon />;
        case StopType.TRAM:
            return <TramIcon />;
        case StopType.SUBWAY:
            return <SubwayIcon />;
        case StopType.RAIL:
            return <TrainIcon />;
        case StopType.FERRY:
        case StopType.CABLE_CAR:
        case StopType.GONDOLA:
        case StopType.FUNICULAR:
            return <PinDropIcon />;
    }
}