
enum PoiType {
    TRANSIT_STOP, MICROMOBILITY_STOP
}

enum PoiSubType {
    BUS_STOP, RAIL_STOP, BIKESHARE_STOP, SCOOTER_STOP, CARSHARE_STOP
}

interface POI {
    title: string,
    lat: number,
    lng: number,
    type: PoiType,
    subtype?: PoiSubType,
}

export function getFavourites(): POI[] {
    const storedPOIs = localStorage.getItem('favourites') || '[]';
    const parsedPOIs = JSON.parse(storedPOIs);
    return parsedPOIs;
}

