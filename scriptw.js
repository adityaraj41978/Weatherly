
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-btn");
const suggestionsContainer = document.getElementById("suggestions");

let searchTimeout;
let locations = [];
cityInput.addEventListener("input", function() {

    clearTimeout(searchTimeout);

    const query = cityInput.value.trim();

    if (query.length < 2) {
        suggestionsContainer.style.display = "none";
        return;
    }

    searchTimeout = setTimeout(() => {
        searchLocations(query);
    }, 300);

});

// Search button
searchButton.addEventListener("click", function() {

    const city = cityInput.value.trim();

    if (city === "") {
        alert("Please enter a city name!");
        return;
    }

    document.getElementById("city-name").textContent = city;

    getCoordinates(city);

});


// Get city coordinates
async function getCoordinates(city) {

    try {
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const response = await fetch(url);
        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            alert("City not found!");
            return;
        }

        const latitude = data.results[0].latitude;
        const longitude = data.results[0].longitude;

        await getWeather(latitude, longitude);

    } catch (error) {
        console.error("Geocoding error:", error);
    }

}


// Get weather information

async function getWeather(latitude, longitude) {

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=10`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather API request failed: " + response.status);
        }

        const data = await response.json();
        console.log("5-Day Forecast:", data.daily);

        const forecastContainer = document.getElementById("forecast-container");

        forecastContainer.innerHTML = "";

        for (let i = 0; i < 10; i++) {

            const date = data.daily.time[i];

            const maxTemp = data.daily.temperature_2m_max[i];

            const minTemp = data.daily.temperature_2m_min[i];

            const weatherCode = data.daily.weather_code[i];

            const icon = getWeatherIcon(weatherCode);

            const day = new Date(date).toLocaleDateString("en-US", {
                weekday: "short"
            });

            forecastContainer.innerHTML += `
                <div class="forecast-card">
                    <h3>${day}</h3>
                    <div>${icon}</div>
                    <p>${maxTemp}°C / ${minTemp}°C</p>
                </div>
            `;
            

        }


        // Display temperature
        document.getElementById("temperature").textContent =
            data.current.temperature_2m + "°C";

        // Display humidity
        document.getElementById("humidity").textContent =
            data.current.relative_humidity_2m + "%";

        // Display wind speed
        document.getElementById("wind-speed").textContent =
            data.current.wind_speed_10m + " km/h";

        // Display weather condition
        const weatherCode = data.current.weather_code;
        console.log("Gangtok weather code:", weatherCode);
        console.log("Weather description:", getWeatherDescription(weatherCode));
        const weatherCard = document.querySelector(".weather-card");

        weatherCard.classList.remove(
            "fog", "drizzle", "rainy", "snow", "storm"
        );

        if (weatherCode === 45 || weatherCode === 48) {
            weatherCard.classList.add("fog");
        }
        else if (
            (weatherCode >= 51 && weatherCode <= 55) ||
            (weatherCode >= 56 && weatherCode <= 57)
        ) {
            weatherCard.classList.add("drizzle");
        }       
        else if (
            (weatherCode >= 61 && weatherCode <= 67) ||
            (weatherCode >= 80 && weatherCode <= 82)
        ) {
            weatherCard.classList.add("rainy");
        }
        else if (
            (weatherCode >= 71 && weatherCode <= 77) ||
            weatherCode === 85 ||
            weatherCode === 86
        ) {
            weatherCard.classList.add("snow");
        }
        else if (weatherCode >= 95 && weatherCode <= 99) {
            weatherCard.classList.add("storm");
        }   
        else if (weatherCode === 0 || weatherCode === 1) {
            weatherCard.classList.add("sunny");
        }
        else if (weatherCode === 2 || weatherCode === 3) {
            weatherCard.classList.add("cloudy");
        }
        
        console.log("Weather code:", weatherCode);
        console.log("Weather card classes:", weatherCard.className);

        

        

        
        document.getElementById("weather-icon").textContent =
            getWeatherIcon(weatherCode);

        const description = getWeatherDescription(weatherCode);

        document.getElementById("weather-condition").textContent = description;

        // Debugging
        console.log("Weather code:", weatherCode);
        console.log("Full current data:", data.current);

    } catch (error) {
        console.error("Weather error:", error);
    }
}


function getWeatherDescription(code) {

    const descriptions = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",

        45: "Fog",
        48: "Depositing Rime Fog",

        51: "Light Drizzle",
        53: "Moderate Drizzle",
        55: "Dense Drizzle",
        56: "Light Freezing Drizzle",
        57: "Dense Freezing Drizzle",

        61: "Slight Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        66: "Light Freezing Rain",
        67: "Heavy Freezing Rain",

        71: "Slight Snowfall",
        73: "Moderate Snowfall",
        75: "Heavy Snowfall",
        77: "Snow Grains",

        80: "Slight Rain Showers",
        81: "Moderate Rain Showers",
        82: "Heavy Rain Showers",

        85: "Slight Snow Showers",
        86: "Heavy Snow Showers",

        95: "Thunderstorm",
        96: "Thunderstorm with Slight Hail",
        97: "Heavy Thunderstorm",
        99: "Thunderstorm with Heavy Hail"
    };

    return descriptions[code] || "Unknown Weather";
}

function getWeatherIcon(code) {

    const icons = {
        0: "☀️",
        1: "🌤️",
        2: "⛅",
        3: "☁️",

        45: "🌫️",
        48: "🌫️",

        51: "🌦️",
        53: "🌦️",
        55: "🌧️",
        56: "🌧️",
        57: "🌧️",

        61: "🌧️",
        63: "🌧️",
        65: "🌧️",
        66: "🌧️",
        67: "🌧️",

        71: "🌨️",
        73: "🌨️",
        75: "❄️",
        77: "❄️",

        80: "🌦️",
        81: "🌧️",
        82: "🌧️",

        85: "🌨️",
        86: "❄️",

        95: "⛈️",
        96: "⛈️",
        97: "⛈️",
        99: "⛈️"
    };

    return icons[code] || "🌡️";
}
async function searchLocations(query) {

    try {
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=7&language=en&format=json`;

        const response = await fetch(url);
        const data = await response.json();

        locations = data.results || [];

        suggestionsContainer.innerHTML = "";

        if (locations.length === 0) {
            suggestionsContainer.innerHTML =
                "<div class='suggestion-item'>No locations found</div>";

            suggestionsContainer.style.display = "block";
            return;
        }

        locations.forEach((place, index) => {

            const item = document.createElement("div");
            item.className = "suggestion-item";

            item.innerHTML = `
                <strong>${place.name}</strong>
                <small>
                    ${[place.admin1, place.country].filter(Boolean).join(", ")}
                </small>
            `;

            item.addEventListener("click", function() {
                selectLocation(index);
            });

            suggestionsContainer.appendChild(item);

        });

        suggestionsContainer.style.display = "block";

    } catch (error) {
        console.error("Location search error:", error);
    }
}
function selectLocation(index) {

    const place = locations[index];

    cityInput.value = place.name;

    document.getElementById("city-name").textContent =
        place.name + ", " + place.country;

    suggestionsContainer.style.display = "none";

    getWeather(place.latitude, place.longitude);
}
