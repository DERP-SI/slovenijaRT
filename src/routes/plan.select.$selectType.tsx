import { Box, List, ListItem, TextField, Typography } from '@mui/material';
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next';
import BottomSheetPadded from 'src/components/BottomSheetPadded'
import React, { useEffect, useState, useCallback } from 'react';

import { debounce } from 'lodash';

import { SearchResult } from 'src/generated/brezavta/requests';
import { useGeocodingServiceSearchGeocodingSearchGet } from 'src/generated/brezavta/queries';

import MapIcon from '@mui/icons-material/Map';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import LoopIcon from '@mui/icons-material/Loop';

export const Route = createFileRoute('/plan/select/$selectType')({
  component: selectType
})

interface Result {
  id: string
  icon: React.ReactNode
  title: string
  subtitle: string
  location: { latitude: number | null, longitude: number | null } | null
  lambda: () => void
}

function selectType() {
  const { t } = useTranslation();

  const { selectType } = Route.useParams();

  const [position, setPosition] = useState({ latitude: null, longitude: null });

  const [query, setQuery] = useState('');

  const { data, refetch } = useGeocodingServiceSearchGeocodingSearchGet({ string: query });

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(function (position) {
        setPosition({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      });
    } else {
      console.log("Geolocation is not available in your browser.");
    }
  }, []);

  const defaultResults: Result[] = [
    {
      id: 'mapSelect',
      icon: <MapIcon />,
      title: t('Select on map'),
      subtitle: '',
      location: null,
      lambda: () => {
        console.log('mapSelect');
      }
    },
    {
      id: 'currentLocation',
      icon: <MyLocationIcon />,
      title: t('Use current location'),
      subtitle: '',
      location: position,
      lambda: () => {
        console.log('currentLocation');
      }
    }
  ]

  useEffect(() => {
    if (query.length > 1) {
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
            console.log('search', result.label, result.lat, result.lon);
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
        lambda: () => {}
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
          />
        </ListItem>
        {
          results.map((result) => {
            return (
              <ListItem
                key={result.id}
                button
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
            )})
        }
      </List>
    </BottomSheetPadded>
  )
}