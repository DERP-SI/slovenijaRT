import { createFileRoute, useNavigate } from "@tanstack/react-router";
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import TranslateIcon from '@mui/icons-material/Translate';
import LayersIcon from '@mui/icons-material/Layers';
import { useContext, useEffect, useState } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useTranslation } from "react-i18next";
import BottomSheetPadded from "src/components/BottomSheetPadded";
import { List, ListItem, ListItemIcon, ListItemText, Divider, Box, Checkbox, Typography, Button } from "@mui/material";
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import React from "react";

export const Route = createFileRoute("/settings")({
    component: Settings,
});

function Settings() {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const [language, setLanguage] = React.useState('sl');
    const [poiLength, setPoiLength] = useState(0);

    const handleChange = (event: SelectChangeEvent) => {
        // prevent default 
        if (event.target.value === language) return;
        setLanguage(event.target.value as string);
        i18n.changeLanguage(event.target.value as string);
        // store it to local storage
        localStorage.setItem('language', event.target.value as string);
    };

    const handleResetPois = () => {
        localStorage.removeItem('pois');
        setPoiLength(0);
    }

    useEffect(() => {
        // get current language
        setLanguage(i18n.language);
        // get current number of pois in local storage
        setPoiLength(localStorage.getItem('pois') ? parseInt(JSON.parse(localStorage.getItem('pois') as string).length) : 0);
    }, []);

    console.log(language);

    return (
        <BottomSheetPadded>
            <Box sx={{ padding: 2 }}>
                <List disablePadding>
                    <ListItem>
                        <ListItemText primary={(<Typography>{t("Zemljevid mobilnosti (beta!)")}</Typography>)} secondary={t("Part of the \"Open Public Passenger Transport\" project")} />
                        <Divider />
                    </ListItem>
                    <ListItem>
                        <Typography variant="h6">{t('Settings')}</Typography>
                    </ListItem>
                    <ListItem button onClick={() => navigate({
                        to: '/filter'
                    })}>
                        <Box
                            display="flex"
                            flexDirection="row"
                            alignItems="center"
                            sx={{
                                width: '100%',
                                height: '3rem',
                                borderBottom: '1px solid #f0f0f0',
                            }}>
                            <Box
                                marginRight={1} sx={{ color: 'primary.main' }}>
                                {<LayersIcon />}
                            </Box>
                            <Box>
                                <Typography variant="body1">{t('Filters')}</Typography>
                                <Typography variant="body2" color="textSecondary">{t('Visible modes of transport on map')}</Typography>
                            </Box>
                            <Box sx={{ marginLeft: 'auto' }}>
                                <NavigateNextIcon sx={{ color: 'primary.main' }} />
                            </Box>
                        </Box>
                    </ListItem>
                    <ListItem>
                    <Box
                            display="flex"
                            flexDirection="row"
                            alignItems="center"
                            sx={{
                                width: '100%',
                                height: '3rem',
                                borderBottom: '1px solid #f0f0f0',
                            }}>
                            <Box
                                marginRight={1} sx={{ color: 'primary.main' }}>
                                {<LocationCityIcon />}
                            </Box>
                            <Box>
                            <Typography variant="body1">{poiLength}</Typography>
                            <Typography variant="body2" color="textSecondary">{t('No. of POI\'s')}</Typography>
                        </Box>
                            <Box sx={{ marginLeft: 'auto', minWidth: 120 }}>
                                    <Button 
                                    variant="contained"
                                    onClick={handleResetPois}
                                    >{t('Reset POI\'s')}</Button>

                            </Box>
                        </Box>
                    </ListItem>
                    <ListItem>
                        <Box
                            display="flex"
                            flexDirection="row"
                            alignItems="center"
                            sx={{
                                width: '100%',
                                height: '3rem',
                                borderBottom: '1px solid #f0f0f0',
                            }}>
                            <Box
                                marginRight={1} sx={{ color: 'primary.main' }}>
                                {<TranslateIcon />}
                            </Box>
                            <Box>
                                <Typography variant="body1">{t('Language')}</Typography>
                                <Typography variant="body2" color="textSecondary">{t('Selected language')}</Typography>
                            </Box>
                            <Box sx={{ marginLeft: 'auto', minWidth: 120 }}>
                                <FormControl fullWidth>
                                    <InputLabel id="languageLabel">{t('Language')}</InputLabel>
                                    <Select
                                        labelId="languageLabel"
                                        id="language"
                                        value={language}
                                        label={t('Language')}
                                        onChange={handleChange}>
                                        <MenuItem value="sl" sx={{ zIndex: 5000 }} >Slovenščina</MenuItem>
                                        <MenuItem value="en" sx={{ zIndex: 5000 }} >English</MenuItem>
                                    </Select>
                                </FormControl>
                            </Box>
                        </Box>
                    </ListItem>
                </List>
            </Box>
        </BottomSheetPadded>
    );
}
