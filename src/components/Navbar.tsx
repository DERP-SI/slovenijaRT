import BookOnlineIcon from "@mui/icons-material/BookOnline";
import InfoIcon from "@mui/icons-material/Info";
import MenuIcon from "@mui/icons-material/Menu";
import RouteIcon from "@mui/icons-material/Route";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import React from "react";

const Navbar: React.FC = () => {
    const router = useRouterState();
    const navigate = useNavigate();

    const handleNavigationChange = (_: unknown, newValue: string) => {
        navigate({ to: newValue });
    };

    return (
        <BottomNavigation
            showLabels
            value={router.location.pathname}
            onChange={handleNavigationChange}
            style={{
                position: "fixed",
                bottom: 0,
                width: "100%",
                zIndex: 1000000,
            }}
        >
            <BottomNavigationAction
                label="Info"
                value="/info"
                icon={<InfoIcon />}
            />
            <BottomNavigationAction
                label="Tickets"
                value="/tickets"
                icon={<BookOnlineIcon />}
                disabled
                style={{ opacity: 0.5 }}
            />
            <BottomNavigationAction
                label="Routes"
                value="/"
                icon={<RouteIcon />}
            />
            <BottomNavigationAction
                label="More"
                value="/settings"
                icon={<MenuIcon />}
            />
        </BottomNavigation>
    );
};

export default Navbar;
