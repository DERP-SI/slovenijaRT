import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  Input,
  Stack,
  Typography,
  OutlinedInput,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import ScheduleIcon from "@mui/icons-material/Schedule";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "react-i18next";
import { DateTime } from "luxon";

import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';


export type DepartureTimeDef = {
  departureOrArrival: "ARRIVE" | "DEPART",
  datetime: string,
}

type DepartureTimeProps = {
  value: DepartureTimeDef,
  onChange: (newValues: DepartureTimeDef) => void,
}

const DepartureTime = ({ value, onChange }: DepartureTimeProps) => {
  const { t } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);
  const [departureOrArrival, setdepartureOrArrival] = useState(value.departureOrArrival);
  const [datetimeStr, setDatetimeStr] = useState(value.datetime);

  useEffect(() => {
    // If the initial value changes, update the state
    if (value.departureOrArrival !== departureOrArrival) setdepartureOrArrival(value.departureOrArrival);
    if (value.datetime !== datetimeStr) setDatetimeStr(value.datetime);
  }, [value, departureOrArrival, datetimeStr]);

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
  };

  const setToNow = () => {
    const now = DateTime.local({ zone: "Europe/Ljubljana" }).toISO();
    setDatetimeStr(now);
    setIsOpen(false);
    onChange({ departureOrArrival, datetime: now });
  };

  const updateTimedepartureOrArrival = (newdepartureOrArrival) => {
    setdepartureOrArrival(newdepartureOrArrival);
    onChange({ departureOrArrival: newdepartureOrArrival, datetime: datetimeStr });
  };

  const updateDatetime = (newDatetime) => {
    setDatetimeStr(newDatetime);
    onChange({ departureOrArrival, datetime: newDatetime });
  };

  const localDate = DateTime.fromISO(datetimeStr).setZone("Europe/Ljubljana");

  return (
    <Accordion expanded={isOpen} sx={{ width: "100%", boxShadow: 'none'}}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />} onClick={toggleOpen} sx={{ padding: 0, color: 'primary.main' }}>
        <Stack direction="row" spacing={1}>
          <ScheduleIcon />
          <Typography>{generateDisplayText(departureOrArrival, localDate)}</Typography>
        </Stack>
      </AccordionSummary>
      <AccordionDetails>
        <Stack direction="column" spacing={1}>

          <ToggleButtonGroup
            size="small"
            color="primary"
            exclusive
            value={departureOrArrival}
            onChange={(_event, value) => updateTimedepartureOrArrival(value)}
            aria-label="Arrival or departure"
            style={{
              display: "flex",
            }}
          >
            <ToggleButton value="DEPART" style={{flex: 1}}>
              {t("Departure")}
            </ToggleButton>
            <ToggleButton value="ARRIVE" style={{flex: 1}}>
              {t("Arrival")}
            </ToggleButton>
          </ToggleButtonGroup>

          <Stack direction="row" justifyContent="center" spacing={1}>
            <OutlinedInput
              type="datetime-local"
              value={localDate.toISO()}
              size="small"
              onChange={(e) => updateDatetime(e.target.value)}
            />
            <Button variant="outlined" onClick={setToNow}>{t("Now")}</Button>
          </Stack>
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
};

function generateDisplayText(departureOrArrival: DepartureTimeDef["departureOrArrival"], localDate: DateTime) {
  const { t } = useTranslation();

  const basedepartureOrArrival = departureOrArrival === "DEPART" ? t("Depart") : t("Arrive");

  const today = DateTime.local({ zone: "Europe/Ljubljana" }).toFormat("yyyy-MM-dd");
  const tomorrow = DateTime.local({ zone: "Europe/Ljubljana" }).plus({ days: 1 }).toFormat("yyyy-MM-dd");

  let dayText = "";
  if (localDate.toFormat("yyyy-MM-dd") === today) {
    dayText = t("today");
  } else if (localDate.toFormat("yyyy-MM-dd") === tomorrow) {
    dayText = t("tomorrow");
  } else {
    dayText = localDate.toFormat("dd.MM.");
  }

  return `${basedepartureOrArrival} ${dayText} ${t("at")} ${localDate.toFormat("HH:mm")}`;
}

export default DepartureTime;
