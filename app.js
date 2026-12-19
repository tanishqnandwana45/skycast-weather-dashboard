"use strict";

// ========================================
// 1. CONFIGURATION
// ========================================

const API_KEY = "a918170dc43a45fea2880439261912";

const BASE_URL = "https://api.weatherapi.com/v1";

const DEFAULT_CITY = "Udaipur";

const MAX_READINGS = 50;


// ========================================
// 2. APPLICATION STATE
// ========================================

const state = {
    unit: "C",
    current: null,
    forecast: null
};


// Short selector
const $ = (selector) => document.querySelector(selector);


// ========================================
// 3. LOCAL STORAGE
// ========================================

const store = {

    get(key) {

        try {
            return JSON.parse(localStorage.getItem(key)) ?? [];
        }

        catch {
            return [];
        }

    },

    set(key, value) {

        localStorage.setItem(key, JSON.stringify(value));

    }

};


// Save searched cities
function saveSearch(city) {

    let searches = store.get("sky_searches");

    searches = searches.filter(
        c => c.toLowerCase() !== city.toLowerCase()
    );

    searches.unshift(city);

    store.set("sky_searches", searches.slice(0, 8));

}


// Save weather readings
function saveReading(data) {

    const readings = store.get("sky_readings");

    const last = readings[0];

    const tenMinutes = 10 * 60 * 1000;

    if (
        last &&
        last.city === data.location.name &&
        Date.now() - last.time < tenMinutes
    ) {
        return;
    }

    readings.unshift({

        time: Date.now(),

        city: data.location.name,

        tempC: data.current.temp_c,

        tempF: data.current.temp_f,

        humidity: data.current.humidity,

        windKph: data.current.wind_kph,

        windMph: data.current.wind_mph,

        sky: data.current.condition.text

    });

    store.set(
        "sky_readings",
        readings.slice(0, MAX_READINGS)
    );

}


// ========================================
// 4. TEMPERATURE AND WIND CONVERSION
// ========================================

function formatTemp(celsius, fahrenheit) {

    return state.unit === "C"
        ? `${Math.round(celsius)}°C`
        : `${Math.round(fahrenheit)}°F`;

}


function formatWind(kph, mph) {

    return state.unit === "C"
        ? `${kph} km/h`
        : `${mph} mph`;

}


// ========================================
// 5. API REQUEST
// ========================================

async function fetchJSON(url) {

    const response = await fetch(url);

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error?.message || `API Error: ${response.status}`
        );

    }

    return data;

}


// ========================================
// 6. LOAD WEATHER
// ========================================

async function loadWeather(query) {

    setStatus("Loading weather...");

    try {

        const params = new URLSearchParams({

            key: API_KEY,

            q: query,

            days: 5,

            aqi: "no",

            alerts: "no"

        });


        const url = `${BASE_URL}/forecast.json?${params}`;


        // Fetch weather and forecast together

        const data = await fetchJSON(url);


        state.current = data;

        state.forecast = data.forecast;


        saveSearch(data.location.name);

        saveReading(data);


        render();

        setStatus("");

    }

    catch (error) {

        setStatus(error.message, true);

        console.error("Weather API Error:", error);

    }

}


// ========================================
// 7. STATUS MESSAGE
// ========================================

function setStatus(message, isError = false) {

    const el = $("#status");

    el.textContent = message;

    el.classList.toggle("error", isError);

}


// ========================================
// 8. MAIN RENDER FUNCTION
// ========================================

function render() {

    if (!state.current) return;

    renderCurrent();

    renderForecast();

    renderHistory();

}


// ========================================
// 9. CURRENT WEATHER
// ========================================

