import { createFileRoute } from "@tanstack/react-router";
import BottomSheetPadded from "src/components/BottomSheetPadded";
import Typography from "@mui/material/Typography";
import { TextField } from "@mui/material";
import Box from "@mui/material/Box";

import LocationOnIcon from '@mui/icons-material/LocationOn';

export const Route = createFileRoute("/")({
    component: Index,
});

function Index() {
    return (
        <></>
    );
}
