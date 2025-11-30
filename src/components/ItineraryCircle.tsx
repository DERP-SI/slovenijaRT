import { useTheme } from '@mui/material'

export default ({ color, size, style }) => {
    const theme = useTheme()
    size = size || 32

    return (
        <span style={{
            display: 'inline-block',
            width: size,
            height: size,
            borderRadius: '50%',
            borderStyle: 'solid',
            borderWidth: size / 5,
            borderColor: color,
            backgroundColor: theme.palette.background.default,
            ...style,
        }}
        />
    )
}
