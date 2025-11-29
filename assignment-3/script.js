const apiKey = '7e9b401c2b09774c22e913db82d498f9'; // Your API Key
const apiUrl = 'https://api.openweathermap.org/data/2.5/weather?units=metric&q=';
const forecastUrl = 'https://api.openweathermap.org/data/2.5/forecast?units=metric&q=';

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const loadingSpinner = document.getElementById('loading-spinner');
const searchIcon = document.getElementById('search-icon');
const searchText = document.getElementById('search-text');
const messageArea = document.getElementById('message-area');
const weatherDisplay = document.getElementById('weather-display');

const cityElement = document.getElementById('city');
const temperatureElement = document.getElementById('temperature');
const descriptionElement = document.getElementById('description');
const humidityElement = document.getElementById('humidity');
const windElement = document.getElementById('wind');
const iconElement = document.getElementById('icon');
const forecastContainer = document.getElementById('forecast-container');

/**
 * Shows a temporary message in the message area.
 * @param {string} message - The message content.
 * @param {string} type - 'error' or 'success' for styling.
 */
function showMessage(message, type) {
    messageArea.innerHTML = `<p class="${type === 'error' ? 'text-red-300' : 'text-green-300'} font-medium transition-opacity duration-300 opacity-100">${message}</p>`;
    setTimeout(() => {
        messageArea.innerHTML = '';
    }, 3000);
}

/**
 * Manages the loading state of the search button.
 * @param {boolean} isLoading - True to show spinner, false to hide.
 */
function setLoading(isLoading) {
    searchBtn.disabled = isLoading;
    if (isLoading) {
        loadingSpinner.classList.remove('hidden');
        searchIcon.classList.add('hidden');
        searchText.textContent = 'Loading...';
    } else {
        loadingSpinner.classList.add('hidden');
        searchIcon.classList.remove('hidden');
        searchText.textContent = 'Search';
    }
}

/**
 * Fetches current weather and 5-day forecast for a given city.
 * Implements basic error handling for city not found.
 * @param {string} city - The name of the city to search for.
 */
async function fetchWeather(city) {
    setLoading(true);
    messageArea.innerHTML = ''; // Clear previous messages
    weatherDisplay.classList.add('hidden'); // Hide display while fetching

    try {
        // Fetch Current Weather
        let response = await fetch(apiUrl + city + `&appid=${apiKey}`);
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error(`City not found: "${city}"`);
            }
            throw new Error('Could not fetch weather data.');
        }
        const currentData = await response.json();
        displayCurrentWeather(currentData);

        // Fetch 5-Day Forecast
        response = await fetch(forecastUrl + city + `&appid=${apiKey}`);
        if (!response.ok) {
            throw new Error('Could not fetch forecast data.');
        }
        const forecastData = await response.json();
        displayForecast(forecastData);

        weatherDisplay.classList.remove('hidden');
        weatherDisplay.classList.add('weather-display-visible');
        showMessage('Weather updated!', 'success');

    } catch (error) {
        showMessage(error.message, 'error');
        console.error('Weather Fetch Error:', error);
        // Reset to default state if fetch fails
        cityElement.textContent = 'City';
        temperatureElement.textContent = '--°C';
        descriptionElement.textContent = 'Description';
        humidityElement.textContent = '--%';
        windElement.textContent = '-- m/s';
        iconElement.src = '';
        forecastContainer.innerHTML = '';

    } finally {
        setLoading(false);
    }
}

/**
 * Updates the UI with the current weather data.
 * @param {object} data - The current weather data object.
 */
function displayCurrentWeather(data) {
    cityElement.textContent = data.name;
    temperatureElement.textContent = `${data.main.temp.toFixed(0)}°C`;
    descriptionElement.textContent = data.weather[0].description;
    humidityElement.textContent = `${data.main.humidity}%`;
    windElement.textContent = `${data.wind.speed.toFixed(1)} m/s`;
    iconElement.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

/**
 * Updates the UI with the 5-day forecast data.
 * @param {object} data - The forecast data object.
 */
function displayForecast(data) {
    forecastContainer.innerHTML = '';
    const dailyForecasts = {};

    // Group the 3-hour forecasts by day, prioritizing the entry closest to noon
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000).toDateString();
        const hour = new Date(item.dt * 1000).getHours();
        if (!dailyForecasts[date] || Math.abs(hour - 12) < Math.abs(new Date(dailyForecasts[date].dt * 1000).getHours() - 12)) {
            dailyForecasts[date] = item;
        }
    });

    // Skip the current day and show the next 5 days
    Object.values(dailyForecasts).slice(1, 6).forEach(day => {
        const dateObj = new Date(day.dt * 1000);
        const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
        const date = dateObj.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' });

        const forecastItem = document.createElement('div');
        forecastItem.className = 'flex-shrink-0 w-32 p-4 text-center rounded-xl bg-white bg-opacity-10 transition-transform duration-300 hover:scale-[1.05] cursor-default';
        forecastItem.innerHTML = `
            <p class="font-semibold text-lg">${weekday}</p>
            <p class="text-xs text-gray-300 mb-2">${date}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="Weather Icon" class="w-12 h-12 mx-auto">
            <p class="mt-2 text-xl font-bold">${day.main.temp.toFixed(0)}°C</p>
            <p class="text-sm capitalize text-gray-300">${day.weather[0].description}</p>
        `;
        forecastContainer.appendChild(forecastItem);
    });
}

// --- Event Listeners and Initialization ---

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeather(city);
        cityInput.value = ''; // Clear input after successful search
    } else {
        showMessage('Please enter a city name to search.', 'error');
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

// Initial Load: Fetch weather for a default city on page load
document.addEventListener('DOMContentLoaded', () => {
    fetchWeather('London');
});