import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ScheduleIcon from "@mui/icons-material/Schedule";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  MenuItem,
  OutlinedInput,
  Select,
  Stack,
  Typography
} from "@mui/material";
import { DateTime } from "luxon";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";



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
  }, [value, setdepartureOrArrival, setDatetimeStr]);

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
  };

  const setToNow = () => {
    const now = DateTime.local({ zone: "Europe/Ljubljana" }).toISO();
    setDatetimeStr(now);
    setIsOpen(false);
    onChange({ departureOrArrival, datetime: now });
  };


  const localDate = DateTime.fromISO(datetimeStr).setZone("Europe/Ljubljana");

  return (
    <Accordion expanded={isOpen} sx={{ width: "100%", boxShadow: 'none' }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />} onClick={toggleOpen} sx={{ padding: 0, color: 'primary.main' }}>
        <Stack direction="row" spacing={1}>
          <ScheduleIcon />
          <Typography>{generateDisplayText(departureOrArrival, localDate)}</Typography>
        </Stack>
      </AccordionSummary>
      <AccordionDetails>
        <Stack direction="row" justifyContent="center" spacing={1}>
          <Select
            size="small"
            value={departureOrArrival}
            onChange={(event) => {
              setdepartureOrArrival(event.target.value)
              onChange({departureOrArrival, datetime: datetimeStr})
            }}
          >
            <MenuItem value="DEPART">{t("Departure")}</MenuItem>
            <MenuItem value="ARRIVE">{t("Arrival")}</MenuItem>
          </Select>
          <OutlinedInput
            type="datetime-local"
            value={localDate.toISO()}
            size="small"
            onChange={(e) => {
              setDatetimeStr(e.target.value)
              onChange({departureOrArrival, datetime: datetimeStr})
            }}
          />
          <Button variant="outlined" onClick={setToNow}>{t("Now")}</Button>
        </Stack>
      </AccordionDetails>
    </Accordion >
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
