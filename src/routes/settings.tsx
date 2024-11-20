import LayersIcon from '@mui/icons-material/Layers'
import LocationCityIcon from '@mui/icons-material/LocationCity'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import TranslateIcon from '@mui/icons-material/Translate'
import { Box, Button, Divider, List, ListItem, ListItemButton, ListItemText, Typography } from '@mui/material'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import AutomaticSheet from 'src/components/sheet/AutomaticSheet'

export const Route = createFileRoute('/settings')({
    component: Settings,
})

function Settings() {
    const navigate = useNavigate()
    const { t, i18n } = useTranslation()
    const [language, setLanguage] = useState('sl')
    const [poiLength, setPoiLength] = useState(0)

    const toggleLanguage = () => {
        const newLanguage = language === 'sl' ? 'en' : 'sl'
        setLanguage(newLanguage)
        i18n.changeLanguage(newLanguage)
        localStorage.setItem('language', newLanguage)
    }

    const handleResetPois = () => {
        localStorage.removeItem('pois')
        setPoiLength(0)
    }

    useEffect(() => {
        setLanguage(i18n.language)
        setPoiLength(localStorage.getItem('pois') ? parseInt(JSON.parse(localStorage.getItem('pois') as string).length) : 0)
    }, [])

    return (
        <AutomaticSheet>
            <title>{t('Settings')}</title>
            <Box sx={{ padding: 2 }}>
                <List disablePadding>
                    <ListItem>
                        <ListItemText primary={<Typography>{t(import.meta.env.VITE_APP_NAME)}</Typography>} />
                    </ListItem>
                    <Divider />
                    <ListItem>
                        <Typography variant="h6">{t('Settings')}</Typography>
                    </ListItem>
                    <ListItemButton onClick={() => navigate({ to: '/filter' })}>
                        <Box display="flex" flexDirection="row" alignItems="center" sx={{ width: '100%', height: '3rem', borderBottom: '1px solid #f0f0f0' }}>
                            <LayersIcon sx={{ marginRight: 1, color: 'primary.main' }} />
                            <Box>
                                <Typography variant="body1">{t('Filters')}</Typography>
                                <Typography variant="body2" color="textSecondary">{t('Visible modes of transport on map')}</Typography>
                            </Box>
                            <NavigateNextIcon sx={{ marginLeft: 'auto', color: 'primary.main' }} />
                        </Box>
                    </ListItemButton>
                    <ListItem>
                        <Box display="flex" flexDirection="row" alignItems="center" sx={{ width: '100%', height: '3rem', borderBottom: '1px solid #f0f0f0' }}>
                            <LocationCityIcon sx={{ marginRight: 1, color: 'primary.main' }} />
                            <Box>
                                <Typography variant="body1">{poiLength}</Typography>
                                <Typography variant="body2" color="textSecondary">{t('No. of POIs')}</Typography>
                            </Box>
                            <Button variant="contained" onClick={handleResetPois} sx={{ marginLeft: 'auto', minWidth: 120 }}>{t('Reset POIs')}</Button>
                        </Box>
                    </ListItem>
                    <ListItem>
                        <Box display="flex" flexDirection="row" alignItems="center" sx={{ width: '100%', height: '3rem', borderBottom: '1px solid #f0f0f0' }}>
                            <TranslateIcon sx={{ marginRight: 1, color: 'primary.main' }} />
                            <Box>
                                <Typography variant="body1">{t('Language')}</Typography>
                                <Typography variant="body2" color="textSecondary">{t('Selected language')}</Typography>
                            </Box>
                            <Button variant="contained" onClick={toggleLanguage} sx={{ marginLeft: 'auto', minWidth: 120 }}>
                                {language === 'sl' ? 'English' : 'Slovenščina'}
                            </Button>
                        </Box>
                    </ListItem>
                </List>
            </Box>
        </AutomaticSheet>
    )
}
