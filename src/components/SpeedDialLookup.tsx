import Backdrop from '@mui/material/Backdrop'
import Box from '@mui/material/Box'
import SpeedDial from '@mui/material/SpeedDial'
import SpeedDialAction from '@mui/material/SpeedDialAction'
import SpeedDialIcon from '@mui/material/SpeedDialIcon'
import React, { useEffect, useState } from 'react'

import AssistantDirectionIcon from '@mui/icons-material/AssistantDirection'
import FilterAltIcon from '@mui/icons-material/FilterAlt'

import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

export default function SpeedDialLookup() {
    const [open, setOpen] = React.useState(false)
    const handleOpen = () => setOpen(true)
    const handleClose = () => setOpen(false)
    const [boxHeight, setBoxHeight] = useState(window.innerHeight - 56)

    useEffect(() => {
        const handleResize = () => {
            setBoxHeight(window.innerHeight - 56)
        }

        window.addEventListener('resize', handleResize)

        return () => {
            window.removeEventListener('resize', handleResize)
        }
    }, [])

    const { t } = useTranslation()
    const navigate = useNavigate()

    const actions = [
        { icon: <AssistantDirectionIcon />, name: t('Directions'), lambda: () => navigate({ to: '/plan' }) },
        { icon: <FilterAltIcon />, name: t('Filter'), lambda: () => navigate({ to: '/filter' }) },
    ]

    const handleAction = (lambda: () => void) => () => {
    // prevent default
        if (!open) return
        handleClose()
        lambda()
    }

    return (
        <Box sx={{ height: boxHeight, overflow: 'visible', pointerEvents: 'none', flexGrow: 1, transform: 'translateZ(0px)', position: 'relative' }}>
            <Backdrop open={open} />
            <SpeedDial
                ariaLabel="SpeedDial tooltip example"
                sx={{ position: 'absolute',
                    bottom: 'calc(16px + env(safe-area-inset-bottom))',
                    right: 16 }}
                icon={<SpeedDialIcon />}
                onClose={handleClose}
                onOpen={handleOpen}
                open={open}
                id="speedDialLookup"
            >
                {actions.map(action => (
                    <SpeedDialAction
                        key={action.name}
                        icon={action.icon}
                        tooltipTitle={action.name}
                        tooltipOpen
                        onClick={handleAction(action.lambda)}
                    />
                ))}
            </SpeedDial>
        </Box>
    )
}
