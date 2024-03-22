import Button from "@mui/material/Button";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import TextField from "@mui/material/TextField";
import { useState } from "react";

const LocationSelectionComponent = ({
  onLocationSelect,
  useCurrentLocation,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const handleSearchChange = async (event) => {
    const query = event.target.value;
    setSearchQuery(query);

    if (query.length > 1) {
      const response = await fetch(
        `http://pelias.mirinda.ts.pirnet.si/v1/search?text=${encodeURIComponent(
          query
        )}`
      );
      const data = await response.json();
      setSearchResults(data.features || []);
    } else {
      setSearchResults([]);
    }
  };

  return (
    <div>
      <TextField
        label="Search Location"
        variant="outlined"
        fullWidth
        margin="normal"
        value={searchQuery}
        onChange={handleSearchChange}
      />
      <List>
        {searchResults.map((result, index) => (
          <ListItem
            button
            key={index}
            onClick={() => onLocationSelect(result.properties.label)}
          >
            <ListItemText
              primary={result.properties.label}
              secondary={
                result.properties.street
                  ? result.properties.street +
                    " " +
                    result.properties.housenumber
                  : ""
              }
            />
          </ListItem>
        ))}
      </List>
      <Button
        variant="contained"
        onClick={useCurrentLocation}
        style={{ marginTop: "10px" }}
      >
        Use Current Location
      </Button>
      <Button
        variant="outlined"
        onClick={onClose}
        style={{ marginTop: "10px" }}
      >
        Close
      </Button>
    </div>
  );
};

export default LocationSelectionComponent;
