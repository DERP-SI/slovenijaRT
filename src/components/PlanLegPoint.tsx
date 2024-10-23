import { Stack } from '@mui/material';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { DateTime } from 'luxon';


function PlanLegPoint({
    time,
    icon,
    color,
    name
}) {
    let convertedTime = DateTime.fromMillis(time).setZone('Europe/Ljubljana').toFormat('HH:mm');
    return (
        <ListItem>
            <Stack direction="row" spacing={1} alignItems="center">
                <ListItemText>
                    <Typography variant="body1" sx={{ width: '5rem' }} >{convertedTime}</Typography>
                </ListItemText>
                <ListItemIcon sx={{ color: color }}>
                    {icon}
                </ListItemIcon>
                <ListItemText>
                    <Typography variant="body1">{name}</Typography>
                </ListItemText>
            </Stack>
        </ListItem>
    )
}

export default PlanLegPoint;