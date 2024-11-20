import Battery4BarIcon from '@mui/icons-material/Battery4Bar'
import ElectricBikeIcon from '@mui/icons-material/ElectricBike'
import LocalParking from '@mui/icons-material/LocalParking'
import PedalBikeIcon from '@mui/icons-material/PedalBike'
import {
    List,
    ListItem,
    Stack,
    Typography,
} from '@mui/material'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import AutomaticSheet from 'src/components/sheet/AutomaticSheet'
import SheetHeader from 'src/components/sheet/SheetHeader'
import { useGetMicromobilityVehiclesMicromobilityMicromobilityIdGet } from 'src/generated/brezavta/queries'

export const Route = createFileRoute('/micromobility/$stopId')({
    component: MicromobilityStop,
})

function MicromobilityStop() {
    const { stopId } = Route.useParams()
    const { t } = useTranslation()

    const { data: vehicles } = useGetMicromobilityVehiclesMicromobilityMicromobilityIdGet({
        path: {
            micromobility_id: stopId,
        },
    })

    return (
        <AutomaticSheet>
            <SheetHeader heading="station.name">
                <Typography fontSize={20}>
                    <LocalParking />
                    {' '}
                    10
                    <PedalBikeIcon />
                    {' '}
                    4
                    <ElectricBikeIcon />
                    {' '}
                    4
                </Typography>
            </SheetHeader>

            {vehicles !== undefined && vehicles.length == 0 && (
                t('The station is empty')
            )}
            <List>
                {(vehicles || []).map((item, index) => {
                    const priceLine = item.price_start ? `Start: ${item.price_start}&nbsp;€` : `Min: ${item.price_minimum}&nbsp;€`
                    return (
                        <ListItem key={index + 'l'} style={{ display: 'flex', gap: 5 }}>
                            <img
                                src={item.image_url}
                                width="70px"
                                style={{ objectFit: 'contain' }}
                            />
                            <Stack direction="column" spacing={1} style={{ flexGrow: 1 }}>
                                {item.model}
                                <Stack direction="column" style={{ fontSize: '.8em' }}>
                                    <div>
                                        {item.price_per_km}
&nbsp;€/km
                                        {' '}
                                        {item.price_per_min}
&nbsp;€/min
                                        {' '}
                                    </div>
                                    <div>{priceLine}</div>
                                </Stack>
                            </Stack>
                            <Battery4BarIcon />
                            <Stack direction="column" style={{ fontSize: '.8em' }}>
                                <Stack direction="row">
                                    {item.battery}
&nbsp;%
                                </Stack>
                                <Stack direction="row">
                                    {item.range}
&nbsp;km
                                </Stack>
                            </Stack>
                        </ListItem>
                    )
                })}
            </List>
        </AutomaticSheet>
    )
}

export default MicromobilityStop
