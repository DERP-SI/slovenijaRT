import { TFunction } from "i18next";
import { DateTime } from "luxon";
import { LngLatBounds } from "maplibre-gl";
import { useEffect, useState } from "react";
import { LineStringModel } from "src/generated/brezavta/requests/models/LineStringModel";

export type FormatType = 'absolute' | 'relative';


function formatAbsoluteSeconds(seconds_today: number): string {
    return DateTime.local({zone: 'Europe/Ljubljana'}).set({hour: 0, minute: 0, second: 0}).plus({ seconds: seconds_today }).toFormat('HH:mm');
}

function getSecondsInDay(dt: DateTime): number {
    return parseInt(dt.toFormat('HH')) * 60 * 60 + parseInt(dt.toFormat('mm')) * 60 + parseInt(dt.toFormat('ss'));
}


/**
 * Formats the time based on the given parameters.
 * 
 * If the time is far in the future (more than an hour), the time is formatted as an absolute time.
 * If the time is in the past, the time is formatted as 'Arrived' or 'Departed'.
 * If the time is under a minute, the time is formatted as 'Arriving'.
 *
 * @param {number} seconds_arrival - The arrival time in seconds.
 * @param {number} seconds_departure - The departure time in seconds.
 * @param {FormatType} format - The format type, either 'absolute' or another format.
 * @param {TFunction} t - The translation function.
 * @param {"final" | "first"} [type] - Optional parameter to specify if the time is for the final or first event.
 * 
 * @returns {string} - The formatted time string.
 */
export function formatTime(seconds_arrival: number, seconds_departure: number, format: FormatType, t: TFunction, type?: "final"|"first") {
    if (format === 'absolute')
        return formatAbsoluteSeconds(seconds_arrival);
    
    let now = getSecondsInDay(DateTime.local({ zone: 'Europe/Ljubljana' }))
    let timeUntilArrival = seconds_arrival - now;
    // Times far in the future should be absolute
    if (timeUntilArrival > 3600) {
        return formatAbsoluteSeconds(seconds_arrival)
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


/**
 * Returns the translated plural form of a translation.
 * Example: pluralify(t, "stops", n) -> t("stop"), t("stops2"), t("stops3-4"), t("stops5-inf")
 */
export function pluralify(t, str: string, count: number): string {
    if (count == 1) {
        return t(str)
    } else if (count == 2) {
        return t(str + 's2')
    } else if (count >= 3 && count <= 4) {
        return t(str + 's3-4')
    } else {
        return t(str + 's5-inf')
    }
}

// Function to add random error to coordinates
export function addRandomError(coord) {
    const randomFactor = 0.00007; // Adjust this value to set the amount of error
    return coord + (Math.random() - 0.5) * randomFactor;
}


export function useSimpleCache<T>(data: T, localStorageKey: string, default_val: T): T {
    const [stops, setStops] = useState(default_val);

    useEffect(() => {
        const storedStops = localStorage.getItem(localStorageKey);
        if (storedStops) {
            setStops(JSON.parse(storedStops));
        }
    }, []);

    useEffect(() => {
        if (data) {
            setStops(data);
            localStorage.setItem(localStorageKey, JSON.stringify(data));
        }
    }, [data]);
    return stops
}

/**
 * Mouse pointer
 * @param map Maplibre instance
 * @param layerId Layer ID
 */
export function bindCursorPointer(map, layerId) {
    map.current.on("mouseenter", layerId, () => {
        map.current.getCanvas().style.cursor = "pointer";
    });

    map.current.on("mouseleave", layerId, () => {
        map.current.getCanvas().style.cursor = "";
    });
}