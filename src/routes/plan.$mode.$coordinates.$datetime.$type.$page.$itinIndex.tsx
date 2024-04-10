import React, { useState, useEffect, useContext } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import BottomSheetPadded from 'src/components/BottomSheetPadded'

import { usePlanServiceGetPlanPlanTransportModesFromLonLatToLonLatGet } from 'src/generated/brezavta/queries';
import { PlanWrapper, Plan } from 'src/generated/brezavta/requests';

import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';

import { useNavigate, useRouterState } from "@tanstack/react-router";
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import FiberManualRecordOutlinedIcon from '@mui/icons-material/FiberManualRecordOutlined';
import { useTranslation } from 'react-i18next';
import PlanLegPoint from 'src/components/PlanLegPoint';
import PlanLegIntermediary from 'src/components/PlanLegIntermediary';
import { LinearProgress } from '@mui/material';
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

  const {map, mapRef} = useContext(MapRenderContext);

  const { data: planData, refetch } = usePlanServiceGetPlanPlanTransportModesFromLonLatToLonLatGet({
    fromLonLat: coordinates!.split(';')[0],
    toLonLat: coordinates!.split(';')[1],
    transportModes: mode,
    date: datetime!.split('T')[0],
    time: datetime!.split('T')[1].substring(0, 5),
    pageCursor: page == 'null' ? '' : page
  });

  useEffect(() => {
    if (state.location.state?.plan! && !loaded) {
      setData(state.location.state.plan);
      setLoaded(true);
    } else if (!loaded) {
      refetch();
    }
  }, [state]);

  useEffect(() => {
    if (planData) {
      setData(planData.plans[parseInt(itinIndex)]);
    }
  }, [planData]);


  if (!data) {
    return (
      <BottomSheetPadded>
        <Stack direction="row" alignItems="center" justifyContent="center" spacing={2}>
          <Typography variant="h6">{t('Loading...')}</Typography>
        </Stack>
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