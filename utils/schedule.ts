import { JSDOM } from 'jsdom';
import nodeFetch from 'node-fetch';

interface ScheduleEntry {
    time: string;
    day: string;
    courseDetails: string;
}

interface ScheduleData {
    [time: string]: {
        [day: string]: string;
    };
}

export const GROUPS: { [key: number]: number } = {
    1: 27164,
    2: 27165,
    3: 27168,
    4: 48064,
    5: 27170,
    6: 27171,
    7: 27173,
    8: 27174,
};

function getStyleProperty(styleStr: string | null, propName: string): number | null {
    if (!styleStr) {
        return null;
    }
    const match = new RegExp(`${propName}:\\s*(\\d+)`).exec(styleStr);
    if (match) {
        return parseInt(match[1], 10);
    }
    return null;
}

async function fetchRawScheduleData(groupNum: number): Promise<ScheduleData | null> {
    if (!(groupNum in GROUPS)) {
        console.error("Nieprawidłowy numer grupy.");
        return null;
    }

    const selectedGroupId = GROUPS[groupNum];
    const url = `http://plan.ii.us.edu.pl/plan.php?type=0&id=${selectedGroupId}&winW=948&winH=834&loadBG=000000`;
    const headers = {
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
    };

    try {
        const response = await nodeFetch(url, { headers });

        if (response.status === 200) {
            const htmlContent = await response.text();
            
            const dom = new JSDOM(htmlContent);
            const document = dom.window.document;

            const scheduleData = parseSchedule(document);
            return scheduleData;
        } else {
            console.error(`❌ Błąd: ${response.status}`);
            return null;
        }
    } catch (error) {
        console.error(`❌ Błąd połączenia: ${error}`);
        return null;
    }
}

function parseSchedule(document: Document): ScheduleData | null {
    const daysOfWeek = ["Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
    const dayColumns: { [key: number]: string } = {};

    const allDivs = document.querySelectorAll("div.cd");
    allDivs.forEach(div => {
        const dayName = div.textContent?.trim();
        if (dayName && daysOfWeek.includes(dayName)) {
            const leftPos = getStyleProperty(div.getAttribute('style'), 'left');
            if (leftPos !== null) {
                dayColumns[leftPos] = dayName;
            }
        }
    });

    const timeGrid: { [key: number]: number } = {};
    allDivs.forEach(div => {
        const text = div.textContent?.trim();
        if (text && /\d{2}:\d{2}-\d{2}:\d{2}/.test(text)) {
            const topPos = getStyleProperty(div.getAttribute('style'), 'top');
            if (topPos !== null) {
                const startTime = text.split('-')[0];
                const hour = parseInt(startTime.split(':')[0], 10);
                timeGrid[topPos] = hour;
            }
        }
    });

    if (Object.keys(timeGrid).length === 0) {
        console.error("Nie udało się znaleźć siatki godzin. Przerwanie.");
        return null;
    }

    const sortedTops = Object.keys(timeGrid).map(Number).sort((a, b) => a - b);
    if (sortedTops.length === 0) {
        console.error("Brak posortowanych pozycji 'top'. Przerwanie.");
        return null;
    }
    const gridStartTop: number = sortedTops[0];
    const startHourVal = timeGrid[gridStartTop];

    if (startHourVal === undefined) {
        console.error("Nie udało się znaleźć wartości godziny początkowej. Przerwanie.");
        return null;
    }

    let pixelsPerHour: number;
    if (sortedTops.length > 1) {
        const nextTop: number = sortedTops[1];
        const nextHourVal = timeGrid[nextTop];
        if (nextHourVal === undefined) {
            console.error("Nie udało się znaleźć wartości następnej godziny. Przerwanie.");
            return null;
        }
        pixelsPerHour = (nextTop - gridStartTop) / (nextHourVal - startHourVal);
    } else {
        pixelsPerHour = 45;
    }

    const schedule: ScheduleData = {};

    const courseDivs = document.querySelectorAll("div.coursediv[name='course']");
    courseDivs.forEach(course => {
        const style = course.getAttribute('style') || '';
        const top = getStyleProperty(style, 'top');
        const left = getStyleProperty(style, 'left');

        if (top === null || left === null) {
            return;
        }

        const offsetPx = top - gridStartTop;
        const offsetHours = offsetPx / pixelsPerHour;
        const timeFloat = startHourVal + offsetHours;

        let hour = Math.floor(timeFloat);
        let minute = Math.round(((timeFloat - hour) * 60) / 15) * 15;
        if (minute >= 60) {
            hour += 1;
            minute = 0;
        }
        const timeKey = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

        const closestDayLeft = Object.keys(dayColumns).map(Number).reduce((prev, curr) =>
            (Math.abs(curr - left) < Math.abs(prev - left) ? curr : prev)
        );
        const dayKey = dayColumns[closestDayLeft];
        if (dayKey === undefined) {
            console.error("Nie udało się znaleźć klucza dnia. Pomijanie kursu.");
            return;
        }

        course.querySelectorAll("br").forEach(br => br.replaceWith(", "));
        
        const courseDetails = Array.from(course.childNodes)
            .map(node => node.textContent ? node.textContent.trim() : '')
            .filter(text => text.length > 0);

        const filteredDetails = courseDetails.filter(d => !d.includes("występowanie:") && !d.includes("resize.png"));
        const formattedText = filteredDetails.join(', ');

        if (!schedule[timeKey]) {
            schedule[timeKey] = {};
        }
        schedule[timeKey][dayKey as string] = formattedText;
    });

    return schedule;
}

export async function scheduleAsArray(group: number): Promise<ScheduleEntry[] | null> {
    const scheduleData = await fetchRawScheduleData(group);
    if (!scheduleData) {
        return null;
    }

    const result: ScheduleEntry[] = [];
    const daysOrder = ["Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
    const sortedTimes = Object.keys(scheduleData).sort();

    sortedTimes.forEach(time => {
        daysOrder.forEach(day => {
            const course = scheduleData[time][day];
            if (course && course !== "-") {
                result.push({
                    time: time,
                    day: day,
                    courseDetails: course
                    .replace(/,,/g, "")  
                    .replace(/   /g, " ")
                    .replace(/  /g, " ")
                    .replace(/  /g, " ")
                    .replace(/lab,/g, "lab,\n")
                    .replace(/wyk,/g, "wyk,\n")
                    .replace(/ćw,/g, "ćw,\n")
                });
            }
        });
    });
    return result;
}
