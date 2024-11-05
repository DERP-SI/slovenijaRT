import { Box, List, ListItem, ListItemButton, TextField, Typography } from '@mui/material';
import { createFileRoute, useNavigate, useRouterState } from '@tanstack/react-router';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import AutomaticSheet from 'src/components/sheet/AutomaticSheet';

import { debounce } from 'lodash';

import { useSearchGeocodingSearchGet } from 'src/generated/brezavta/queries';
import { SearchResult } from 'src/generated/brezavta/requests';

import AddLocationIcon from '@mui/icons-material/AddLocation';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import LoopIcon from '@mui/icons-material/Loop';
import MapIcon from '@mui/icons-material/Map';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import maplibregl from 'maplibre-gl';
import { MapRenderContext } from 'src/contexts/MapRenderContext';

import StarIcon from '@mui/icons-material/Star';
import { Result, SearchSelect } from 'src/components/SearchSelect';

export const Route = createFileRoute('/plan/select/$selectType')({
  component: selectType,
})


function selectType() {
  const { t } = useTranslation();

  const selectType = Route.useParams({
    select: (params) => params.selectType,
  });

  const onClick = useCallback((result: Result) => {
    console.log(result)
  }, [selectType])

  return (
    <AutomaticSheet>
      <SearchSelect onSelect={onClick} />
    </AutomaticSheet>
  )


  const navigate = useNavigate()
  const state = useRouterState();

  const [position, setPosition] = useState({ latitude: null, longitude: null });

  const [query, setQuery] = useState('');
  const { map, mapRef } = useContext(MapRenderContext);

  const { data, refetch } = useSearchGeocodingSearchGet({
    query: {
      string: query,
      focus_lat: map?.current ? map.current.getCenter().lat : undefined,
      focus_lon: map?.current ? map.current.getCenter().lng : undefined,
    }
  });




  const defaultResults: Result[] = [
    {
      id: 'selectPoi',
      icon: <StarIcon />,
      title: t('Select from POI\'s'),
      subtitle: '',
      location: null,
      disabled: (localStorage.getItem('pois') == null || localStorage.getItem('pois') == '[]'),
      lambda: () => {
        if (localStorage.getItem('pois') == null || localStorage.getItem('pois') == '[]') {
          return
        }
        navigate({
          to: `/plan/poi/${selectType}`,
          state: {
            originData: state?.location.state?.originData,
            destinationData: state?.location.state?.destinationData,
            departureTime: state?.location.state?.departureTime,
            modes: state?.location.state?.modes
          }
        });
      }
    },
    {
      id: 'mapSelect',
      icon: <MapIcon />,
      title: t('Select on map'),
      subtitle: '',
      location: null,
      lambda: () => {
        // place a marker icon on the map
        let center = map.current.getCenter();

        let marker = new maplibregl.Marker().setLngLat(center).addTo(map.current);

        function setNewCenter() {
          center = map.current.getCenter();
          marker.setLngLat(center);
        }

        map.current.on('zoom', setNewCenter);
        map.current.on('move', setNewCenter);
        map.current.on('moveend', setNewCenter);

        // set the result as an option to take the current point as the selected location
        setResults([
          {
            id: 'mapSelect',
            icon: <AddLocationIcon />,
            title: t('Use selected location'),
            subtitle: '',
            location: { latitude: center.lat, longitude: center.lng },
            lambda: () => {
              // remove marker
              marker.remove();
              if (selectType == 'origin') {
                navigate({
                  to: `/plan`,
                  state: {
                    originData: { latitude: center.lat, longitude: center.lng, name: t('Selected location'), type: selectType },
                    destinationData: state?.location.state?.destinationData,
                    departureTime: state?.location.state?.departureTime,
                    modes: state?.location.state?.modes
                  }
                });
              } else {
                navigate({
                  to: `/plan`,
                  state: {
                    originData: state?.location.state?.originData,
                    destinationData: { latitude: center.lat, longitude: center.lng, name: t('Selected location'), type: selectType },
                    departureTime: state?.location.state?.departureTime,
                    modes: state?.location.state?.modes
                  }
                });
              }
            }
          }
        ]);

      }
    },
    {
      id: 'currentLocation',
      icon: <MyLocationIcon />,
      title: t('Use current location'),
      subtitle: '',
      location: null,
      lambda: () => {
        // Using Geolocation API
        if (!navigator.geolocation) {
          alert("Geolocation is not supported by your browser.");
          return;
        }
        let location = {
          latitude: null,
          longitude: null
        }
        navigator.geolocation.getCurrentPosition((position) => {
          location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            name: t('Current location'),
            type: selectType
          };
          //console.log('stateloc', state.location);
          if (selectType == 'origin') {
            navigate({
              to: `/plan`,
              state: {
                originData: location,
                destinationData: state?.location.state?.destinationData,
                departureTime: state?.location.state?.departureTime,
                modes: state?.location.state?.modes
              }
            });
          } else {
            navigate({
              to: `/plan`,
              state: {
                originData: state?.location.state?.originData,
                destinationData: location,
                departureTime: state?.location.state?.departureTime,
                modes: state?.location.state?.modes
              }
            });
          }
        }
        );
      }
    }
  ]

  useEffect(() => {
    if (query.length > 2) {
      refetch();
    } else {
      setResults(defaultResults);
    }
  }, [query]);

  const [results, setResults] = React.useState<Result[]>(defaultResults)

  useEffect(() => {
    if (data && data.length > 0) {
      const results: SearchResult[] = data;
      setResults(results.map((result) => {
        return {
          id: (results.indexOf(result) + 1).toString(),
          icon: result.type == 'geocode' ? <MapIcon /> : <DirectionsBusIcon />,
          title: result.label,
          subtitle: result.description || '',
          location: { latitude: result.lat, longitude: result.lon },
          disabled: false,
          lambda: () => {
            if (selectType == 'origin') {
              navigate({
                to: `/plan`,
                state: {
                  originData: { latitude: result.lat, longitude: result.lon, name: result.label, type: selectType },
                  destinationData: state?.location.state?.destinationData,
                  departureTime: state?.location.state?.departureTime,
                  modes: state?.location.state?.modes
                }
              });
            } else {
              navigate({
                to: `/plan`,
                state: {
                  originData: state?.location.state?.originData,
                  destinationData: { latitude: result.lat, longitude: result.lon, name: result.label, type: selectType },
                  departureTime: state?.location.state?.departureTime,
                  modes: state?.location.state?.modes
                }
              });
            }
          }
        }
      }))
    } else if (data && data.length == 0) {
      setResults(defaultResults);
    } else {
      setResults([{
        id: 'loading',
        icon: <LoopIcon />,
        title: t('Loading...'),
        subtitle: '',
        location: null,
        lambda: () => { }
      }]);
    }
  }, [data]);

  const debouncedSearch = useCallback(
    debounce((nextValue) => setQuery(nextValue), 100), // 300ms
    []
  );

  // add event listner to input field
  const search = (event: React.ChangeEvent<HTMLInputElement>) => {
    debouncedSearch(event.target.value);
  }

  return (
    <AutomaticSheet>
      <List style={{ padding: 0, width: '100%' }}>
        <ListItem>
          <TextField
            style={{ marginTop: '5px' }}
            label={
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {t('Address, place or business name')}
              </div>
            }
            onChange={search}
            variant="outlined"
            fullWidth
            autoFocus // Add autoFocus prop to make it active by default
          />
        </ListItem>
        {
          results.map((result) => {
            return (
              <ListItemButton
                key={result.id}
                sx={{
                  // if disabled, make it black and white
                  filter: result.disabled ? 'grayscale(100%)' : 'none',
                  opacity: result.disabled ? 0.5 : 1
                }}
                onClick={result.lambda}>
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
                    {result.icon}
                  </Box>
                  <Box>
                    <Typography variant="body1">{result.title}</Typography>
                    <Typography variant="body2" color="textSecondary">{result.subtitle}</Typography>
                  </Box>
                  <Box sx={{ marginLeft: 'auto' }}>
                    <NavigateNextIcon sx={{ color: 'primary.main' }} />
                  </Box>
                </Box>
              </ListItemButton>
            )
          })
        }
      </List>
    </AutomaticSheet>
  )
}