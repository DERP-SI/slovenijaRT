import { Box, } from '@mui/material';
import { useRef } from 'react';

const SideSheet = ({ children, className }) => {
    const bottomSheetRef = useRef();

    return (
        <div
            ref={bottomSheetRef}
            style={{
                position: 'absolute',
                left: 0,
                bottom: 56,  // Offset for bottom nav height
                width: '350px',
                height: 'calc(100% - 56px)',
                background: 'white',
                zIndex: 3,
                display: "flex",
                flexDirection: "column"
            }}
        >
            <Box sx={{ overflowY: 'auto' }} className={className}>
                {children}
            </Box>
        </div>
    );
};

export default SideSheet;
