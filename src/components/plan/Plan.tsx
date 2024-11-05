import { Coordinates } from "src/generated/brezavta/requests";

interface POI {
    title: string
    id: string
    toCoordinates(): Coordinates
    getIcon()
}

class FavouritePOI {
    
}

export type PlanProps = {

}

export function Plan({ }) {
    return (
        <div className="list-item">
            <label htmlFor={`title-${id}`} aria-label={title}>
                <input type="text" value={title} readOnly={true} name="title" id={`title-${id}`} />
            </label>
        </div>
    );
}
