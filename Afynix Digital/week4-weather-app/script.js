/* ==========================================================
   WEEK 4 — SKYCAST WEATHER APP JAVASCRIPT
   Connects to Open-Meteo REST API & Geocoding API
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const weatherForm = document.getElementById('weatherForm');
    const cityInput = document.getElementById('cityInput');
    const geoBtn = document.getElementById('geoBtn');
    const errorMsg = document.getElementById('errorMsg');
    
    const cityNameEl = document.getElementById('cityName');
    const countryCodeEl = document.getElementById('countryCode');
    const temperatureEl = document.getElementById('temperature');
    const weatherIconEl = document.getElementById('weatherIcon');
    const conditionEl = document.getElementById('condition');
    const humidityEl = document.getElementById('humidity');
    const windSpeedEl = document.getElementById('windSpeed');
    const feelsLikeEl = document.getElementById('feelsLike');
    const uvIndexEl = document.getElementById('uvIndex');
    const lastUpdatedEl = document.getElementById('lastUpdated');
    const forecastGrid = document.getElementById('forecastGrid');

    // Weather WMO Code mapping to Condition Text and Icons
    const wmoWeatherMap = {
        0: { text: "Clear Sky", icon: "☀️" },
        1: { text: "Mainly Clear", icon: "🌤️" },
        2: { text: "Partly Cloudy", icon: "⛅" },
        3: { text: "Overcast", icon: "☁️" },
        45: { text: "Foggy", icon: "🌫️" },
        48: { text: "Depositing Rime Fog", icon: "🌫️" },
        51: { text: "Light Drizzle", icon: "🌧️" },
        61: { text: "Slight Rain", icon: "🌧️" },
        63: { text: "Moderate Rain", icon: "🌧️" },
        65: { text: "Heavy Rain", icon: "🌧️" },
        71: { text: "Slight Snow", icon: "❄️" },
        73: { text: "Moderate Snow", icon: "❄️" },
        95: { text: "Thunderstorm", icon: "⛈️" }
    };

    // Default load: Taxila, Pakistan
    fetchCityWeather("Taxila");

    if (weatherForm) {
        weatherForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = cityInput.value.trim();
            if (query) {
                fetchCityWeather(query);
            }
        });
    }

    if (geoBtn) {
        geoBtn.addEventListener('click', () => {
            if (navigator.geolocation) {
                geoBtn.textContent = '⏳ Locating...';
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const { latitude, longitude } = position.coords;
                        fetchWeatherByCoords(latitude, longitude, "My Current Location", "GPS");
                        geoBtn.textContent = '📍 My Location';
                    },
                    () => {
                        showError("Geolocation permission denied. Showing default city.");
                        geoBtn.textContent = '📍 My Location';
                    }
                );
            } else {
                showError("Geolocation is not supported by your browser.");
            }
        });
    }

    async function fetchCityWeather(city) {
        hideError();
        try {
            // Step 1: Geocoding search (count=10 to find exact match like Taxila, PK)
            const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=en&format=json`);
            const geoData = await geoRes.json();

            if (!geoData.results || geoData.results.length === 0) {
                showError(`City "${city}" not found. Please try another location.`);
                return;
            }

            // Prioritize Pakistan (PK) match for queries like Taxila, Islamabad, Lahore
            let location = geoData.results.find(loc => 
                (loc.country_code && loc.country_code.toUpperCase() === 'PK')
            ) || geoData.results[0];

            const { latitude, longitude, name, country_code } = location;

            fetchWeatherByCoords(latitude, longitude, name, country_code || "WORLD");

        } catch (err) {
            showError("Network error while searching city. Please try again.");
        }
    }

    async function fetchWeatherByCoords(lat, lon, cityName, countryCode) {
        hideError();
        try {
            // Step 2: Open-Meteo Weather API
            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
            const res = await fetch(weatherUrl);
            const data = await res.json();

            if (!data.current) {
                showError("Weather data unavailable for this location.");
                return;
            }

            // Update DOM Current Weather
            cityNameEl.textContent = cityName;
            countryCodeEl.textContent = countryCode;
            temperatureEl.textContent = Math.round(data.current.temperature_2m);
            humidityEl.textContent = `${data.current.relative_humidity_2m}%`;
            windSpeedEl.textContent = `${Math.round(data.current.wind_speed_10m)} km/h`;
            feelsLikeEl.textContent = `${Math.round(data.current.apparent_temperature)}°C`;
            uvIndexEl.textContent = "Moderate";
            lastUpdatedEl.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const code = data.current.weather_code;
            const weatherMeta = wmoWeatherMap[code] || { text: "Partly Cloudy", icon: "⛅" };
            conditionEl.textContent = weatherMeta.text;
            weatherIconEl.textContent = weatherMeta.icon;

            // Render 5-Day Forecast Grid
            renderForecast(data.daily);

        } catch (err) {
            showError("Failed to fetch live weather data. Check your internet connection.");
        }
    }

    function renderForecast(dailyData) {
        forecastGrid.innerHTML = '';
        if (!dailyData || !dailyData.time) return;

        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        for (let i = 1; i < Math.min(6, dailyData.time.length); i++) {
            const dateObj = new Date(dailyData.time[i]);
            const dayName = days[dateObj.getDay()];
            const maxTemp = Math.round(dailyData.temperature_2m_max[i]);
            const code = dailyData.weather_code[i];
            const meta = wmoWeatherMap[code] || { icon: "⛅" };

            const card = document.createElement('div');
            card.className = 'forecast-card';
            card.innerHTML = `
                <div class="forecast-day">${dayName}</div>
                <div class="forecast-icon">${meta.icon}</div>
                <div class="forecast-temp">${maxTemp}°C</div>
            `;
            forecastGrid.appendChild(card);
        }
    }

    function showError(msg) {
        errorMsg.textContent = msg;
        errorMsg.classList.remove('hidden');
    }

    function hideError() {
        errorMsg.textContent = '';
        errorMsg.classList.add('hidden');
    }
});