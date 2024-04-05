import { DateTime } from "luxon";
import { LngLatBounds } from "maplibre-gl";
import { LineStringModel } from "src/generated/brezavta/requests/models/LineStringModel";


// TODO: add comments, it's not clear what's happening here
export function formatTime(seconds_arrival: number, seconds_departure: number, format: string, type: string) {
    if (format === 'relative') {
        let seconds = seconds_arrival;
        let nowDt = DateTime.local({ zone: 'Europe/Ljubljana' });
        let now = parseInt(nowDt.toFormat('HH')) * 60 * 60 + parseInt(nowDt.toFormat('mm')) * 60 + parseInt(nowDt.toFormat('ss'));
        let time = seconds - now;

        if (time < 0) {
            // compare to departure time
            seconds = seconds_departure;
            time = seconds - now;
            if (time < 0)
                return type == 'final' ? 'Arrived' : 'Departed';
            else
                return 'At station';
        }

        if (time < 60) {
            let dt = type == 'first' ? `${time} s` : 'Arriving';
            return dt;
        }

        if (time > 3600) {
            return DateTime.now().setZone('Europe/Ljubljana').set({ hour: 0, minute: 0, second: 0 }).plus({ seconds: seconds }).toFormat('HH:mm');
        }

        let minutes = Math.floor(time / 60);

        var dt = `${minutes} min`;
    } else {
        var dt = DateTime.now().setZone('Europe/Ljubljana').set({ hour: 0, minute: 0, second: 0 }).plus({ seconds: seconds }).toFormat('HH:mm');
    }
    return dt;
}


export function getBoundsForPolyline(polyline: LineStringModel) {
    return polyline.coordinates.reduce(function (bounds, coord) {
        return bounds.extend(coord);
    }, new LngLatBounds(polyline.coordinates[0], polyline.coordinates[0]));
}
