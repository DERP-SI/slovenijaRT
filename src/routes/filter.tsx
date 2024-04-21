import { createFileRoute, useNavigate } from "@tanstack/react-router";
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import DirectionsBikeIcon from '@mui/icons-material/DirectionsBike';
import LocalParkingIcon from '@mui/icons-material/LocalParking';
import { useContext, useEffect, useState } from "react";
import { MapRenderContext } from "src/contexts/MapRenderContext";
import { useTranslation } from "react-i18next";
import BottomSheetPadded from "src/components/BottomSheetPadded";
import { List, ListItem, ListItemIcon, ListItemText, Divider, Box, Checkbox, Typography } from "@mui/material";

export const Route = createFileRoute("/filter")({
    component: FilterComponent,
});

function FilterComponent() {
  const { map, mapRef } = useContext(MapRenderContext);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const localStorageKey = 'mapFilterOptions';

  // Define group-specific handlers
  const publicTransportHandler = (id, isOn) => {
    // affects layers: stops-circles, stops-underlaid-circles based on agency
    id = id.toLowerCase();
    console.log(`Public transport (${id}) was turned ${isOn ? 'ON' : 'OFF'}`);
    console.log(map?.current?.getLayer(`stops-circles-${id}`));
    console.log(map?.current?.getLayer(`stops-symbol-${id}`));
    map?.current?.getLayer(`stops-circles-${id}`)?.setLayoutProperty('visibility', isOn ? 'visible' : 'none');
    map?.current?.getLayer(`stops-symbol-${id}`)?.setLayoutProperty('visibility', isOn ? 'visible' : 'none');
    // force redraw
    map?.current?.redraw();

  };

  const micromobilityHandler = (id, isOn) => {
    console.log(`Micromobility (${id}) was turned ${isOn ? 'ON' : 'OFF'}`);
    // Implement specific logic for micromobility toggles
    // get all layers
    const layers = map?.current?.getStyle().layers;
    // filter layers by id
    const filteredLayers = layers.filter(layer => layer.id.includes(id));
    // set visibility for each layer
    filteredLayers.forEach(layer => {
      map?.current?.setLayoutProperty(layer.id, 'visibility', isOn ? 'visible' : 'none');
      map?.current?.redraw();
    });
  };

  const parkingHandler = (id, isOn) => {
    console.log(`Parking (${id}) was turned ${isOn ? 'ON' : 'OFF'}`);
    // affects: parkings-circles, parkings-details 
    map?.current?.getLayer(`parkings-circles`)?.setLayoutProperty('visibility', isOn ? 'visible' : 'none');
    map?.current?.getLayer(`parkings-details`)?.setLayoutProperty('visibility', isOn ? 'visible' : 'none');
    // force redraw
    map?.current?.redraw();
  };

  const options = [
    {
      name: t('Public transport'),
      icon: <DirectionsBusIcon />,
      options: [
        { name: "LPP (Ljubljanski potniški promet)", id: "LPP" },
        { name: "IJPP (Integrirani javni potniški promet)", id: "IJPP" },
        { name: "Marprom", id: "MARPROM" },
      ],
      handler: publicTransportHandler,
    },
    {
      name: t('Micromobility'),
      icon: <DirectionsBikeIcon />,
      options: [
        { name: "Bicikelj", id: "jcdecaux_ljubljana" },
        { name: "MBajk", id: "jcdecaux_maribor" },
        { name: "Nomago Bikes", id: "nextbike" },
        { name: "SCBikes", id: "scbikes" },
        { name: "Avant2Go", id: "avant2go" },
        { name: "Share'ngo", id: "sharengo" },
        { name: "GreenGo", id: "greengo" },
        { name: "Kvik", id: "kvik" },
      ],
      handler: micromobilityHandler,
    },
    {
      name: t('Parking'),
      icon: <LocalParkingIcon />,
      options: [{ name: "Parkirišča", id: "parking" }],
      handler: parkingHandler,
    },
  ];

  const [checkedOptions, setCheckedOptions] = useState({});

  // Load state from local storage
  useEffect(() => {
    const savedState = localStorage.getItem(localStorageKey);
    if (savedState) {
      setCheckedOptions(JSON.parse(savedState));
    } else {
      const initialState = {};
      options.forEach(group => {
        group.options.forEach(option => {
          initialState[option.id] = true; // All checkboxes checked by default
        });
      });
      setCheckedOptions(initialState);
    }
  }, []);

  const handleToggle = (option, group) => {
    const isCurrentlyChecked = !!checkedOptions[option.id]; // Determine if it's checked

    setCheckedOptions((prev) => {
      const updated = { ...prev, [option.id]: !isCurrentlyChecked }; // Toggle
      localStorage.setItem(localStorageKey, JSON.stringify(updated)); // Persist to local storage

      const isTurnedOn = !isCurrentlyChecked;

      // Call the group-specific handler
      if (group.handler) {
        group.handler(option.id, isTurnedOn);
      }

      return updated;
    });
  };

  return (
    <BottomSheetPadded>
      <Box sx={{ padding: 2 }}>
        <List disablePadding>
          <ListItem>
            <Typography variant="h5">{t('Filter options')}</Typography>
          </ListItem>
          <Divider />
          {options.map((group, groupIndex) => (
            <div key={groupIndex}>
              <ListItem>
                <ListItemIcon>{group.icon}</ListItemIcon>
                <ListItemText primary={<Typography variant="h6">{group.name}</Typography>} />
              </ListItem>
              {group.options.map((option, optionIndex) => (
                <ListItem
                  key={optionIndex}
                  button
                  onClick={() => handleToggle(option, group)}
                >
                  <Checkbox
                    edge="start"
                    checked={!!checkedOptions[option.id]} // Determine checked status
                    tabIndex={-1}
                    disableRipple
                  />
                  <ListItemText primary={option.name} />
                </ListItem>
              ))}
              {groupIndex < options.length - 1 && <Divider />}
            </div>
          ))}
        </List>
      </Box>
    </BottomSheetPadded>
  );
}

export default FilterComponent;
