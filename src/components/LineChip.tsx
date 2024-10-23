import Chip from "@mui/material/Chip"
import Typography from "@mui/material/Typography"

export const LineChip = ({ text, color, textColor, extraStyles }) => (
    <Chip
        label={<Typography component="span" variant="h6">{text}</Typography>}
        style={{
            color: textColor,
            backgroundColor: color,
            paddingTop: 3,
            paddingLeft: 1,
            ...extraStyles
        }}
    />
)