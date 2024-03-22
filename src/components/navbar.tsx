// Navbar.js
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import RouteIcon from '@mui/icons-material/Route';
import InfoIcon from '@mui/icons-material/Info';
import MenuIcon from '@mui/icons-material/Menu';
import BookOnlineIcon from '@mui/icons-material/BookOnline';

export default function Navbar({ onRoutesClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const handleNavigationChange = (_event: unknown, newValue: string) => {
    if (newValue === '/') {
      // If 'Routes' is clicked, navigate and toggle the bottom sheet
      if (currentPath !== '/') {
        navigate(newValue);
      }
      onRoutesClick();
    } else {
      // For other navigation, use the navigate function
      navigate(newValue);
    }
  };

  return (
    <BottomNavigation
      value={currentPath}
      onChange={handleNavigationChange}
      showLabels
      style={{ position: 'fixed', bottom: 0, width: '100%', zIndex: 1000000 }}
    >
      <BottomNavigationAction label="Info" value="/info" icon={<InfoIcon />} />
      <BottomNavigationAction label="Tickets" value="/tickets" icon={<BookOnlineIcon />} disabled style={{ opacity: 0.5 }} />
      <BottomNavigationAction label="Routes" value="/" icon={<RouteIcon />} />
      <BottomNavigationAction label="More" value="/settings" icon={<MenuIcon />} />
    </BottomNavigation>
  );
}
