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
  const theme = useTheme();
  const [open, setOpen] = useState(true);

  const drawerRef = useRef<HTMLDivElement>(null);
  const { map, mapRef } = useContext(MapRenderContext);

  // RESIZING SHIT

  const [height, setHeight] = useState(200)
  const [isResizing, setIsResizing] = useState(false)
  const lastY = useRef<number | null>(null)

  const enableResize = useCallback(() => {
    setIsResizing(true)
    document.addEventListener('mousemove', resize)
  }, [setIsResizing])

  const disableResize = useCallback(() => {
    setIsResizing(false)
    lastY.current = null
    document.removeEventListener('mousemove', resize)
  }, [setIsResizing])


  function resize(e: MouseEvent) {
      if (!lastY.current) {
        console.log('setting lastY', e.clientY)
        lastY.current = e.clientY
        return
      }

      const delta = e.clientY - lastY.current!
      setHeight((h) => h - delta)
      lastY.current = e.clientY
    }

  // Bind events
  useEffect(() => {
    document.addEventListener('mousedown', enableResize);
    document.addEventListener('mouseup', disableResize)
    return () => {
      document.removeEventListener('mousedown', disableResize);
      document.removeEventListener('mouseup', disableResize)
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
        map?.current.removeLayer(layer.id);
        // remove source with the same id
        map?.current.removeSource(layer.id);
      }
    });
    let cleanable_sources = ['planView', 'planVehicleLocations']
    cleanable_sources.forEach((source) => {
      if (map?.current.getSource(source)) {
        map?.current.getSource(source).setData({
          type: 'FeatureCollection',
          features: []
        });
      }
    });
  }

  // Make the map clickable behind the drawer

  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length) {
          document.querySelectorAll('div[role="presentation"]').forEach(backdrop => {
            // if it has the id 'speedDialLookup' then don't set the position to unset
            if (backdrop.id === 'speedDialLookup') return;
            backdrop.style.position = 'unset';
          });
        }
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);


  return (
    <Drawer
      anchor="bottom"
      open={open}
      hideBackdrop
      onClose={() => {
        // set map height to 100vh
        //console.log('setting map height to 100vh')
        console.log('Going back')
        setOpen(false)
        // navigate to /
        navigate({
          to: '/',
        });
      }}
      PaperProps={{
        ref: drawerRef,
        sx: {
          transition: theme.transitions.create('height'),
          height: height,
          overflow: 'visible',
          paddingBottom: '40px',
        }
      }}
      sx={{ display: 'flex', flexDirection: 'column' }}
    >
      <PullerBackground>
        <Puller />
      </PullerBackground>
      <Box sx={{ width: 'auto', py: 2, overflowY: 'auto' }} className={className}>
        {children}
      </Box>
    </Drawer>
  );
};

export default BottomSheetPadded;
