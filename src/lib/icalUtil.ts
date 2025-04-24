import { DateTime } from 'luxon'
import { Plan } from 'src/generated/brezavta/requests'
import { getEmojiForMode } from './modes'
import { downloadStringAsFile } from './util'

function icsDate(d: DateTime) {
    return 'TZID=' + d.zoneName + ':' + d.toFormat('yyyyMMdd') + 'T' + d.toFormat('HHmmss')
}

export function planToIcal(plan: Plan): string {
    let ics = `\
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//brezavta.si`

    for (const leg of plan.legs) {
        ics += `
BEGIN:VEVENT
DTSTAMP:${icsDate(DateTime.local({ zone: 'Europe/Ljubljana' }))}
DTSTART:${icsDate(DateTime.fromMillis(leg.start_time, { zone: 'Europe/Ljubljana' }))}
DTEND:${icsDate(DateTime.fromMillis(leg.end_time, { zone: 'Europe/Ljubljana' }))}
SUMMARY:${getEmojiForMode(leg.mode)} ${leg.trip?.long_name || leg.trip?.short_name || leg.trip?.headsign || ''}`
    }

    ics += `
END:VEVENT
END:VCALENDAR`
    return ics
}

export function addToCalendar(ics: string) {
    // TODO: better implementation of addToCalendar for mobile platforms
    // Default implementation
    downloadStringAsFile(ics, 'text/icalendar', 'brezavta.ics')
}
