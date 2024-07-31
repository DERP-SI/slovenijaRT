import React, { useState, useRef, useContext, useEffect, useCallback } from 'react';
import { Drawer, Box, useTheme } from '@mui/material';
import { styled } from '@mui/system';
import { useNavigate } from '@tanstack/react-router';
import { MapRenderContext } from 'src/contexts/MapRenderContext';

// Styled components
const createStyledBox = (styleFn) => styled(Box)(({ theme }) => styleFn(theme));

const Puller = createStyledBox((theme) => ({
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

const PullerBackground = createStyledBox((theme) => ({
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


const BottomSheetPadded: React.FC<BottomSheetPaddedProps> = ({ children, className }) => {
  const navigate = useNavigate();

  const { map, mapRef } = useContext(MapRenderContext);
  const bottomSheetRef = useRef<Element>();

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
      return Math.min(100, nh)
    })
  }

  // TODO: WHY DOESN'T THIS RUN?????
  useEffect(() => {
    console.debug("height", height)
    if (height == 0) {
      navigate({
        to: '/',
      });
    }
  }, [setHeight])

  // Bind events

  const [isResizing, setIsResizing] = useState(false)

  const enableResize = useCallback(() => {
    setIsResizing(true)
    document.addEventListener('mousemove', resize)
    document.addEventListener('touchmove', resize)
  }, [setIsResizing])

  const disableResize = useCallback(() => {
    setIsResizing(false)
    lastY.current = null
    document.removeEventListener('mousemove', resize)
    document.removeEventListener('touchmove', resize)
  }, [setIsResizing])

  useEffect(() => {
    bottomSheetRef.current?.addEventListener('mousedown', enableResize);
    bottomSheetRef.current?.addEventListener('touchstart', enableResize);
    document.addEventListener('mouseup', disableResize)
    document.addEventListener('touchend', disableResize)
    return () => {
      disableResize() 
      bottomSheetRef.current?.removeEventListener('mousedown', disableResize);
      bottomSheetRef.current?.removeEventListener('touchstart', disableResize);
      document.removeEventListener('mouseup', disableResize)
      document.removeEventListener('touchend', disableResize)
    }
  }, [])


  // When drawer opens, clean up the map
  // TODO: move this somewhere more sensible or just manage map state properly

  useEffect(() => {
    cleanUpMap()
  }, []);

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
    let cleanable_sources = ['planView', 'planVehicleLocations']
    cleanable_sources.forEach((source) => {
      if (map?.current!.getSource(source)) {
        map.current.getSource(source).setData({
          type: 'FeatureCollection',
          features: []
        });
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
      <PullerBackground>
        <Puller />
      </PullerBackground>
      <Box sx={{ width: 'auto', py: 2, overflowY: 'auto' }} className={className}>
        {children}
      </Box>
    </div>
  );
};

export default BottomSheetPadded;
