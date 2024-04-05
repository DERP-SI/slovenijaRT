import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";


import { StopDetails, StopType } from "src/generated/brezavta/requests";

import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";


import { FormControl, Input, InputAdornment, ListItemButton, ListItemIcon } from "@mui/material";
import { useNavigate } from "@tanstack/react-router";
import { Page } from "src/components/Page";


export const Route = createFileRoute("/search")({
  component: PickerScreen,
});

import SearchIcon from '@mui/icons-material/Search';
import PinDrop from "@mui/icons-material/PinDrop";
import { getIconForStop } from "src/components/stop_parts";


// TODO: Implement callbacks
const callback = () => { };

function PickerScreen() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const [results, setResults] = useState<StopDetails[]>([]);

  // const [data, error] = useGeocodingServiceSearchGeocodingSearchGet({
  //   string: search,
  // })


  // useEffect(() => {
  //   if (data) {
  //     setResults(data);
  //   } else {
  //     setResults([]);

  //   }
  // }, [data]);

  // Temporary results for testing
  useEffect(() => {
    setResults(
      [1, 2, 3, 4, 5].map(
        i => ({
          gtfs_id: i.toString(),
          name: `Stop ${i}`,
          type: StopType.BUS,
        } as StopDetails
        )
      )
    );
  }, [search]);

  return (<Page>

    <FormControl
      fullWidth
    >
      <Input
        placeholder="Search..."
        id="input-with-icon-adornment"
        startAdornment={
          <InputAdornment position="start">
            <SearchIcon />
          </InputAdornment>
        }
        style={{
          paddingTop: 10,
          paddingBottom: 10,
          paddingLeft: 5,
          paddingRight: 5,
          fontSize: 20,
        }}
        onInput={(e) => {
          setSearch((e.target as HTMLInputElement).value);
        }}
      />
    </FormControl>
    <List style={{ padding: 0, width: '100%' }}>
      {
        // If the search field is empty:
        (search == '') ? (

          // If there's a callback, show the option to pick from map
          (callback) && (
            <ListItem>
              <ListItemIcon><PinDrop /></ListItemIcon>
              <ListItemText primary="Pick from map" />
            </ListItem>

          )

          // If the user is searching, show the results
        ) : (
          results.map((result, index) => {
            return (
              <ListItemButton key={index} onClick={() => {
                navigate({
                  to: `/stop/${result.gtfs_id}`,
                });
              }}>
                <ListItemIcon>{getIconForStop(result)}</ListItemIcon>
                <ListItemText primary={result.name} />
              </ListItemButton>
            )
          }
          )
        )

      }
    </List>
  </Page>)
}

export default PickerScreen;