import Battery4BarIcon from '@mui/icons-material/Battery4Bar'
import {
  Divider,
  List,
  ListItem,
  Stack,
  Typography,
  useTheme,
} from '@mui/material'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useContext } from 'react'
import { useTranslation } from 'react-i18next'
import AutomaticSheet from 'src/components/sheet/AutomaticSheet'
import { MapRenderContext } from 'src/contexts/MapRenderContext'
export const Route = createFileRoute('/micromobility/$stopId')({
  component: Stop,
})

function Stop() {
  const theme = useTheme()
  const navigate = useNavigate()
  const { stopId } = Route.useParams()
  const { t } = useTranslation()
  const { map, mapRef } = useContext(MapRenderContext)

  const data = {
    name: 'Testna postaja',
    image_url: '',
    vehicles: [
      {
        id: '1234',
        model_name: 'Smart ForTwo ED',
        image_url:
          'https://img.tomato.derp.si/insecure/s:128/plain/https://avantcar.com/apps/avant2go/a2goc-api/GO-SmartFor4.png',
        deeplink_url: '',
        charge_state: 60,
        range_km: 100,
        price_desc: '0,12 €/min 0,3 €/km',
        price_desc2: 'Min: 3,5 €',
      },
      {
        id: '12345',
        model_name: 'Smart ForTwo ED',
        image_url:
          'https://img.tomato.derp.si/insecure/s:128/plain/https://avantcar.com/apps/avant2go/a2goc-api/GO-SmartFor2-2018.png',
        deeplink_url: '',
        charge_state: 100,
        range_km: 210,
        price_desc: '0,12 €/min 0,3 €/km',
        price_desc2: 'Min: 4 €',
      },
      {
        id: '12346',
        model_name: 'Smart ForTwo ED',
        image_url:
          'https://img.tomato.derp.si/insecure/s:128/plain/https://avantcar.com/apps/avant2go/a2goc-api/GO-SmartFor4.png',
        deeplink_url: '',
        charge_state: 10,
        range_km: 24,
        price_desc: '0,12 €/min 0,3 €/km',
        price_desc2: 'Min: 4 €',
      },
    ],
  }

  return (
    <AutomaticSheet>
      <Typography variant="h6">{data.name}</Typography>
      <Divider />

      <List>
        {data.vehicles.map((item, index) => {
          return (
            <ListItem key={index + 'l'} style={{ display: 'flex', gap: 5 }}>
              <img
                src={item.image_url}
                width="70px"
                style={{ objectFit: 'contain' }}
              />
              <Stack direction="column" spacing={1} style={{ flexGrow: 1 }}>
                {item.model_name}
                <Stack direction="column" style={{ fontSize: '.8em' }}>
                  <div>{item.price_desc}</div>
                  <div>{item.price_desc2}</div>
                </Stack>
              </Stack>
              <Battery4BarIcon />
              <Stack direction="column" style={{ fontSize: '.8em' }}>
                <Stack direction="row">{item.charge_state}&nbsp;%</Stack>
                <Stack direction="row">{item.range_km}&nbsp;km</Stack>
              </Stack>
            </ListItem>
          )
        })}
      </List>
    </AutomaticSheet>
  )
}

export default Stop