function renderCurrent() {

    const data = state.current;

    const current = data.current;

    const location = data.location;


    $("#city-name").textContent =
        `${location.name}, ${location.country}`;


    $("#local-time").textContent =
        `${location.localtime} local time`;


    $("#description").textContent =
        current.condition.text;


    $("#icon").src =
        "https:" + current.condition.icon;


    $("#temp").textContent =
        formatTemp(current.temp_c, current.temp_f);


    $("#feels").textContent =
        formatTemp(current.feelslike_c, current.feelslike_f);


    $("#humidity").textContent =
        `${current.humidity}%`;


    $("#wind").textContent =
        `${formatWind(current.wind_kph, current.wind_mph)} ${current.wind_dir}`;


    $("#pressure").textContent =
        `${current.pressure_mb} hPa`;


    $("#visibility").textContent =
        `${current.vis_km} km`;


    $("#clouds").textContent =
        `${current.cloud}%`;


    const astronomy =
        state.forecast.forecastday[0].astro;


    $("#sunrise").textContent = astronomy.sunrise;

    $("#sunset").textContent = astronomy.sunset;


    $("#current").classList.remove("hidden");

}


// ========================================
// 10. WEATHER FORECAST
// ========================================

function renderForecast() {

    const forecastDays = state.forecast.forecastday;


    // Next 48 hours

    const allHours = forecastDays.flatMap(
        day => day.hour
    );


    const next48 = allHours
        .filter(hour => hour.time_epoch >= Math.floor(Date.now() / 1000))
        .slice(0, 16);


    const labels = next48.map(hour => {

        return hour.time.split(" ")[1];

    });


    const temperatures = next48.map(hour => {

        return state.unit === "C"
            ? hour.temp_c
            : hour.temp_f;

    });


    drawLineChart(
        $("#chart"),
        labels,
        temperatures
    );


    // 5-day forecast

    $("#daily").innerHTML = forecastDays
        .slice(0, 5)
        .map(day => {

            const date = new Date(day.date + "T12:00:00");

            const name = date.toLocaleDateString(
                "en-US",
                { weekday: "short" }
            );


            const max = formatTemp(
                day.day.maxtemp_c,
                day.day.maxtemp_f
            );


            const min = formatTemp(
                day.day.mintemp_c,
                day.day.mintemp_f
            );


            const icon =
                "https:" + day.day.condition.icon;


            const sky =
                day.day.condition.text;


            return `

                <div class="day">

                    <span class="name">${name}</span>

                    <img src="${icon}" alt="${sky}">

                    <span class="sky">${sky}</span>

                    <span class="range">

                        ${max}

                        <span class="lo">${min}</span>

                    </span>

                </div>

            `;

        })
        .join("");


    $("#forecast-section").classList.remove("hidden");

}


// ========================================
// 11. WEATHER CHART
// ========================================

function drawLineChart(canvas, labels, values) {

    if (!values.length) return;

    const ratio = window.devicePixelRatio || 1;

    const width = canvas.clientWidth;

    const height = canvas.clientHeight;


    canvas.width = width * ratio;

    canvas.height = height * ratio;


    const ctx = canvas.getContext("2d");

    ctx.scale(ratio, ratio);

    ctx.clearRect(0, 0, width, height);


    const pad = {
        top: 24,
        right: 16,
        bottom: 30,
        left: 36
    };


    const plotW = width - pad.left - pad.right;

    const plotH = height - pad.top - pad.bottom;


    const min = Math.floor(Math.min(...values)) - 1;

    const max = Math.ceil(Math.max(...values)) + 1;


    const range = max - min || 1;


    const x = i =>
        pad.left + (i / Math.max(values.length - 1, 1)) * plotW;


    const y = v =>
        pad.top + (1 - (v - min) / range) * plotH;


    // Grid lines

    ctx.font = "11px system-ui";

    ctx.fillStyle = "#94a3c4";

    ctx.strokeStyle = "rgba(255,255,255,0.08)";


    for (let i = 0; i <= 4; i++) {

        const v = min + (range * i) / 4;

        ctx.beginPath();

        ctx.moveTo(pad.left, y(v));

        ctx.lineTo(width - pad.right, y(v));

        ctx.stroke();

        ctx.fillText(
            Math.round(v) + "°",
            4,
            y(v) + 4
        );

    }


    // Temperature line

    ctx.beginPath();

    values.forEach((v, i) => {

        if (i === 0) {

            ctx.moveTo(x(i), y(v));

        } else {

            ctx.lineTo(x(i), y(v));

        }

    });


    ctx.strokeStyle = "#5eead4";

    ctx.lineWidth = 2.5;

    ctx.stroke();


    // Temperature points

    values.forEach((v, i) => {

        ctx.beginPath();

        ctx.arc(x(i), y(v), 3.5, 0, Math.PI * 2);

        ctx.fillStyle = "#5eead4";

        ctx.fill();


        if (i % 3 === 0) {

            ctx.fillStyle = "#94a3c4";

            ctx.textAlign = "center";

            ctx.fillText(labels[i], x(i), height - 8);

            ctx.fillText(
                Math.round(v) + "°",
                x(i),
                y(v) - 10
            );

        }

    });


    ctx.textAlign = "left";

}


