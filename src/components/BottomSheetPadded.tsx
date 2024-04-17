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
  const [drawerHeight, setDrawerHeight] = useState('50vh');
  const drawerRef = useRef<HTMLDivElement>(null);
  const { map, mapRef } = useContext(MapRenderContext);

  const adjustMapAndView = useCallback((newHeight: number) => {
    const mapRefStyle = mapRef.current.style;
    mapRefStyle.height = `calc(100vh - ${newHeight}px)`;
    map.current.resize();
  }, []);

  useEffect(() => {
    console.log('open', open);
    if (!open) {
      console.log('open setting map height to 100vh')
      adjustMapAndView(0);
    } else {
      console.log('open setting map height to 50vh')
      adjustMapAndView(parseInt(drawerHeight === '50vh' ? window.innerHeight / 2 : drawerHeight));
    }
  }, [open]);

  const updateDrawerHeight = useCallback((newHeight: number, isFinal: boolean) => {
    if (!isFinal) {
      console.log('newHeight', newHeight);
      setDrawerHeight(`${newHeight}px`);
      adjustMapAndView(newHeight);
      return;
    }
    // Define explicit thresholds with a lower minimum height
    const minThreshold = 100; // Minimum height to trigger close
    const thresholds = [minThreshold, 0.15 * window.innerHeight, 0.5 * window.innerHeight, window.innerHeight];
    const closestHeight = thresholds.reduce((prev, curr) => Math.abs(curr - newHeight) < Math.abs(prev - newHeight) ? curr : prev);
  
    console.log('closestHeight', closestHeight);
    if (closestHeight >= window.innerHeight) {
      setDrawerHeight('100vh');
      adjustMapAndView(0);
    } else if (closestHeight <= minThreshold) {
      setDrawerHeight('0');
      adjustMapAndView(window.innerHeight);
      setOpen(false);
      navigate({
        to: '/',
      });
    } else {
      setDrawerHeight(`${closestHeight}px`);
      adjustMapAndView(closestHeight);
    }
  }, [adjustMapAndView]);
  

  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length) {
          document.querySelectorAll('div[role="presentation"]').forEach(backdrop => {
            backdrop.style.position = 'unset';
          });
        }
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const handleDrag = useCallback((startY, startHeight, isTouchEvent) => {
    const handleMove = (moveEvent) => {
      const clientY = isTouchEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;
      const newHeight = Math.min(Math.max(startHeight + (startY - clientY), window.innerHeight * 0.15), window.innerHeight);
      updateDrawerHeight(newHeight, false);
    };
    const handleEnd = () => {
      updateDrawerHeight(startHeight, true);
      document.removeEventListener(isTouchEvent ? 'touchmove' : 'mousemove', handleMove);
      document.removeEventListener(isTouchEvent ? 'touchend' : 'mouseup', handleEnd);
    };
    document.addEventListener(isTouchEvent ? 'touchmove' : 'mousemove', handleMove);
    document.addEventListener(isTouchEvent ? 'touchend' : 'mouseup', handleEnd);
  }, [updateDrawerHeight]);

  return (
    <Drawer
      anchor="bottom"
      open={open}
      hideBackdrop
      onClose={() => {
        // set map height to 100vh
        console.log('setting map height to 100vh')
        adjustMapAndView(0);
        setOpen(false)
        // navigate to /
        navigate({
          to: '/',
        });
      }}
      onOpen={() => {
        setOpen(true)
        // set map height to 50vh
        console.log('setting map height to 50vh')
        adjustMapAndView(window.innerHeight / 2);
      }}
      PaperProps={{
        ref: drawerRef,
        sx: {
          transition: theme.transitions.create('height'),
          height: drawerHeight,
          maxHeight: '100%',
          overflow: 'visible',
          paddingBottom: '40px',
        }
      }}
      sx={{ display: 'flex', flexDirection: 'column' }}
    >
      <PullerBackground onMouseDown={(e) => handleDrag(e.clientY, window.innerHeight - drawerRef.current.getBoundingClientRect().top, false)} onTouchStart={(e) => handleDrag(e.touches[0].clientY, window.innerHeight - drawerRef.current.getBoundingClientRect().top, true)}>
        <Puller />
      </PullerBackground>
      <Box sx={{ width: 'auto', py: 2, overflowY: 'auto' }} className={className}>
        {children}
      </Box>
    </Drawer>
  );
};

export default BottomSheetPadded;
