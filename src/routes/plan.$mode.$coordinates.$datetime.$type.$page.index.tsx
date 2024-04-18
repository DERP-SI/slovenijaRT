import { createFileRoute, useRouterState } from '@tanstack/react-router'
import React, { useRef, useEffect, useState, useContext } from "react";
import { DateTime } from "luxon";
import BottomSheetPadded from "src/components/BottomSheetPadded";
import { MapRenderContext } from "src/contexts/MapRenderContext";

import { usePlanServiceGetPlanPlanTransportModesFromLonLatToLonLatGet } from 'src/generated/brezavta/queries';
import { PlanWrapper } from 'src/generated/brezavta/requests';

import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';

import { useNavigate } from "@tanstack/react-router";
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTranslation } from 'react-i18next';
import PlanDisplay from 'src/components/PlanDisplay';
import { Box, CircularProgress } from '@mui/material';

export const Route = createFileRoute('/plan/$mode/$coordinates/$datetime/$type/$page/')({
  component: () => <Plan />,
})

function Plan() {
  const { map, mapRef } = useContext(MapRenderContext);
  const navigate = useNavigate()
  const state = useRouterState();
  const { mode, coordinates, datetime, type, page } = Route.useParams()

  //console.log('mode', mode);
  //console.log('coordinates', coordinates);
  //console.log('datetime', datetime);
  //console.log('type', type);
  //console.log('page', page);

  const [plans, setPlans] = useState<PlanWrapper | null>(null);


  const { t } = useTranslation();

  const { data, refetch } = usePlanServiceGetPlanPlanTransportModesFromLonLatToLonLatGet({
    fromLonLat: coordinates!.split(';')[0],
    toLonLat: coordinates!.split(';')[1],
    transportModes: mode,
    date: datetime!.split('T')[0],
    time: datetime!.split('T')[1].substring(0, 5),
    pageCursor: page == 'null' ? '' : page
  });

  useEffect(() => {
    if (data) {
      setPlans(data);
    }
  }, [data]);

  const gotoPage = (page: string) => {
    navigate({
      to: '/plan/' + mode + '/' + coordinates + '/' + datetime + '/' + type + '/' + page,

    });
  }

  if (!plans) {
    return (
      <BottomSheetPadded>
        <Box sx={{ display: 'flex', height: window.innerHeight / 2 , justifyContent: 'center', alignItems: 'center' }}>
          <CircularProgress />
        </Box>
      </BottomSheetPadded>
    )
  }

  const gotoPlanView = (plan: any, index: number) => {
    navigate({
      to: '/plan/' + mode + '/' + coordinates + '/' + datetime + '/' + type + '/' + page + '/' + index,
      state: {
        plan: plan
      }
    });
  }

  return (
    <BottomSheetPadded>
      <List>
        <ListItem
          button
          sx={{ width: '100%', justifyContent: 'left', alignItems: 'left', display: 'flex', flexDirection: 'column', color: 'primary.main', borderBottom: '1px solid #f0f0f0' }}
          onClick={() => {
            gotoPage(plans.previous_page);
          }}>
          <ListItemText
            primary={
              <>
              <ExpandLessIcon />
              {t('Show earlier plans')}
              </>
            }
          />
        </ListItem>
        {plans?.plans.length == 0 && <ListItem>
          <ListItemText
            primary={
              <>
              {t('No plans found')}
              </>
            } />
        </ListItem>}
        {plans?.plans.map((plan, index) => (
          <>
            <ListItem key={index}
              sx={{
                width: '100%',
                borderBottom: '1px solid #f0f0f0',
                flexDirection: 'column',
                alignItems: 'space-between',
              }}>
              <ListItemText
                primary={
                  <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
                    <span>
                      {DateTime.fromMillis(plan.start_time, { zone: 'Europe/Ljubljana' }).toFormat('HH:mm') + ' - ' + DateTime.fromMillis(plan.end_time, { zone: 'Europe/Ljubljana' }).toFormat('HH:mm')}
                    </span>
                    <span style={{ float: 'right' }}>
                      <Chip
                        label={<>
                          {Math.ceil((plan.end_time - plan.start_time) / 60 / 1000) + ' min' + ` - ${plan.legs.length} legs`}
                        </>}
                        variant="outlined"
                        size="small"
                      />
                    </span>
                  </div>
                }
                sx={{ width: '100%' }}
              />
              <ListItemText sx={{ width: '100%' }}
                button
                onClick={() => gotoPlanView(plan, index)}
                primary={
                  <PlanDisplay plan={plan} />
                }
              />
            </ListItem>
          </>
        ))}
        <ListItem
          button
          sx={{ width: '100%', justifyContent: 'left', alignItems: 'left', display: 'flex', flexDirection: 'column', color: 'primary.main' }}
          onClick={() => {
            gotoPage(plans.next_page);
          }}>
          <ListItemText
            primary={
              <>
              <ExpandMoreIcon />
              {t('Show later plans')}
              </>
            }
          />
        </ListItem>
      </List>
    </BottomSheetPadded>
  )
}

export default Plan;