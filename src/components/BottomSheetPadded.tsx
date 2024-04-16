import React, { useState, useEffect, useCallback, useContext, useRef } from 'react';
import { SwipeableDrawer, Box, useTheme, styled } from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import { MapRenderContext } from "src/contexts/MapRenderContext";

const Puller = styled(Box)(({ theme }) => ({
  width: '10vw',
  height: 6,
  backgroundColor: theme.palette.mode === 'light' ? '#ccc' : '#444',
  borderRadius: 3,
  position: 'absolute',
  top: theme.spacing(1),
  left: 'calc(50% - 5vw)',
  cursor: 'ns-resize',
  '&:hover': {
    backgroundColor: theme.palette.mode === 'light' ? '#b0b0b0' : '#555',
  },
  zIndex: 1200,
}));

const PullerBackground = styled(Box)(({ theme }) => ({
  width: '100%',
  height: 20,
  position: 'absolute',
  backgroundColor: theme.palette.mode === 'light' ? 'rgba(255, 255, 255, 1)' : 'rgba(0, 0, 0, 1)',
  top: 0,
  left: 0,
  zIndex: 1100,
}));

interface BottomSheetPaddedProps {
  children: React.ReactNode;
  className?: string;
}


function resetStops(map: any) {
  let stopsLayer = map.current.getLayer("stops");
  let stopsUnderlaidCirclesLayer = map.current.getLayer("stops-underlaid-circles");
  let stopsCirclesLayer = map.current.getLayer("stops-circles");
  if (stopsLayer) {
      map.current.setLayoutProperty("stops", "visibility", "visible");
  }
  if (stopsUnderlaidCirclesLayer) {
      map.current.setLayoutProperty("stops-underlaid-circles", "visibility", "visible");
  }
  if (stopsCirclesLayer) {
      map.current.setLayoutProperty("stops-circles", "visibility", "visible");
  }
}

const BottomSheetPadded: React.FC<BottomSheetPaddedProps> = ({ children, className }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [open, setOpen] = useState(true);
  const [drawerHeight, setDrawerHeight] = useState('50vh');
  const drawerRef = useRef<HTMLDivElement>(null);
  const { map, mapRef } = useContext(MapRenderContext);

  const updateDrawerHeight = useCallback((newHeight: number, isFinal: boolean) => {
    // figure out to what the new height is closest, 15vh, 50vh, or 100vh
    if (!isFinal) return setDrawerHeight(`${newHeight}px`);
    const heights = [window.innerHeight * 0.15, window.innerHeight / 2, window.innerHeight];
    const closestHeight = heights.reduce((prev, curr) => (Math.abs(curr - newHeight) < Math.abs(prev - newHeight) ? curr : prev));
    setDrawerHeight(`${closestHeight == window.innerHeight ? closestHeight - 40 : closestHeight}px`);
  }, []);

  // This effect is used to make sure that the drawer backdrop is not fixed, which would cause it to cover the entire screen. Mutations are observed to detect when a new drawer is added to the DOM.
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length > 0) {
          const drawerBackdrops = document.querySelectorAll('div[role="presentation"]');
          if (drawerBackdrops.length > 0) {
            drawerBackdrops.forEach(backdrop => {
              backdrop.style.position = 'unset';
            });
          }
        }
      });
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  const handleDrag = useCallback((startY, startHeight, isTouchEvent) => {

    let finalHeight = 0;

    const handleMove = (moveEvent) => {
      const clientY = isTouchEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;
      let newHeight = startHeight + (startY - clientY);
      newHeight = Math.min(newHeight, window.innerHeight); // Maximum 100vh
      newHeight = Math.max(newHeight, window.innerHeight * 0.15); // Minimum 15vh
      finalHeight = newHeight;
      updateDrawerHeight(newHeight, false);
    };

    const handleEnd = () => {
      // Set the final height
      updateDrawerHeight(finalHeight, true);
      document.removeEventListener(isTouchEvent ? 'touchmove' : 'mousemove', handleMove);
      document.removeEventListener(isTouchEvent ? 'touchend' : 'mouseup', handleEnd);
    };

    document.addEventListener(isTouchEvent ? 'touchmove' : 'mousemove', handleMove);
    document.addEventListener(isTouchEvent ? 'touchend' : 'mouseup', handleEnd);
  }, [updateDrawerHeight]);

  const handleMouseDown = useCallback((event) => {
    const startY = event.clientY;
    const startHeight = drawerRef.current ? window.innerHeight - drawerRef.current.getBoundingClientRect().top : 0;
    handleDrag(startY, startHeight, false);
  }, [handleDrag]);

  const handleTouchStart = useCallback((event) => {
    const touchY = event.touches[0].clientY;
    const startHeight = drawerRef.current ? window.innerHeight - drawerRef.current.getBoundingClientRect().top : 0;
    handleDrag(touchY, startHeight, true);
  }, [handleDrag]);

  const handleClose = useCallback(() => {
    setDrawerHeight('0vh'); // Close the drawer
    // remove the map layers
    setTimeout(() => setOpen(false), theme.transitions.duration.leavingScreen); // Delay the close to allow animation
    if (map && map.current) {
      // remove the vehicle and trip-polyline layers
      if (map.current.getLayer('vehicles')) {
        map.current.removeLayer('vehicles');
        map.current.removeSource('vehicles');
      }
      if (map.current.getLayer('trip-polyline')) {
        map.current.removeLayer('trip-polyline');
        map.current.removeSource('trip-polyline');
      }
      if (map.current.getLayer('planView')) {
        map.current.getSource('planView').setData({
          type: 'FeatureCollection',
          features: []
        });
      }
      resetStops(map);
    }
    navigate({ to: "/" });
  }, [navigate, theme.transitions.duration.leavingScreen]);


  return (
    <SwipeableDrawer
      anchor="bottom"
      open={open}
      hideBackdrop={true}
      onClose={handleClose}
      onOpen={() => {
        setOpen(true)
        // clean up the layers
        if (map && map.current) {
          // remove the vehicle and trip-polyline layers
          if (map.current.getLayer('vehicles')) {
            map.current.removeLayer('vehicles');
            map.current.removeSource('vehicles');
          }
          if (map.current.getLayer('trip-polyline')) {
            map.current.removeLayer('trip-polyline');
            map.current.removeSource('trip-polyline');
          }
          if (map.current.getLayer('planView')) {
            map.current.getSource('planView').setData({
              type: 'FeatureCollection',
              features: []
            });
          }
          resetStops(map);
        }
      }}
      PaperProps={{
        ref: drawerRef,
        sx: {
          transition: theme.transitions.create('height', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          height: drawerHeight,
          maxHeight: '100%',
          overflow: 'visible',
          paddingBottom: '40px',
        }
      }}
      sx={{
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <PullerBackground onMouseDown={handleMouseDown} onTouchStart={handleTouchStart} >
      <Puller/>
      </PullerBackground>
      <Box
        sx={{ width: 'auto', py: 2, overflowY: 'auto' }}
        className={className}
      >
        {children}
      </Box>
    </SwipeableDrawer>
  );
};

export default BottomSheetPadded;
