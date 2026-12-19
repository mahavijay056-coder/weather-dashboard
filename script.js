async function getWeather() {
    const city = document.getElementById("cityInput").value.trim();
    const error = document.getElementById("error");
    const result = document.getElementById("weatherResult");
    const forecast = document.getElementById("forecast");
    const forecastTitle = document.getElementById("forecastTitle");

    error.textContent = "";
    result.innerHTML = "";
    forecast.innerHTML = "";
    forecastTitle.textContent = "";

    if (city === "") {
        error.textContent = "Please enter a city name!";
        return;
    }

    try {
        // Get city coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to search city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Try another city.");
        }

        const location = geoData.results[0];
        const latitude = location.latitude;
        const longitude = location.longitude;

        // Get weather information
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const data = await weatherResponse.json();

        // Weather icon function
        function getIcon(code) {
            if (code === 0) return "☀️";
            if (code <= 3) return "⛅";
            if (code <= 48) return "🌫️";
            if (code <= 67) return "🌧️";
            if (code <= 77) return "❄️";
            if (code <= 82) return "🌦️";
            if (code <= 86) return "🌨️";
            return "⛈️";
        }

        // Display current weather
        result.innerHTML = `
            <h2>${location.name}, ${location.country}</h2>
            <h1>${getIcon(data.current.weather_code)}</h1>
            <h2>${data.current.temperature_2m}°C</h2>
            <p>Humidity: ${data.current.relative_humidity_2m}%</p>
            <p>Wind Speed: ${data.current.wind_speed_10m} km/h</p>
        `;

        // Display 5-day forecast
        forecastTitle.textContent = "5-Day Weather Forecast";

        data.daily.time.forEach((day, index) => {
            const card = document.createElement("div");
            card.className = "forecast-card";

            card.innerHTML = `
                <h4>${day}</h4>
                <h2>${getIcon(data.daily.weather_code[index])}</h2>
                <p>Max: ${data.daily.temperature_2m_max[index]}°C</p>
                <p>Min: ${data.daily.temperature_2m_min[index]}°C</p>
            `;

            forecast.appendChild(card);
        });

    } catch (err) {
        error.textContent = err.message;
    }
}
