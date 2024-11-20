import DirectionsBusIcon from '@mui/icons-material/DirectionsBus'
import MapIcon from '@mui/icons-material/Map'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import PlaceIcon from '@mui/icons-material/Place'
import { Box, debounce, List, ListItem, ListItemButton, ListSubheader, TextField, Typography } from '@mui/material'
import { t } from 'i18next'
import { useCallback, useContext, useEffect, useState } from 'react'
import { MapRenderContext } from 'src/contexts/MapRenderContext'
import { useSearchGeocodingSearchGet } from 'src/generated/brezavta/queries'
import { SearchResult } from 'src/generated/brezavta/requests'
import { getFavourites } from 'src/lib/pois'

export const SearchSelect = ({ onSelect }: { onSelect: (result: Result) => void }) => {
    const { map } = useContext(MapRenderContext)

    const [query, setQuery] = useState('')

    const { data } = useSearchGeocodingSearchGet({
        query: {
            string: query,
            focus_lat: map?.current ? map.current.getCenter().lat : undefined,
            focus_lon: map?.current ? map.current.getCenter().lng : undefined,
        },
    })

    const debouncedSearch = useCallback(
        debounce(nextValue => setQuery(nextValue), 100),
        [],
    )

    // Remap search results to rows

    const [results, setResults] = useState<Result[]>([])

    useEffect(() => {
        const newResults = (data || []).map((result, i) => {
            return {
                id: i.toString(),
                icon: iconForResult(result),
                title: result.label,
                subtitle: result.description,
                location: { latitude: result.lat, longitude: result.lon },
                disabled: false,
            }
        })
        setResults(newResults)
    }, [data])

    // add event listner to input field
    const search = (event: React.ChangeEvent<HTMLInputElement>) => {
        debouncedSearch(event.target.value)
    }

    // TODO: recent searches
    const recents: POI[] = []
    const favourites = getFavourites()

    return (
        <List style={{ padding: 0, width: '100%' }}>
            <ListItem>
                <TextField
                    style={{ marginTop: '5px' }}
                    label={(
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            {t('Address, place or business name')}
                        </div>
                    )}
                    onChange={search}
                    variant="outlined"
                    fullWidth
                    autoFocus // Add autoFocus prop to make it active by default
                />
            </ListItem>

            {query && results.map((result) => {
                return <SearchItem key={result.id} result={result} onSelect={onSelect} />
            })}

            {(!query && favourites.length != 0) && (
                <>
                    <ListSubheader>
                        Favourites
                    </ListSubheader>
                    {results.map((result) => {
                        return <SearchItem key={result.id} result={result} onSelect={onSelect} />
                    })}
                </>
            )}

            {(!query && recents.length != 0) && (
                <>
                    <ListSubheader>
                        Recent searches
                    </ListSubheader>
                    {recents.map((recent) => {
                        return <SearchItem key={result.id} result={recent} onSelect={onSelect} />
                    })}
                </>
            )}
        </List>
    )
}

export interface Result {
    id: string
    icon: React.ReactNode
    title: string
    subtitle: any
    location: { latitude: number | null, longitude: number | null } | null
    disabled: boolean | null
}

function SearchItem({ result, onSelect }: { result: Result, onSelect: (result: Result) => void }) {
    return (
        <ListItemButton
            key={result.id}
            sx={{
            // if disabled, make it black and white
                filter: result.disabled ? 'grayscale(100%)' : 'none',
                opacity: result.disabled ? 0.5 : 1,
            }}
            onClick={() => onSelect(result)}
        >
            <Box
                display="flex"
                flexDirection="row"
                alignItems="center"
                sx={{
                    width: '100%',
                    height: '3rem',
                    borderBottom: '1px solid #f0f0f0',
                }}
            >
                <Box
                    marginRight={1}
                    sx={{ color: 'primary.main' }}
                >
                    {result.icon}
                </Box>
                <Box>
                    <Typography variant="body1">{result.title}</Typography>
                    <Typography variant="body2" color="textSecondary">{result.subtitle}</Typography>
                </Box>
                <Box sx={{ marginLeft: 'auto' }}>
                    <NavigateNextIcon sx={{ color: 'primary.main' }} />
                </Box>
            </Box>
        </ListItemButton>
    )
}

function iconForResult(result: SearchResult) {
    switch (result.type) {
        case 'geocode':
            return <MapIcon />
        case 'transit_stop':
            return <DirectionsBusIcon />
        default:
            return <PlaceIcon />
    }
}
