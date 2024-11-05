import { useTheme } from '@emotion/react';
import { Box } from '@mui/material';
import { styled } from '@mui/system';
import { useNavigate } from '@tanstack/react-router';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { MapRenderContext } from 'src/contexts/MapRenderContext';

// Styled component creation function
const createStyledBox = (styleFn) => styled(Box)(({ theme }) => styleFn(theme));



const BottomSheetPadded = ({ children }) => {
  const navigate = useNavigate();
  const { map, mapRef } = useContext(MapRenderContext);
  const theme = useTheme()

  const adjustMapHeight = useCallback((height) => {
    if (!mapRef || !mapRef.current) return
    mapRef!.current!.style.height = `calc(100% - ${height}vh)`;
    map!.current!.resize()
  }, [map, mapRef]);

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
    setHeight((h) => {
      let nh = h - (delta / window.innerHeight) * 100;
      // When under 10 %, snap to 0
      if (nh < 10)
        nh = 0
      // adjustMapHeight(`${Math.min(100, nh)}vh`);
      const maxHeight = (window.innerHeight - 56) / window.innerHeight * 100
      return Math.min(maxHeight, nh)
    })
  }

  useEffect(() => {
    adjustMapHeight(height)
  }, [map, mapRef, height]);

  // Dismissed by swiping all the way down
  useEffect(() => {
    if (height == 0) {
      // adjustMapHeight(0)
      cleanUpMap();
      navigate({
        to: '/',
      });
    }
  }, [height])

  // On open set map height accordingly
  useEffect(() => {
    setHeight(50)
    // adjustMapHeight(50);
    return () => {
      setHeight(0)
      adjustMapHeight(0);
    }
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
    if (mapRef && mapRef.current)
      mapRef.current.style.pointerEvents = ''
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
        height: 'calc(' + height + '%)',
        background: 'white',
        zIndex: 3,
        display: "flex",
        flexDirection: "column"
      }}
    >
      <div ref={pullerRef} style={{
        width: '100%',
        boxSizing: 'border-box',
        padding: 10,
        zIndex: 1100,
        backgroundColor: theme.palette.mode === 'light' ? 'rgba(255, 255, 255, 1)' : 'rgba(0, 0, 0, 1)',
        '&:hover': {
            backgroundColor: theme.palette.mode === 'light' ? '#b0b0b0' : '#555',
          },
      }}>
        <div style={{

          width: '10vw',
          height: 6,
          borderRadius: 3,
          margin: '0 auto',
          // position: 'absolute',
          // top: theme.spacing(1),
          // left: 'calc(50% - 5vw)',
          cursor: 'ns-resize',
          zIndex: 1200,
          backgroundColor: theme.palette.mode === 'light' ? '#ccc' : '#444',
          
        }}>
        </div>
      </div>
      <Box sx={{ py: 2, overflowY: 'auto' }}>
        {children}
      </Box>
    </div>
  );
};

export default BottomSheetPadded;
