import CarRentalIcon from '@mui/icons-material/CarRental'
import ElectricScooterIcon from '@mui/icons-material/ElectricScooter'

import DirectionsBikeIcon from '@mui/icons-material/DirectionsBike'
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus'

import { IconButton, Stack, Tooltip } from '@mui/material'
import { useTranslation } from 'react-i18next'
import ToggleButtonGroup, {
  toggleButtonGroupClasses,
} from '@mui/material/ToggleButtonGroup';
import { useTheme } from '@mui/material/styles'


import ToggleButton, { toggleButtonClasses } from '@mui/material/ToggleButton';

export type OTPMode = 'TRANSIT' | 'BICYCLE_RENT' | 'SCOOTER_RENT' | 'CAR_RENT'

type ModePickerProps = {
    value: OTPMode[]
    setValue: (newModes: OTPMode[]) => void
}

const allModes = [
    { title: 'Transit', key: 'TRANSIT', icon: DirectionsBusIcon },
    { title: 'Bike rental', key: 'BICYCLE_RENT', icon: DirectionsBikeIcon },
    { title: 'Scooter rental', key: 'SCOOTER_RENT', icon: ElectricScooterIcon },
    { title: 'Car rental', key: 'CAR_RENT', icon: CarRentalIcon },
]

import { styled } from '@mui/material/styles';

const StyledToggleButtonGroup = styled(ToggleButtonGroup)(({ theme }) => ({
  gap: '1rem',
  [`& .${toggleButtonGroupClasses.firstButton}, & .${toggleButtonGroupClasses.middleButton}, & .${toggleButtonGroupClasses.lastButton}`]:
    {
      borderRadius: 25,
      border: '1px transparent solid', // Not 'none' to prevent a 1px shift when toggling
    },

}));


export default function ModePicker({ value, setValue }: ModePickerProps) {
    const theme = useTheme()
    const { t } = useTranslation()


    return (
      <StyledToggleButtonGroup
        color="primary"
        value={value}
        exclusive={false}
        onChange={(
          _event: React.MouseEvent<HTMLElement>,
          newValue: string | null,
        ) => {
          setValue(newValue);
        }}
      >

            {allModes.map(mode => (
                <Tooltip title={t(mode.title)} key={mode.key}>

                    <ToggleButton
                        value={mode.key}
                        key={mode.key}>
                        <mode.icon />
                    </ToggleButton>
                </Tooltip>

            ))
            }
      </StyledToggleButtonGroup>
    );

}