// ========================================
// 12. SEARCH HISTORY
// ========================================

function renderHistory() {

    const searches = store.get("sky_searches");

    const chipBox = $("#searches");


    chipBox.innerHTML = "";


    searches.forEach(city => {

        const btn = document.createElement("button");

        btn.className = "chip";

        btn.textContent = city;


        btn.addEventListener("click", () => {

            loadWeather(city);

        });


        chipBox.appendChild(btn);

    });


    if (!searches.length) {

        chipBox.innerHTML =
            '<span class="muted small">Nothing yet</span>';

    }


    // Saved readings

    const readings = store.get("sky_readings");


    $("#readings").innerHTML = readings.length

        ? readings.map(r => `

            <tr>

                <td>
                    ${new Date(r.time).toLocaleString()}
                </td>

                <td>${r.city}</td>

                <td>
                    ${formatTemp(r.tempC, r.tempF)}
                </td>

                <td>${r.humidity}%</td>

                <td>
                    ${formatWind(r.windKph, r.windMph)}
                </td>

                <td>${r.sky}</td>

            </tr>

        `).join("")


        : `

            <tr>

                <td class="empty" colspan="6">

                    No readings saved yet.

                </td>

            </tr>

        `;

}


// ========================================
// 13. SEARCH BUTTON
// ========================================

$("#search-form").addEventListener("submit", event => {

    event.preventDefault();

    const city = $("#city-input").value.trim();

    if (city) {

        loadWeather(city);

    }

});


// ========================================
// 14. GEOLOCATION
// ========================================

$("#geo-btn").addEventListener("click", () => {

    if (!navigator.geolocation) {

        return setStatus(
            "Geolocation not supported.",
            true
        );

    }


    setStatus("Finding your location...");


    navigator.geolocation.getCurrentPosition(

        position => {

            const lat = position.coords.latitude;

            const lon = position.coords.longitude;


            loadWeather(`${lat},${lon}`);

        },


        () => {

            setStatus(
                "Location permission denied.",
                true
            );

        }

    );

});


// ========================================
// 15. CELSIUS / FAHRENHEIT
// ========================================

$("#unit-toggle").addEventListener("click", event => {

    const btn = event.target.closest("button");

    if (!btn) return;


    state.unit = btn.dataset.unit;


    localStorage.setItem("sky_unit", state.unit);


    document.querySelectorAll(
        "#unit-toggle button"
    ).forEach(button => {

        button.classList.toggle(
            "active",
            button === btn
        );

    });


    render();

});


// ========================================
// 16. CLEAR HISTORY
// ========================================

$("#clear-history").addEventListener("click", () => {

    store.set("sky_searches", []);

    store.set("sky_readings", []);

    renderHistory();

});


// ========================================
// 17. WINDOW RESIZE
// ========================================

window.addEventListener("resize", () => {

    if (state.forecast) {

        renderForecast();

    }

});


// ========================================
// 18. APPLICATION START
// ========================================

(function init() {

    const savedUnit = localStorage.getItem("sky_unit");


    if (savedUnit === "C" || savedUnit === "F") {

        state.unit = savedUnit;

    }


    document.querySelectorAll(
        "#unit-toggle button"
    ).forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.unit === state.unit
        );

    });


    renderHistory();


    const lastCity =
        store.get("sky_searches")[0] || DEFAULT_CITY;


    loadWeather(lastCity);

})();