import React, { ReactNode, useState } from 'react';
import { SwipeableDrawer } from '@mui/material';
import Box from '@mui/material/Box';
import { useNavigate } from '@tanstack/react-router';

interface BottomSheetPaddedProps {
    children: ReactNode;
    className?: string;
}

const BottomSheetPadded: React.FC<BottomSheetPaddedProps> = ({ children, className }) => {
    const navigate = useNavigate();

    const [open, setOpen] = useState(true);

    const handleClose = () => {
        setOpen(false);
        navigate({ to: "/" });
    };

    return (
        <div>
            <SwipeableDrawer
                anchor="bottom"
                open={open}
                onOpen={() => {}}
                onClose={handleClose}
                sx={{ display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ width: 'auto' }} style={{ paddingBottom: '60px' }} className={className}>
                    {children}
                </Box>
            </SwipeableDrawer>
        </div>
    );
};

export default BottomSheetPadded;
