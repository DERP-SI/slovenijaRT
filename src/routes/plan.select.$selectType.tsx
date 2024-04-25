import { Box, List, ListItem, TextField, Typography } from '@mui/material';
import { createFileRoute, useNavigate, useRouterState } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next';
import BottomSheetPadded from 'src/components/BottomSheetPadded'
import React, { useEffect, useState, useCallback, useContext } from 'react';

import { debounce } from 'lodash';

import { SearchResult } from 'src/generated/brezavta/requests';
import { useGeocodingServiceSearchGeocodingSearchGet } from 'src/generated/brezavta/queries';

import MapIcon from '@mui/icons-material/Map';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import LoopIcon from '@mui/icons-material/Loop';
import AddLocationIcon from '@mui/icons-material/AddLocation';
import { MapRenderContext } from 'src/contexts/MapRenderContext';
import maplibregl from 'maplibre-gl';

import StarIcon from '@mui/icons-material/Star';

export const Route = createFileRoute('/plan/select/$selectType')({
  component: selectType
})

interface Result {
  id: string
  icon: React.ReactNode
  title: string
  subtitle: any
  location: { latitude: number | null, longitude: number | null } | null
  disabled: boolean|null
  lambda: () => void
}

function selectType() {
  const { t } = useTranslation();

  const { selectType } = Route.useParams();

  const navigate = useNavigate()
  const state = useRouterState();

  const [position, setPosition] = useState({ latitude: null, longitude: null });

  const [query, setQuery] = useState('');

  const { data, refetch } = useGeocodingServiceSearchGeocodingSearchGet({ string: query });

  const { map, mapRef } = useContext(MapRenderContext);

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
          to: `/plan/select/poi/${selectType}`,
          state: {
            originData: state?.location.state?.originData,
            destinationData: state?.location.state?.destinationData,
            departureTime: state?.location.state?.departureTime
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
              let type = selectType;
              // remove the marker
              marker.remove();
              // unregister the event listeners
              map.current.off('zoom', setNewCenter);
              map.current.off('move', setNewCenter);
              map.current.off('moveend', setNewCenter);
              if (type == 'origin') {
                navigate({
                  to: `/plan`,
                  state: {
                    originData: {
                      latitude: center.lat,
                      longitude: center.lng,
                      name: t('Selected location'),
                      type: type
                    },
                    destinationData: state?.location.state?.destinationData,
                    departureTime: state?.location.state?.departureTime
                  }
                });
              } else {
                navigate({
                  to: `/plan`,
                  state: {
                    originData: state?.location.state?.originData,
                    destinationData: {
                      latitude: center.lat,
                      longitude: center.lng,
                      name: t('Selected location'),
                      type: type
                    },
                    departureTime: state?.location.state?.departureTime
                  }
                })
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
                departureTime: state?.location.state?.departureTime
              }
            });
          } else {
            navigate({
              to: `/plan`,
              state: {
                originData: state?.location.state?.originData,
                destinationData: location,
                departureTime: state?.location.state?.departureTime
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
          lambda: () => {
            let type = selectType;
            //console.log(state.location)
            if (type == 'origin') {
              navigate({
                to: `/plan`,
                state: {
                  originData: {
                    latitude: result.lat,
                    longitude: result.lon,
                    name: result.label,
                    type: type
                  },
                  destinationData: state?.location.state?.destinationData,
                  departureTime: state?.location.state?.departureTime
                }
              });
            } else {
              navigate({
                to: `/plan`,
                state: {
                  originData: state?.location.state?.originData,
                  destinationData: {
                    latitude: result.lat,
                    longitude: result.lon,
                    name: result.label,
                    type: type
                  },
                  departureTime: state?.location.state?.departureTime
                }
              })
          }
        }
      }
    }));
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
    <BottomSheetPadded>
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
              <ListItem
                key={result.id}
                button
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
              </ListItem>
            )
          })
        }
      </List>
    </BottomSheetPadded>
  )
}