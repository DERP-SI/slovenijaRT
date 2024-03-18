import React, { useContext } from 'react';
import { MapContext } from './mapContext';
import NavigationComponent from './navigation';
import StationArrivalsComponent from './stationArrivals';
import IconButton from '@mui/material/IconButton';
import AnchorIcon from '@mui/icons-material/Anchor';
import Box from '@mui/material/Box';

const BottomSheet = ({ isBottomSheetOpen, setIsBottomSheetOpen }) => {
    const { bottomSheetContent, updateBottomSheetContent, selectedStopId, selectedStopName } = useContext(MapContext);

    const toggleBottomSheetContent = () => {
        if (bottomSheetContent === 'navigation') {
            updateBottomSheetContent('arrivals');
        } else {
            updateBottomSheetContent('navigation');
        }
    };


    

    const bottomSheetStyle = {
        paddingBottom: '60px', // Adjust this value based on the actual height of your navbar
    };

    console.log('The bottom sheet content is:', bottomSheetContent);

    return (
        <div>
            <Box sx={{ width: 'auto' }} style={bottomSheetStyle}>
                <IconButton onClick={toggleBottomSheetContent} style={{ position: 'absolute', top: -30, right: 10 }}>
                    <AnchorIcon />
                </IconButton>
                {bottomSheetContent == 'arrivals' && <StationArrivalsComponent 
                    stopId={selectedStopId} 
                    stopName={selectedStopName}
                    isBottomSheetOpen={isBottomSheetOpen} 
                    setIsBottomSheetOpen={setIsBottomSheetOpen}
                   />}
                {bottomSheetContent == 'navigation' && <NavigationComponent />}
            </Box>
        </div>
    );
};

export default BottomSheet;
