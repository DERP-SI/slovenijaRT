import { TFunction } from "i18next";
import { DateTime } from "luxon";
import { LngLatBounds } from "maplibre-gl";
import { LineStringModel } from "src/generated/brezavta/requests/models/LineStringModel";

export type FormatType = 'absolute' | 'relative';


function formatAbsoluteSeconds(seconds_today: number): string {
    return DateTime.local({zone: 'Europe/Ljubljana'}).plus({ seconds: seconds_today }).toFormat('HH:mm');
}

function getSecondsInDay(dt: DateTime): number {
    return parseInt(dt.toFormat('HH')) * 60 * 60 + parseInt(dt.toFormat('mm')) * 60 + parseInt(dt.toFormat('ss'));
}

// TODO: add comments, it's not clear what's happening here
export function formatTime(seconds_arrival: number, seconds_departure: number, format: FormatType, t: TFunction, type?: "final"|"first") {
    if (format === 'absolute')
        return formatAbsoluteSeconds(seconds_arrival);
    
    let now = getSecondsInDay(DateTime.local({ zone: 'Europe/Ljubljana' }))
    let timeUntilArrival = seconds_arrival - now;

    // Times far in the future should be absolute
    if (timeUntilArrival > 3600) {
        formatAbsoluteSeconds(seconds_arrival)
    }

    // Currently in station
    if (now > seconds_arrival && now < seconds_departure) {
        return t('At station')
    }

    // Already departed
    if (now > seconds_departure) {
        return type == 'final'? t('Arrived') : t('Departed');
    }

    // Under a minute
    if (timeUntilArrival < 60) {
        return type == 'first' ? `${timeUntilArrival} s` : t('Arriving');
    }

    return `${Math.floor(timeUntilArrival / 60)} min`;
}


export function getBoundsForPolyline(polyline: LineStringModel) {
    return polyline.coordinates.reduce(function (bounds, coord) {
        return bounds.extend(coord);
    }, new LngLatBounds(polyline.coordinates[0], polyline.coordinates[0]));
}
