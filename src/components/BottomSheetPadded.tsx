import React, { useState, useRef, useEffect, useCallback, useContext } from 'react';
import { Drawer, Box, useTheme } from '@mui/material';
import { styled } from '@mui/system';
import { useNavigate } from '@tanstack/react-router';
import { MapRenderContext } from 'src/contexts/MapRenderContext';

// Styled component creation function
const createStyledBox = (styleFn) => styled(Box)(({ theme }) => styleFn(theme));

// Puller and background styles
const Puller = createStyledBox((theme) => ({
  width: '10vw',
  height: 6,
  borderRadius: 3,
  position: 'absolute',
  top: theme.spacing(1),
  left: 'calc(50% - 5vw)',
  cursor: 'ns-resize',
  zIndex: 1200,
  backgroundColor: theme.palette.mode === 'light' ? '#ccc' : '#444',
  '&:hover': {
    backgroundColor: theme.palette.mode === 'light' ? '#b0b0b0' : '#555',
  },
}));

const PullerBackground = createStyledBox((theme) => ({
  width: '100%',
  height: 20,
  position: 'absolute',
  top: 0,
  left: 0,
  zIndex: 1100,
  backgroundColor: theme.palette.mode === 'light' ? 'rgba(255, 255, 255, 1)' : 'rgba(0, 0, 0, 1)',
}));

const BottomSheetPadded = ({ children, className }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { map, mapRef } = useContext(MapRenderContext);

  const [open, setOpen] = useState(true);
  const [drawerHeight, setDrawerHeight] = useState(`${window.innerHeight / 2}px`);
  const drawerRef = useRef();

  const adjustMapHeight = useCallback((newHeight) => {
    mapRef.current.style.height = `calc(100vh - ${newHeight}px - env(safe-area-inset-bottom) - 56px)`;
    map.current?.resize();
  }, [map, mapRef]);

  const updateDrawerHeight = useCallback((height, isFinal) => {
    const minHeight = 0.1 * window.innerHeight;
    let heightSafeArea = window.getComputedStyle(document.documentElement).getPropertyValue("--sat");

    // "\\d+"
    heightSafeArea = parseInt(heightSafeArea.match(/\d+/));
    const closestHeight = [minHeight, 0.2 * window.innerHeight, 0.5 * window.innerHeight, (window.innerHeight - heightSafeArea)].reduce(
      (prev, curr) => Math.abs(curr - height) < Math.abs(prev - height) ? curr : prev
    );

    console.log(
      'height:', height,
      'isFinal:', isFinal,
      'closestHeight:', closestHeight,
      'minHeight:', minHeight
    );
    console.log('heightSafeArea:', heightSafeArea);

    if (isFinal && closestHeight <= minHeight) {
      setOpen(false);
      setDrawerHeight(0);
      cleanUpMap();
      navigate({ to: '/' });
    } else if (isFinal && closestHeight === window.innerHeight) {
      setDrawerHeight(`${window.innerHeight - 56 - heightSafeArea}px`);
    } else {
      setDrawerHeight(`${closestHeight - heightSafeArea}px`);
      adjustMapHeight(closestHeight);
    }
  }, [adjustMapHeight, navigate]);

  const handleDrag = useCallback((startY, startHeight, isTouchEvent) => {
    const eventType = isTouchEvent ? 'touchmove' : 'mousemove';
    const endEventType = isTouchEvent ? 'touchend' : 'mouseup';
    let height = startHeight;

    const handleMove = (event) => {
      const clientY = isTouchEvent ? event.touches[0].clientY : event.clientY;
      height = window.innerHeight - clientY;
      console.log('height:', height,
                  'window.innerHeight:', window.innerHeight,
                  'clientY:', clientY);
      setDrawerHeight(`${Math.max(height, 0)}px`);
      adjustMapHeight(height);
    };

    const handleEnd = () => {
      updateDrawerHeight(height, true);
      document.removeEventListener(eventType, handleMove);
      document.removeEventListener(endEventType, handleEnd);
    };

    document.addEventListener(eventType, handleMove);
    document.addEventListener(endEventType, handleEnd);
  }, [adjustMapHeight, updateDrawerHeight]);

  useEffect(() => {
    // Set drawer height on open/close
    adjustMapHeight(parseInt(drawerHeight, 10));
  }, [adjustMapHeight, drawerHeight]);

  const cleanUpMap = useCallback(() => {
    if (!map.current?.getStyle()) return;

    const removableLayers = [];
    removableLayers.forEach((layer) => {
      if (map.current.getLayer(layer)) {
        map.current.removeLayer(layer);
        map.current.removeSource(layer);
      }
    });
    const cleanable_sources = ['planView', 'planVehicleLocations', 'tripPolyline', 'vehicles']
    cleanable_sources.forEach((source) => {
      if (map?.current.getSource(source)) {
        console.log('cleaning source:', source);
        map?.current.getSource(source).setData({
          type: 'FeatureCollection',
          features: []
        });
      } else {
        console.log('source not found:', source);
      }
    });
  }, [map]);

  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length) {
          document.querySelectorAll('div[role="presentation"]').forEach((backdrop) => {
            if (backdrop.id !== 'speedDialLookup') {
              backdrop.style.position = 'unset';
            }
          });
        }
      });
    });
    cleanUpMap();
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <Drawer
      anchor="bottom"
      open={open}
      hideBackdrop
      
      onClose={() => {
        setOpen(false);
        cleanUpMap();
        navigate({ to: '/' });
      }}
      PaperProps={{
        ref: drawerRef,
        sx: {
          transition: theme.transitions.create('height'),
          height: drawerHeight,
          overflow: 'visible',
          paddingBottom: '56px',
        },
      }}
    >
      <PullerBackground 
        onMouseDown={(e) => handleDrag(e.clientY, window.innerHeight - drawerRef.current.getBoundingClientRect().top, false)} 
        onTouchStart={(e) => handleDrag(e.touches[0].clientY, window.innerHeight - drawerRef.current.getBoundingClientRect().top, true)}
      >
        <Puller />
      </PullerBackground>
      <Box sx={{ py: 2, overflowY: 'auto' }} className={className}>
        {children}
      </Box>
    </Drawer>
  );
};

export default BottomSheetPadded;
