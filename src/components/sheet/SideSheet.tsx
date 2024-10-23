import { Box, } from '@mui/material';
import { useContext, useEffect, useRef } from 'react';
import { MapRenderContext } from 'src/contexts/MapRenderContext';

const SideSheet = ({ children }) => {
    const bottomSheetRef = useRef();

    const { map, mapRef } = useContext(MapRenderContext);

    // If we just switched from portrait or if the BottomSheet was loaded for whatever reason, force the map to full height
    useEffect(() => {
        mapRef!.current!.style.height = "100%";
        map!.current!.resize()
    }, [map, mapRef])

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
            <Box sx={{ overflowY: 'auto' }}>
                {children}
            </Box>
        </div>
    );
};

export default SideSheet;
