import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { Stack, Typography } from "@mui/material";
import { useTranslation } from 'react-i18next';

function PointsOfInterest(pois: any) {
    const { t } = useTranslation();
    return (
        <Stack direction="row" spacing={1}>
            <ScheduleIcon sx={{ color: 'primary.main' }} />
            <Typography variant="body1" sx={{ color: 'primary.main' }} >{t('Departure time')}</Typography>
            <ExpandMoreIcon sx={{ color: 'primary.main' }} />
        </Stack>
    );
}

export default PointsOfInterest;