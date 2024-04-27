import React, { useState, useEffect, useContext } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import BottomSheetPadded from 'src/components/BottomSheetPadded'

import { usePlanServiceGetPlanPlanTransportModesFromLonLatToLonLatGet } from 'src/generated/brezavta/queries';
import { PlanWrapper, Plan } from 'src/generated/brezavta/requests';

import { useTripsServiceGetVehicleLocationsTripsTripIdVehiclesGet } from 'src/generated/brezavta/queries';
import { vehicleLocation } from 'src/generated/brezavta/requests';

import List from "@mui/material/List";
import Typography from "@mui/material/Typography";
import Stack from '@mui/material/Stack';

import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useTranslation } from 'react-i18next';
import PlanLegIntermediary from 'src/components/PlanLegIntermediary';
import { Box, CircularProgress, LinearProgress } from '@mui/material';
import { MapRenderContext } from 'src/contexts/MapRenderContext';

export const Route = createFileRoute('/plan/$mode/$coordinates/$datetime/$type/$page/$itinIndex')({
  component: () => <ShowPlanDetails />
})

function ShowPlanDetails() {

  const [data, setData] = useState<Plan>(null);

  const [loaded, setLoaded] = useState(false);

  const { t } = useTranslation();

  const { mode, coordinates, datetime, type, page, itinIndex } = Route.useParams()

  const state = useRouterState();

  const [mapLoaded, setMapLoaded] = useState(false);

  const { map, mapRef } = useContext(MapRenderContext);

  const [lineLayer, setLineLayer] = useState(null);

  const [tripIds, setTripIds] = useState<string>('');

  const [vehicleLocations, setVehicleLocations] = useState<vehicleLocation>(null);

  const { data: planData, refetch } = usePlanServiceGetPlanPlanTransportModesFromLonLatToLonLatGet({
    fromLonLat: coordinates!.split(';')[0],
    toLonLat: coordinates!.split(';')[1],
    transportModes: mode,
    date: datetime!.split('T')[0],
    time: datetime!.split('T')[1].substring(0, 5),
    pageCursor: page == 'null' ? '' : page
  });

  const { data: vehicleData, refetch: vehicleRefetch } = useTripsServiceGetVehicleLocationsTripsTripIdVehiclesGet({
    tripId: tripIds
  });

  useEffect(() => {
    if (!map || !map.current || !mapRef || !data) return;
    if (!map.current.getSource('planView')) {
    map.current.on('styledata', () => {
      console.log('styledata for plan');
      let localLineLayer = map.current.getSource('planView');
      if (!localLineLayer) return;
      console.log('localLineLayer', localLineLayer);
      let coordinates = data.legs.map((itinerary: any) => {
        return {
          'type': 'Feature',
          'geometry': itinerary.geometry,
          'properties': {
            'color': getColorForMode(itinerary)
          }
        }
      });
      //console.log('coordinates', coordinates);
      //console.log('lineLayer', lineLayer);
      localLineLayer.setData({
        'type': 'FeatureCollection',
        'features': coordinates
      });
      // set map bounds to fit the route
      let bounds = calculateBounds(data.legs);
      //console.log('bounds', bounds);
      map.current.fitBounds(bounds, {
        padding: 50
      });
    });
  } else {
    let coordinates = data.legs.map((itinerary: any) => {
      return {
        'type': 'Feature',
        'geometry': itinerary.geometry,
        'properties': {
          'color': getColorForMode(itinerary)
        }
      }
    });
    map.current.getSource('planView').setData({
      'type': 'FeatureCollection',
      'features': coordinates
    });
    // set map bounds to fit the route
    let bounds = calculateBounds(data.legs);
    map.current.fitBounds(bounds, {
      padding: 50
    });
  }
  }, [map, mapRef, data, vehicleData, lineLayer]);

  function calculateBounds(legs) {
    let bounds = [[180, 90], [-180, -90]];
    legs.forEach((leg) => {
      leg.geometry.coordinates.forEach((coord) => {
        bounds[0][0] = Math.min(bounds[0][0], coord[0]);
        bounds[0][1] = Math.min(bounds[0][1], coord[1]);
        bounds[1][0] = Math.max(bounds[1][0], coord[0]);
        bounds[1][1] = Math.max(bounds[1][1], coord[1]);
      });
    });
    return bounds;
  }

  // get the vehicle locations and show them on the map



  useEffect(() => {
    if (state.location.state?.plan! && !loaded) {
      setData(state.location.state.plan);
      setLoaded(true);
      // get the trip ids
      let tripIds = state.location.state.plan.legs.map((itinerary: any) => {
        return itinerary.trip?.gtfs_id;
      });
      // clean out undefined values
      tripIds = tripIds.filter((id) => id);
      setTripIds(tripIds.join(','));
    } else if (!loaded) {
      setTimeout(() => {
        refetch();
      }, 5000);
    }
  }, [state]);

  // refetch locations once every 15 seconds
  useEffect(() => {
    if (tripIds) {
      setTimeout(() => {
        vehicleRefetch();
      }, 15000);
    }
  }, [tripIds]);

  useEffect(() => {
    if (vehicleData) {
      // update locations
      if (map.current.getSource('planVehicleLocations')) {
        map.current.getSource('planVehicleLocations').setData({
          'type': 'FeatureCollection',
          'features': vehicleData.map((vehicle) => {
            return {
              'type': 'Feature',
              'geometry': {
                'type': 'Point',
                'coordinates': [vehicle.lon, vehicle.lat]
              },
              'properties': {
                'color': vehicle.color
              }
            }
          })
        });
      } else {
        setTimeout(() => {
          // reset the vehicle locations after 5s
          vehicleRefetch();
        }, 5000);
      }
    }
  }, [vehicleData]);


  useEffect(() => {
    setLineLayer(map.current.getSource('planView'));
  }, [planData, map]);

  function getColorForMode(leg) {
    switch (leg.mode) {
      case "WALK":
        return 'darkgrey';
      case "BUS":
        return leg.trip.color;
      case "RAIL":
        return leg.trip.color;
      case "BICYCLE":
        return 'green';
      default:
        return 'red';
    }
  }

  if (!data) {
    return (
      <BottomSheetPadded>
        <Box sx={{ display: 'flex', height: window.innerHeight / 2, justifyContent: 'center', alignItems: 'center' }}>
          <CircularProgress />
        </Box>
      </BottomSheetPadded>
    )
  }


  return (
    <BottomSheetPadded>
      <List sx={{ width: '100%', overflowX: 'hidden' }}>
        {
          data.legs.map((itinerary: any, index: number) => {
            let previousItinerary = index > 0 ? data.legs[index - 1] : null;
            return (
              <div key={index}>
                <PlanLegIntermediary type={itinerary.type} leg={itinerary} previousLeg={previousItinerary} color={itinerary.trip?.color || 'primary.main'} isFirst={index === 0} isLast={index === data.legs.length - 1} />
              </div>
            )
          })
        }
      </List>
    </BottomSheetPadded>
  )
}