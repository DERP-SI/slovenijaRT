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
  
  const DepartureTime = ({ value, onChange }) => {
    const { t } = useTranslation();
  
    const [isOpen, setIsOpen] = useState(false);
    const [type, setType] = useState(value.type);
    const [datetime, setDatetime] = useState(value.datetime);
  
    useEffect(() => {
      // If the initial value changes, update the state
      if (value.type !== type) setType(value.type);
      if (value.datetime !== datetime) setDatetime(value.datetime);
    }, [value, type, datetime]);
  
    const toggleOpen = () => {
      setIsOpen((prev) => !prev);
    };
  
    const setToNow = () => {
      const now = DateTime.now({ zone: "Europe/Ljubljana" }).toISO();
      setDatetime(now);
      setIsOpen(false);
      onChange({ type, datetime: now });
    };
  
    const updateTimeType = (newType) => {
      setType(newType);
      onChange({ type: newType, datetime });
    };
  
    const updateDatetime = (newDatetime) => {
      setDatetime(newDatetime);
      onChange({ type, datetime: newDatetime });
    };
  
    const generateDisplayText = () => {
      const baseType = type === "DEPART" ? t("Depart") : t("Arrive");
      const localDate = DateTime.fromISO(datetime).setZone("Europe/Ljubljana");
  
      const today = DateTime.now({ zone: "Europe/Ljubljana" }).toFormat("yyyy-MM-dd");
      const tomorrow = DateTime.now({ zone: "Europe/Ljubljana" }).plus({ days: 1 }).toFormat("yyyy-MM-dd");
  
      let dayText = "";
      if (localDate.toFormat("yyyy-MM-dd") === today) {
        dayText = t("today");
      } else if (localDate.toFormat("yyyy-MM-dd") === tomorrow) {
        dayText = t("tomorrow");
      } else {
        dayText = localDate.toFormat("dd.MM.");
      }
  
      return `${baseType} ${dayText} ${t("at")} ${localDate.toFormat("HH:mm")}`;
    };
  
    const timeString = generateDisplayText();
  
    return (
      <Accordion expanded={isOpen} sx={{ width: "100%", boxShadow: 'none', margin: 0, padding: 0 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />} onClick={toggleOpen} sx={{ padding: 0, color: 'primary.main' }}>
          <Stack direction="row" spacing={1}>
            <ScheduleIcon />
            <Typography>{timeString}</Typography>
          </Stack>
        </AccordionSummary>
        <AccordionDetails>
          <Stack direction="column" spacing={1}>
            <Stack direction="row" justifyContent="center" spacing={1}>
              <Button
                variant={type === "DEPART" ? "contained" : "outlined"}
                onClick={() => updateTimeType("DEPART")}
              >
                {t("Departure")}
              </Button>
              <Button
                variant={type === "ARRIVE" ? "contained" : "outlined"}
                onClick={() => updateTimeType("ARRIVE")}
              >
                {t("Arrival")}
              </Button>
            </Stack>
            <Stack direction="row" justifyContent="center" spacing={1}>
              <OutlinedInput
                type="datetime-local"
                value={datetime.split(".")[0]}
                size="small"
                onChange={(e) => updateDatetime(e.target.value)}
              />
              <Button onClick={setToNow}>{t("Now")}</Button>
            </Stack>
          </Stack>
        </AccordionDetails>
      </Accordion>
    );
  };
  
  export default DepartureTime;
  