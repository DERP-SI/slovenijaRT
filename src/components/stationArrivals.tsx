import { gql, useQuery } from "@apollo/client";
import DepartureBoardIcon from "@mui/icons-material/DepartureBoard";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import SensorsIcon from "@mui/icons-material/Sensors";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import { DateTime } from "luxon";
import { useEffect, useState } from "react";

const query = gql`
  query GetStopTimes($id: String!, $date: String!) {
    stop(id: $id) {
      gtfsId
      name
      code
      alerts {
        id
        alertHeaderTextTranslations {
          text
          language
        }
        alertDescriptionTextTranslations {
          text
          language
        }
        alertUrl
      }
      stoptimesForServiceDate(date: $date) {
        stoptimes {
          stopPosition
          scheduledArrival
          realtimeArrival
          arrivalDelay
          scheduledDeparture
          realtimeDeparture
          departureDelay
          timepoint
          realtime
          realtimeState
          pickupType
          dropoffType
          serviceDay
          headsign
          trip {
            gtfsId
            alerts {
              id
              alertHeaderTextTranslations {
                text
                language
              }
              alertDescriptionTextTranslations {
                text
                language
              }
              alertUrl
            }
            route {
              gtfsId
              shortName
              longName
              agency {
                gtfsId
                name
              }
              color
              textColor
            }
          }
        }
      }
    }
  }
`;

const formatTime = (seconds, format) => {
  if (format === "relative") {
    let now = DateTime.now({ zone: "Europe/Ljubljana" });
    now =
      parseInt(now.toFormat("HH")) * 60 * 60 +
      parseInt(now.toFormat("mm")) * 60 +
      parseInt(now.toFormat("ss"));
    let time = seconds - now;

    if (time < 0) {
      return "Departed";
    }

    if (time < 60) {
      let dt = `${time} s`;
      return dt;
    }

    if (time > 3600) {
      return DateTime.now()
        .setZone("Europe/Ljubljana")
        .set({ hour: 0, minute: 0, second: 0 })
        .plus({ seconds: seconds })
        .toFormat("HH:mm");
    }

    let minutes = Math.floor(time / 60);

    var dt = `${minutes} min`;
  } else {
    var dt = DateTime.now()
      .setZone("Europe/Ljubljana")
      .set({ hour: 0, minute: 0, second: 0 })
      .plus({ seconds: seconds })
      .toFormat("HH:mm");
  }
  return dt;
};

const StationArrivalsComponent = ({
  stopId,
  stopName,
  isBottomSheetOpen,
  setIsBottomSheetOpen,
}) => {
  let date = new Date().toISOString().split("T")[0].replace(/-/g, "");

  const { loading, error, data } = useQuery(query, {
    variables: { id: stopId, date: date },
  });

  const [arrivals, setArrivals] = useState([]);

  useEffect(() => {
    if (!data || error) return;

    let newArrivals = []; // Local variable to process data
    let timeFromMidnight =
      parseInt(DateTime.now({ zone: "Europe/Ljubljana" }).toFormat("HH")) *
        60 *
        60 +
      parseInt(DateTime.now({ zone: "Europe/Ljubljana" }).toFormat("mm")) * 60 +
      parseInt(DateTime.now({ zone: "Europe/Ljubljana" }).toFormat("ss"));

    for (let pattern of data.stop.stoptimesForServiceDate) {
      for (let time of pattern.stoptimes) {
        if (
          time.realtimeDeparture < timeFromMidnight ||
          time.realtimeArrival < timeFromMidnight
        ) {
          continue;
        }
        newArrivals.push({
          ...time,
          formattedArrivalTime: formatTime(time.realtimeArrival, "relative"), // Assuming you want relative time
        });
      }
    }

    newArrivals.sort((a, b) => a.realtimeArrival - b.realtimeArrival);
    setArrivals(newArrivals); // Update state with processed data

    setIsBottomSheetOpen(true);
  }, [stopId, data, error, loading]);

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography>Error: {error.message}</Typography>;

  console.log(arrivals);

  //

  return (
    <div style={{ padding: "10px" }}>
      <Typography variant="h6">
        Arrivals at <b>{stopName}</b>
      </Typography>
      <Divider />
      <List style={{ padding: 0, width: "100%" }}>
        {arrivals.length > 0 ? (
          arrivals.map((arrival, index) => (
            <ListItem key={index}>
              <ListItemText
                primary={arrival.trip.route.shortName}
                secondary={
                  (arrival.trip.gtfsId.includes("IJPP") ? "to " : "") +
                  arrival.headsign +
                  (arrival.trip.gtfsId.includes("IJPP")
                    ? ` | ${arrival.trip.route.agency.name}`
                    : "")
                }
                style={{ textAlign: "left" }}
              />
              <ListItemText
                primary={
                  <div>
                    {arrival.realtimeState === "CANCELED" && (
                      <ErrorOutlineIcon
                        style={{
                          color: "red",
                          marginRight: "5px",
                          fontSize: "1rem",
                        }}
                      />
                    )}
                    {arrival.realtimeState === "UPDATED" && (
                      <SensorsIcon
                        style={{ marginRight: "5px", fontSize: "1rem" }}
                      />
                    )}
                    {arrival.realtimeState !== "CANCELED" &&
                      arrival.realtimeState !== "UPDATED" && (
                        <DepartureBoardIcon
                          style={{ marginRight: "5px", fontSize: "1rem" }}
                        />
                      )}
                    {arrival.formattedArrivalTime}
                  </div>
                }
                secondary={arrival.realtimeState}
                style={{
                  textAlign: "right",
                  color:
                    arrival.realtimeState === "CANCELED"
                      ? "red"
                      : arrival.realtimeState === "UPDATED"
                      ? "green"
                      : "black",
                  minWidth: "8rem",
                }}
              />
            </ListItem>
          ))
        ) : (
          <ListItem>
            <ListItemText primary="No more arrivals are planned for today." />
          </ListItem>
        )}
      </List>
    </div>
  );
};

export default StationArrivalsComponent;
