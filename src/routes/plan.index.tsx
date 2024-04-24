import React, { useEffect, useState, useContext } from "react";
import { createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { DateTime } from "luxon";
import BottomSheetPadded from "src/components/BottomSheetPadded";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useTranslation } from 'react-i18next';

import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import LocationOnIcon from '@mui/icons-material/LocationOn';
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

import DepartureTime from 'src/components/DepartureTime';

import HomeIcon from '@mui/icons-material/Home';
import WorkIcon from '@mui/icons-material/Work';
import SchoolIcon from '@mui/icons-material/School';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import StarIcon from '@mui/icons-material/Star';
import AddLocationAltIcon from '@mui/icons-material/AddLocationAlt';

interface PlanProps {
  mode: string;
  coordinates: string;
}

interface ResultProps {
  latitude: number | null;
  longitude: number | null;
  name: string;
}

interface Time {
  datetime: string | null;
  type: string | null;
}

interface Poi {
  type: string;
  name: string;
  icon: React.ReactNode;
  id: string;
  data: any;
}

export const Route = createFileRoute("/plan/")({
  component: () => <Plan />,
});

function Plan() {
  const { t } = useTranslation();
  const { map } = useContext(MapRenderContext);
  const navigate = useNavigate();
  const state = useRouterState();
  
  const [origin, setOrigin] = useState<ResultProps>({
    latitude: null,
    longitude: null,
    name: t("Select origin"),
  });
  const [destination, setDestination] = useState<ResultProps>({
    latitude: null,
    longitude: null,
    name: t("Select destination"),
  });
  const [departureTime, setDepartureTime] = useState<Time>({
    datetime: DateTime.now({ zone: "Europe/Ljubljana" }).toISO(),
    type: "DEPART",
  });

  const [pois, setPois] = useState<Poi[]>([
    {
      type: "addPoi",
      name: t("Add home"),
      icon: <AddLocationAltIcon />,
      id: "addPoi",
    },
    {
      type: "addPoi",
      name: t("Add work"),
      icon: <AddLocationAltIcon />,
      id: "addPoi",
    },
    {
      type: "addPoi",
      name: t("Add other location"),
      icon: <AddLocationAltIcon />,
      id: "addPoi",
    },
  ]);

  useEffect(() => {
    if (localStorage.getItem("pois")) {
      let localPois = JSON.parse(localStorage.getItem("pois"));
      
      // Ensure the correct icons are set
      localPois.forEach((poi) => {
        switch (poi.icon) {
          case "home":
            poi.icon = <HomeIcon />;
            break;
          case "work":
            poi.icon = <WorkIcon />;
            break;
          case "school":
            poi.icon = <SchoolIcon />;
            break;
          case "workout":
            poi.icon = <FitnessCenterIcon />;
            break;
          default:
            poi.icon = <AddLocationAltIcon />;
            break;
        }
      });

      setPois([...localPois, ...pois]);
    }
  }, []);

  const handleGetLocation = (type) => {
    navigate({
      to: `/plan/select/${type}`,
      state: {
        originData: origin,
        destinationData: destination,
        departureTime,
      },
    });
  };

  const handlePOIClick = (poi) => {
    if (poi.type === "addPoi") {
      navigate({
        to: `/plan/poi`,
      });
    } else if (poi.type === "poi") {
      navigator.geolocation.getCurrentPosition((position) => {
        let coords = position.coords;
        navigate({
          to: `/plan/TRANSIT,WALK/${coords.longitude},${coords.latitude};${poi.data.lon},${poi.data.lat}/${departureTime.datetime}/${departureTime.type}/null`,
        });
      });
    }
  };

  return (
    <BottomSheetPadded>
      <List style={{ padding: 0, width: "100%" }}>
        <ListItem>
          <Typography variant="h6">{t("Where to?")}</Typography>
        </ListItem>
        <ListItem>
          <TextField
            label={
              <div style={{ display: "flex", alignItems: "center" }}>
                <LocationOnIcon />
                {origin.name}
              </div>
            }
            onClick={() => handleGetLocation("origin")}
            variant="outlined"
            fullWidth
          />
        </ListItem>
        <ListItem>
          <TextField
            label={
              <div style={{ display: "flex", alignItems: "center" }}>
                <LocationOnIcon />
                {destination.name}
              </div>
            }
            onClick={() => handleGetLocation("destination")}
            variant="outlined"
            fullWidth
          />
        </ListItem>
        <ListItem>
          <DepartureTime
            value={departureTime}
            onChange={setDepartureTime}
          />
        </ListItem>
        <Divider />
        <ListItem>
          <Typography variant="h6">{t("Points of interest")}</Typography>
        </ListItem>
        <ListItem sx={{ width: "100%", overflowX: "auto" }}>
          <Stack direction="row" spacing={1}>
            {pois.map((poi, index) => (
              <Chip
                key={index}
                label={poi.name}
                icon={poi.icon}
                onClick={() => handlePOIClick(poi)}
              />
            ))}
          </Stack>
        </ListItem>
      </List>
    </BottomSheetPadded>
  );
}

export default Plan;
