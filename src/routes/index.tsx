import { Fab } from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';
import { createFileRoute, useNavigate } from "@tanstack/react-router";


export const Route = createFileRoute("/")({
    component: Index,
});

function Index() {
  const navigate = useNavigate()

    return (
        <Fab 
            aria-label="search" 
            onClick={() => {
                navigate({
                    to: '/search',
                });
            }} 
            style={{
                position: 'fixed',
                top: '20px',
                right: '20px'
            }}>
            <SearchIcon />
        </Fab>
    );
}
