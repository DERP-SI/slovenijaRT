import {
  Box,
  List,
  ListItem,
  TextField,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Divider,
} from '@mui/material';
import {
  createFileRoute,
  useNavigate,
  useRouterState,
} from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import BottomSheetPadded from 'src/components/BottomSheetPadded';
import React, { useEffect, useState, useCallback, useContext } from 'react';
import HomeIcon from '@mui/icons-material/Home';
import WorkIcon from '@mui/icons-material/Work';
import SchoolIcon from '@mui/icons-material/School';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import StarIcon from '@mui/icons-material/Star';
import AddLocationIcon from '@mui/icons-material/AddLocation';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import MapIcon from '@mui/icons-material/Map';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import { MapRenderContext } from 'src/contexts/MapRenderContext';
import { SearchResult } from 'src/generated/brezavta/requests';
import { useGeocodingServiceSearchGeocodingSearchGet } from 'src/generated/brezavta/queries';
import maplibregl from 'maplibre-gl';
import { debounce } from 'lodash';

export const Route = createFileRoute('/plan/poi/')({
  component: SelectPoi,
});


function SelectPoi() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { map } = useContext(MapRenderContext);
  const state = useRouterState();

  const [selectedIcon, setSelectedIcon] = useState('home');
  const [tab, setTab] = useState('map');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [marker, setMarker] = useState(null);

  const iconList = [
    { name: 'home', component: <HomeIcon />, defaultName: t('Home') },
    { name: 'work', component: <WorkIcon />, defaultName: t('Work') },
    { name: 'school', component: <SchoolIcon />, defaultName: t('School') },
    { name: 'workout', component: <FitnessCenterIcon />, defaultName: t('Workout') },
    { name: 'star', component: <StarIcon />, defaultName: t('Other') },
  ];

  const { data, refetch } = useGeocodingServiceSearchGeocodingSearchGet({
    string: query,
  });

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
    console.log('confirmPoi');
    if (marker) {
      const position = map.current.getCenter();
      // remove marker
      console.log(marker, map.current)
      marker.remove();
      map.current.removeLayer(marker);
      
      const poisList = JSON.parse(localStorage.getItem('pois') || '[]');

      poisList.push({
        type: 'poi',
        name: query,
        icon: selectedIcon,
        data: {
          lat: position.lat,
          lon: position.lng,
        },
      });

      localStorage.setItem('pois', JSON.stringify(poisList));

      navigate({
        to: '/plan'
      });
    }
  };

  const handleSearch = useCallback(
    debounce((event) => {
      const value = event.target.value;
      setQuery(value);
      if (value.length < 3) {
        setResults([]);
      } else {
        refetch();
      }
    }, 300),
    [refetch]
  );

  useEffect(() => {
    if (data) {
      setResults(
        data.map((result) => ({
          id: result.id,
          title: result.label,
          subtitle: result.description,
          icon: result.type == 'geocode' ? <MapIcon sx={{ color: 'primary.main', marginRight: '1rem' }} /> : <DirectionsBusIcon sx={{ color: 'primary.main', marginRight: '1rem' }} />,
          latitude: result.lat,
          longitude: result.lon,
        }))
      );
    }
  }, [data]);

  const toggleTab = (event, newValue) => {
    if (newValue) {
      setTab(newValue);
    }
  };

  return (
    <BottomSheetPadded>
      <List style={{ padding: 0, paddingTop: '4px', width: '100%' }}>
        <ListItem>
        <ToggleButtonGroup
          value={tab}
          exclusive
          size="small"
          onChange={toggleTab}
          fullWidth
          sx={{ justifyContent: 'center', color: 'primary.main' }}
        >
          <ToggleButton value="map">{t('Select on map')}</ToggleButton>
          <ToggleButton value="search">{t('Search')}</ToggleButton>
        </ToggleButtonGroup>
        </ListItem>
      </List>

      {tab === 'map' && (
        <List style={{ padding: 0, width: '100%' }}>
          <ListItem>
            <TextField
              variant="outlined"
              placeholder={t('Enter the name of the location')}
              fullWidth
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              sx={{ marginBottom: '1rem' }}
            />
          </ListItem>
          <ListItem>
            <Typography variant="h6">{t('Select icon')}</Typography>
          </ListItem>
          <ListItem>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              {iconList.map((icon) => (
                <IconButton
                  key={icon.name}
                  onClick={() => {
                    if (
                      (query === '' && query !== icon.defaultName) ||
                      iconList.some((i) => i.defaultName === query)
                    ) {
                      setQuery(icon.defaultName);
                    }
                    setSelectedIcon(icon.name);
                  }}
                  sx={{
                    backgroundColor:
                      selectedIcon === icon.name
                        ? 'primary.main'
                        : 'transparent',
                    color: selectedIcon === icon.name ? 'white' : 'primary.main',
                    '&:hover': {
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
          <ListItem button onClick={confirmPoi} sx={{ height: '4rem'}}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              <AddLocationIcon sx={{ color: 'primary.main' }} />
              <Typography variant="body1">{t('Confirm selected location')}</Typography>
              <NavigateNextIcon sx={{ color: 'primary.main', marginLeft: 'auto' }} />
            </Box>
          </ListItem>
        </List>
      )}

      {tab === 'search' && (
        <List style={{ padding: 0, width: '100%' }}>
          <ListItem>
            <TextField
              variant="outlined"
              placeholder={t('Address, place, or business name')}
              fullWidth
              onChange={handleSearch}
              autoFocus
            />
          </ListItem>
          {results.length > 0
            ? results.map((result) => {
              return (
                <ListItem
                  key={result.id}
                  button
                  sx={{
                    filter: result.disabled ? 'grayscale(100%)' : 'none',
                    opacity: result.disabled ? 0.5 : 1,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}
                  onClick={() => {
                    console.log('clicked');
                    // fly map to location
                    map.current.flyTo({
                      center: [result.longitude, result.latitude],
                      zoom: 15,
                    });
                    // switch to map tab
                    setTab('map');
                  }}>
                    <Box marginRight={1}>
                      {result.icon}
                    </Box>
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="body1">{result.title}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {result.subtitle}
                    </Typography>
                    </div>
                  </Box>
                  <NavigateNextIcon sx={{ color: 'primary.main', marginLeft: 'auto' }} />
                </ListItem>
              )
            })
            : null}
        </List>
      )}
    </BottomSheetPadded>
  );
};

