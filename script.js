
const inputValue = document.querySelector("#input");
const submitBtn = document.querySelector("#submit");
const tempNormal = document.querySelector("#current_temp");
const cityName = document.querySelector("#city");
const countryEl = document.querySelector("#country");
const dateEl = document.querySelector("#date");
const weatherEl = document.querySelector("#Weather");
const weatherDesc = document.querySelector("#weather_desc");
const tempMin = document.querySelector("#min_temp");
const humidity = document.querySelector("#humidity");
const wind = document.querySelector("#wind");
const feelsLike = document.querySelector("#feels_like");
const statusEl = document.querySelector("#status");
const bgLayer = document.querySelector("#bgLayer");
const rainOverlay = document.querySelector("#rainOverlay");
const snowOverlay = document.querySelector("#snowOverlay");

// ── Today's date ──────────────────────────────
const now = new Date();
dateEl.innerText = now.toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
});

// ── Search triggers ───────────────────────────
submitBtn.addEventListener("click", () => {
    const val = inputValue.value.trim();
    if (!val) { showStatus("Please enter a city name."); return; }
    fetchWeather(val);
});
inputValue.addEventListener("keydown", e => {
    if (e.key === "Enter") submitBtn.click();
});

// ── Fetch & render ────────────────────────────
async function fetchWeather(city) {
    showStatus("Fetching weather…");
    try {
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=046c6be660a96a6514e5af0d123fb223&units=metric`);
        const result = await res.json();

        if (result.cod !== 200) { showStatus("City not found. Try again."); return; }

        // Temperatures
        tempNormal.innerText = Math.round(result.main.temp) + "°";
        tempMin.innerText = Math.round(result.main.temp_min) + "°C";
        feelsLike.innerText = Math.round(result.main.feels_like) + "°C";

        // Location
        cityName.innerText = result.name;
        countryEl.innerText = result.sys.country || "";

        // Weather condition
        const condition = result.weather[0].main;          // e.g. "Clear"
        const desc = result.weather[0].description;   // e.g. "clear sky"
        weatherEl.innerText = condition;
        weatherDesc.innerText = desc.charAt(0).toUpperCase() + desc.slice(1);

        // Details
        humidity.innerText = result.main.humidity + "%";
        wind.innerText = result.wind.speed + " m/s";

        // 🎨 Dynamic background
        setBackground(condition);

        showStatus("");
    } catch (err) {
        console.error(err);
        showStatus("Something went wrong. Check your connection.");
    }
}

// ── Background switcher ───────────────────────
function setBackground(condition) {
    // Clear all current weather classes
    const allWeatherClasses = [
        "weather-default", "weather-clear", "weather-clouds",
        "weather-rain", "weather-drizzle", "weather-thunderstorm",
        "weather-snow", "weather-mist", "weather-fog",
        "weather-haze", "weather-smoke", "weather-dust", "weather-ash"
    ];
    bgLayer.classList.remove(...allWeatherClasses);

    // Map OpenWeatherMap main → our CSS class
    const map = {
        "Clear": "weather-clear",
        "Clouds": "weather-clouds",
        "Rain": "weather-rain",
        "Drizzle": "weather-drizzle",
        "Thunderstorm": "weather-thunderstorm",
        "Snow": "weather-snow",
        "Mist": "weather-mist",
        "Fog": "weather-fog",
        "Haze": "weather-haze",
        "Smoke": "weather-smoke",
        "Dust": "weather-dust",
        "Ash": "weather-ash",
        "Squall": "weather-thunderstorm",
        "Tornado": "weather-thunderstorm",
    };

    const cls = map[condition] || "weather-default";
    bgLayer.classList.add(cls);

    // Particle overlays
    const isRain = ["weather-rain", "weather-drizzle", "weather-thunderstorm"].includes(cls);
    const isSnow = cls === "weather-snow";

    // Rain drops
    if (isRain) {
        spawnRain();
        rainOverlay.classList.add("active");
    } else {
        rainOverlay.classList.remove("active");
        rainOverlay.innerHTML = "";
    }

    // Snowflakes
    if (isSnow) {
        spawnSnow();
        snowOverlay.classList.add("active");
    } else {
        snowOverlay.classList.remove("active");
        snowOverlay.innerHTML = "";
    }
}

// ── Rain particles ─────────────────────────────
function spawnRain() {
    rainOverlay.innerHTML = "";
    for (let i = 0; i < 80; i++) {
        const drop = document.createElement("div");
        drop.className = "rain-drop";
        const left = Math.random() * 110 - 5;
        const height = 12 + Math.random() * 28; // px
        const dur = 0.5 + Math.random() * 0.7;
        const delay = Math.random() * 2;
        drop.style.cssText = `
            left:${left}%;
            height:${height}px;
            animation-duration:${dur}s;
            animation-delay:-${delay}s;
        `;
        rainOverlay.appendChild(drop);
    }
}

// ── Snow particles ─────────────────────────────
function spawnSnow() {
    snowOverlay.innerHTML = "";
    for (let i = 0; i < 60; i++) {
        const flake = document.createElement("div");
        flake.className = "snowflake";
        const left = Math.random() * 110 - 5;
        const size = 4 + Math.random() * 8;
        const dur = 4 + Math.random() * 6;
        const delay = Math.random() * 8;
        flake.style.cssText = `
            left:${left}%;
            width:${size}px; height:${size}px;
            animation-duration:${dur}s;
            animation-delay:-${delay}s;
            opacity:${0.4 + Math.random() * 0.6};
        `;
        snowOverlay.appendChild(flake);
    }
}

function showStatus(msg) {
    statusEl.innerText = msg;
}
