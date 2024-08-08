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
    console.log('newHeight:', newHeight);
    mapRef.current.style.height = `calc(100vh - ${newHeight} - env(safe-area-inset-bottom) ${['0vh', '0px'].includes(newHeight) ? ' - 56px' : ''})`;
    map.current?.resize();
  }, [map, mapRef]);


  // const updateDrawerHeight = useCallback((height, isFinal) => {
  //   const minHeight = 0.1 * window.innerHeight;
  //   let heightSafeArea = window.getComputedStyle(document.documentElement).getPropertyValue("--sat");

  //   // "\\d+"
  //   heightSafeArea = parseInt(heightSafeArea.match(/\d+/));
  //   const closestHeight = [minHeight, 0.2 * window.innerHeight, 0.5 * window.innerHeight, (window.innerHeight - heightSafeArea)].reduce(
  //     (prev, curr) => Math.abs(curr - height) < Math.abs(prev - height) ? curr : prev
  //   );

  //   console.log(
  //     'height:', height,
  //     'isFinal:', isFinal,
  //     'closestHeight:', closestHeight,
  //     'minHeight:', minHeight
  //   );
  //   console.log('heightSafeArea:', heightSafeArea);

  //   if (isFinal && closestHeight <= minHeight) {
  //     setOpen(false);
  //     setDrawerHeight(0);
  //     cleanUpMap();
  //     navigate({ to: '/' });
  //   } else if (isFinal && closestHeight === window.innerHeight) {
  //     setDrawerHeight(`${window.innerHeight - 56 - heightSafeArea}px`);
  //   } else {
  //     setDrawerHeight(`${closestHeight - heightSafeArea}px`);
  //     adjustMapHeight(closestHeight);
  //   }
  // }, [adjustMapHeight, navigate]);

  // const handleDrag = useCallback((startY, startHeight, isTouchEvent) => {
  //   const eventType = isTouchEvent ? 'touchmove' : 'mousemove';
  //   const endEventType = isTouchEvent ? 'touchend' : 'mouseup';
  //   let height = startHeight;

  //   const handleMove = (event) => {
  //     const clientY = isTouchEvent ? event.touches[0].clientY : event.clientY;
  //     height = window.innerHeight - clientY;
  //     console.log('height:', height,
  //                 'window.innerHeight:', window.innerHeight,
  //                 'clientY:', clientY);
  //     setDrawerHeight(`${Math.max(height, 0)}px`);
  //     adjustMapHeight(height);
  //   };

  //   const handleEnd = () => {
  //     updateDrawerHeight(height, true);
  //     document.removeEventListener(eventType, handleMove);
  //     document.removeEventListener(endEventType, handleEnd);
  //   };

  //   document.addEventListener(eventType, handleMove);
  //   document.addEventListener(endEventType, handleEnd);
  // }, [adjustMapHeight, updateDrawerHeight]);


  const bottomSheetRef = useRef<Element>();
  const pullerRef = useRef<Element>();

  // RESIZING SHIT

  const [height, setHeight] = useState(50)
  const lastY = useRef<number | null>(null)

  function resize(e: MouseEvent | TouchEvent) {
    let clientY = e instanceof MouseEvent ? e.clientY : e.touches[0].clientY;
    if (!lastY.current) {
      lastY.current = clientY
      return
    }

    const delta = clientY - lastY.current!
    lastY.current = clientY

    // Set new height based on the current height
    setHeight((h) =>{
      let nh = h - (delta / window.innerHeight)*100;
      // When under 10 %, snap to 0
      if (nh < 10)
        nh = 0;
      adjustMapHeight(`${Math.min(100, nh)}vh`);
      return Math.min(100, nh)
    })
  }

  // TODO: WHY DOESN'T THIS RUN?????
  useEffect(() => {
    console.debug("height", height)
    if (height == 0) {
      cleanUpMap();
      navigate({
        to: '/',
      });
    }
  }, [height])

  // On open set map height accordingly
  useEffect(() => {
    let newHeight = '50vh'
    mapRef.current.style.height = `calc(100vh - ${newHeight} - env(safe-area-inset-bottom) ${['0vh', '0px'].includes(newHeight) ? ' - 56px' : ''})`;
    map.current?.resize();
  }, []);

  // Bind events

  const [isResizing, setIsResizing] = useState(false)

  const enableResize = useCallback(() => {
    setIsResizing(true)
    document.addEventListener('mousemove', resize)
    document.addEventListener('touchmove', resize)
    // Disabling mouse events on the map makes the resize lag less
    mapRef!.current!.style.pointerEvents = 'none'
  }, [setIsResizing])

  const disableResize = useCallback(() => {
    setIsResizing(false)
    lastY.current = null
    document.removeEventListener('mousemove', resize)
    document.removeEventListener('touchmove', resize)
    mapRef!.current!.style.pointerEvents = ''
  }, [setIsResizing])

  useEffect(() => {
    pullerRef.current?.addEventListener('mousedown', enableResize);
    pullerRef.current?.addEventListener('touchstart', enableResize);
    document.addEventListener('mouseup', disableResize)
    document.addEventListener('touchend', disableResize)
    return () => {
      disableResize() 
      pullerRef.current?.removeEventListener('mousedown', disableResize);
      pullerRef.current?.removeEventListener('touchstart', disableResize);
      document.removeEventListener('mouseup', disableResize)
      document.removeEventListener('touchend', disableResize)
    }
  }, [])


  // When drawer opens, clean up the map
  // TODO: move this somewhere more sensible or just manage map state properly

  // useEffect(() => {
  //   // Set drawer height on open/close
  //   adjustMapHeight(parseInt(drawerHeight, 10));
  // }, [adjustMapHeight, drawerHeight]);


  const cleanUpMap = () => {
    if (!map || !map.current || !map.current.getStyle()) return;
    let cleanable_layers = ['trip-polyline', 'vehicles']
    map?.current.getStyle().layers.forEach((layer) => {
      //console.log('layer', layer.id);
      if (cleanable_layers.includes(layer.id)) {
        //console.log('removing layer', layer.id);
        map?.current!.removeLayer(layer.id);
        // remove source with the same id
        map?.current!.removeSource(layer.id);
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
  }


  return (
    <div
      ref={bottomSheetRef}
      style={{
        position: 'absolute',
        bottom: 56,  // Offset for bottom nav height
        width: '100%',
        height: 'calc(' + height + '% - 56px)',
        background: 'white',
        zIndex: 3,
        display: "flex",
        flexDirection: "column"
      }}
    >
      <PullerBackground ref={pullerRef}>
        <Puller />
      </PullerBackground>
      <Box sx={{ py: 2, overflowY: 'auto' }} className={className}>
        {children}
      </Box>
    </div>
  );
};

export default BottomSheetPadded;
