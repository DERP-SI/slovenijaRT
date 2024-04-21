import { Box, IconButton, List, ListItem, TextField, Typography } from '@mui/material';
import { createFileRoute, useNavigate, useRouterState } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import BottomSheetPadded from 'src/components/BottomSheetPadded';
import React, { useEffect, useState, useContext } from 'react';
import HomeIcon from '@mui/icons-material/Home';
import WorkIcon from '@mui/icons-material/Work';
import SchoolIcon from '@mui/icons-material/School';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import StarIcon from '@mui/icons-material/Star';
import AddLocationIcon from '@mui/icons-material/AddLocation';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { MapRenderContext } from 'src/contexts/MapRenderContext';
import maplibregl from 'maplibre-gl';

export const Route = createFileRoute('/plan/poi/')({
  component: SelectPoi,
});

interface Poi {
  name: string;
  component: any;
  defaultName: string;
}

interface PoiStorage {
  type: string
  name: string
  icon: any
  id: string
  data: any
}


function SelectPoi() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const state = useRouterState();
  const { map } = useContext(MapRenderContext);

  const [marker, setMarker] = useState(null);
  const [selectedIcon, setSelectedIcon] = useState("home");
  const [value, setValue] = useState('');

  const textRef = React.useRef<TextField>(null);

  useEffect(() => {
    const mapCenter = map.current.getCenter();
    const newMarker = new maplibregl.Marker().setLngLat(mapCenter).addTo(map.current);

    const updateMarkerPosition = () => {
      const currentCenter = map.current.getCenter();
      newMarker.setLngLat(currentCenter);
    };

    map.current.on('move', updateMarkerPosition);
    map.current.on('zoom', updateMarkerPosition);

    setMarker(newMarker);

    return () => {
      newMarker.remove();
      map.current.off('move', updateMarkerPosition);
      map.current.off('zoom', updateMarkerPosition);
    };
  }, [map]);

  const confirmPoi = () => {
    if (marker) {
      // get center of the map
      const position = map.current.getCenter();
      // load the current pois
      const pois = localStorage.getItem('pois');
      let poisList: PoiStorage[] = [];
      if (pois) {
        poisList = JSON.parse(pois);
      } else {
        poisList = [];
      }
      poisList.push({
        type: 'poi',
        name: value,
        icon: selectedIcon,
        id: `${value}_${selectedIcon}`,
        data: {
          lat: position.lat,
          lon: position.lng,
        },
      });
      localStorage.setItem('pois', JSON.stringify(poisList));
      navigate({
        to: '/plan',
      });
    }
  };

  const iconList: Poi[] = [
    { name: "home", component: <HomeIcon />, defaultName: t('Home') },
    { name: "work", component: <WorkIcon />, defaultName: t('Work') },
    { name: "school", component: <SchoolIcon />, defaultName: t('School') },
    { name: "workout", component: <FitnessCenterIcon />, defaultName: t('Workout') },
    { name: "star", component: <StarIcon />, defaultName: t('Other') },
  ];

  return (
    <BottomSheetPadded>
      <List style={{ padding: 0, width: '100%' }}>
        <ListItem>
          <Typography variant="h6">{t('Add point of interest')}</Typography>
        </ListItem>
        <ListItem>
          <TextField
            variant="outlined"
            placeholder={t('Enter the name of the location')}
            fullWidth
            value={value}
            onChange={(e) => setValue(e.target.value)}
            sx={{ marginBottom: '1rem' }}
            ref={textRef}
          />
        </ListItem>
        <ListItem>
          <Typography variant="h6">{t('Select icon')}</Typography>
        </ListItem>
        <ListItem>
          <Box
            display="flex"
            flexDirection="row"
            justifyContent="space-between"
            sx={{ width: '100%' }}
          >
            {iconList.map((icon) => (
              <IconButton
                key={icon.name}
                onClick={() => {
                  if (value === '' || iconList.map((icon) => icon.defaultName).includes(value)) {
                    setValue(icon.defaultName);
                  }
                  setSelectedIcon(icon.name);
                }}
                sx={{
                  backgroundColor:
                    selectedIcon === icon.name ? 'primary.main' : 'transparent',
                  color: selectedIcon === icon.name ? 'white' : 'primary.main',
                  '&:hover': {
                    backgroundColor: 'primary.main',
                    color: 'white',
                  },
                  '&:active': {
                    backgroundColor: 'primary.main',
                    color: 'white',
                  },
                }}
              >
                {icon.component}
              </IconButton>
            ))}
          </Box>
        </ListItem>
        <ListItem button onClick={confirmPoi}>
          <Box
            display="flex"
            flexDirection="row"
            alignItems="center"
            sx={{
              width: '100%',
              height: '3rem',
              borderBottom: '1px solid #f0f0f0',
            }}
          >
            <Box marginRight={1} sx={{ color: 'primary.main' }}>
              <AddLocationIcon />
            </Box>
            <Box>
              <Typography variant="body1">{t('Confirm selected location')}</Typography>
            </Box>
            <Box sx={{ marginLeft: 'auto' }}>
              <NavigateNextIcon sx={{ color: 'primary.main' }} />
            </Box>
          </Box>
        </ListItem>
      </List>
    </BottomSheetPadded>
  );
}
