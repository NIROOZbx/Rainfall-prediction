// Weather & Rainfall Prediction System - Frontend Logic

// DOM Elements - Weather Search
const weatherForm = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const loadingIndicator = document.getElementById('loadingIndicator');
const weatherError = document.getElementById('weatherError');
const weatherResults = document.getElementById('weatherResults');
const cityName = document.getElementById('cityName');
const weatherDescription = document.getElementById('weatherDescription');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const humidity = document.getElementById('humidity');
const pressure = document.getElementById('pressure');
const predictBtn = document.getElementById('predictBtn');
const predictionSection = document.getElementById('predictionSection');

// DOM Elements - Prediction Results
const predictionLoading = document.getElementById('predictionLoading');
const predictionError = document.getElementById('predictionError');
const predictionResults = document.getElementById('predictionResults');
const rainIcon = document.getElementById('rainIcon');
const predictionText = document.getElementById('predictionText');
const probabilityText = document.getElementById('probabilityText');
const probabilityBar = document.getElementById('probabilityBar');

// DOM Elements - Custom Prediction
const rainfallForm = document.getElementById('rainfallForm');
const temperatureInput = document.getElementById('temperatureInput');
const humidityInput = document.getElementById('humidityInput');
const pressureInput = document.getElementById('pressureInput');
const customPredictionLoading = document.getElementById('customPredictionLoading');
const customPredictionError = document.getElementById('customPredictionError');
const customPredictionResults = document.getElementById('customPredictionResults');
const customRainIcon = document.getElementById('customRainIcon');
const customPredictionText = document.getElementById('customPredictionText');
const customProbabilityText = document.getElementById('customProbabilityText');
const customProbabilityBar = document.getElementById('customProbabilityBar');

// Store current weather data for prediction
let currentWeatherData = null;

// Initialize prediction chart
let predictionChart = null;

// Rain animation variables
let rainContainer = null;
let isRaining = false;

// Weather Search Functionality
if (weatherForm) {
    weatherForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const city = cityInput.value.trim();
        if (!city) return;
        
        // Reset previous results
        weatherResults.classList.add('d-none');
        weatherError.classList.add('d-none');
        predictionSection.classList.add('d-none');
        
        // Show loading
        loadingIndicator.classList.remove('d-none');
        
        // Fetch weather data
        fetchWeatherData(city);
    });
}

// Rainfall Prediction Form
if (rainfallForm) {
    rainfallForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const temp = parseFloat(temperatureInput.value);
        const humid = parseFloat(humidityInput.value);
        const press = parseFloat(pressureInput.value);
        
        // Reset previous results
        customPredictionResults.classList.add('d-none');
        customPredictionError.classList.add('d-none');
        
        // Show loading
        customPredictionLoading.classList.remove('d-none');
        
        // Make prediction request
        makePrediction(temp, humid, press, 'custom');
    });
}

// Predict button click handler
if (predictBtn) {
    predictBtn.addEventListener('click', function() {
        if (!currentWeatherData) return;
        
        // Reset previous prediction
        predictionResults.classList.add('d-none');
        predictionError.classList.add('d-none');
        
        // Show loading and prediction section
        predictionSection.classList.remove('d-none');
        predictionLoading.classList.remove('d-none');
        
        // Make prediction with current weather data
        makePrediction(
            currentWeatherData.temperature.celsius,
            currentWeatherData.humidity,
            currentWeatherData.pressure,
            'current'
        );
    });
}

// Fetch weather data for a city
function fetchWeatherData(city) {
    fetch(`/api/weather?city=${encodeURIComponent(city)}`)
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.error || `HTTP error! Status: ${response.status}`);
                });
            }
            return response.json();
        })
        .then(data => {
            // Hide loading
            loadingIndicator.classList.add('d-none');
            
            // Store current weather data
            currentWeatherData = data;
            
            // Populate weather data
            cityName.textContent = `${data.city}, ${data.country}`;
            weatherDescription.textContent = data.weather.description.charAt(0).toUpperCase() + data.weather.description.slice(1);
            weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather.icon}@2x.png`;
            temperature.textContent = `${data.temperature.celsius}°C`;
            humidity.textContent = `${data.humidity}%`;
            pressure.textContent = `${data.pressure} hPa`;
            
            // Show results
            weatherResults.classList.remove('d-none');
        })
        .catch(error => {
            // Hide loading
            loadingIndicator.classList.add('d-none');
            
            // Show error
            weatherError.textContent = error.message || 'Failed to fetch weather data';
            weatherError.classList.remove('d-none');
        });
}

// Make rainfall prediction
function makePrediction(temp, humid, press, source) {
    const predictionData = {
        temperature: temp,
        humidity: humid,
        pressure: press
    };
    
    fetch('/api/predict', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(predictionData)
    })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.error || `HTTP error! Status: ${response.status}`);
                });
            }
            return response.json();
        })
        .then(result => {
            // Handle prediction display based on source
            if (source === 'current') {
                displayPrediction(result);
            } else {
                displayCustomPrediction(result, predictionData);
            }
        })
        .catch(error => {
            // Handle errors based on source
            if (source === 'current') {
                predictionLoading.classList.add('d-none');
                predictionError.textContent = error.message || 'Failed to make prediction';
                predictionError.classList.remove('d-none');
            } else {
                customPredictionLoading.classList.add('d-none');
                customPredictionError.textContent = error.message || 'Failed to make prediction';
                customPredictionError.classList.remove('d-none');
            }
        });
}

// Display prediction results
function displayPrediction(result) {
    // Hide loading
    predictionLoading.classList.add('d-none');
    
    // Set prediction text
    predictionText.textContent = result.message;
    probabilityText.textContent = `Probability: ${result.probability_percent}`;
    
    // Set probability bar
    const probability = parseFloat(result.probability * 100);
    probabilityBar.style.width = `${probability}%`;
    probabilityBar.setAttribute('aria-valuenow', probability);
    
    // Set color based on prediction
    if (result.prediction === 1) {
        rainIcon.className = 'fas fa-cloud-showers-heavy rain-status-high';
        probabilityBar.className = 'progress-bar progress-bar-striped progress-bar-animated bg-primary';
        
        // Create rain animation if not already present
        createRainAnimation();
    } else {
        rainIcon.className = 'fas fa-sun rain-status-none';
        probabilityBar.className = 'progress-bar progress-bar-striped progress-bar-animated bg-success';
        
        // Remove rain animation if present
        removeRainAnimation();
    }
    
    // Show results
    predictionResults.classList.remove('d-none');
}

// Display custom prediction results
function displayCustomPrediction(result, inputData) {
    // Hide loading
    customPredictionLoading.classList.add('d-none');
    
    // Set prediction text
    customPredictionText.textContent = result.message;
    customProbabilityText.textContent = `Probability: ${result.probability_percent}`;
    
    // Set probability bar
    const probability = parseFloat(result.probability * 100);
    customProbabilityBar.style.width = `${probability}%`;
    customProbabilityBar.setAttribute('aria-valuenow', probability);
    
    // Set icon and color based on prediction
    if (result.prediction === 1) {
        customRainIcon.className = 'fas fa-cloud-showers-heavy rain-status-high';
        customProbabilityBar.className = 'progress-bar progress-bar-striped progress-bar-animated bg-primary';
        
        // Create rain animation if not already present
        createRainAnimation();
    } else {
        customRainIcon.className = 'fas fa-sun rain-status-none';
        customProbabilityBar.className = 'progress-bar progress-bar-striped progress-bar-animated bg-success';
        
        // Remove rain animation if present
        removeRainAnimation();
    }
    
    // Show results
    customPredictionResults.classList.remove('d-none');
    
    // Create or update chart
    updatePredictionChart(result, inputData);
}

// Create/update prediction chart
function updatePredictionChart(result, inputData) {
    const chartCanvas = document.getElementById('predictionChart');
    if (!chartCanvas) return;
    
    // Destroy existing chart if it exists
    if (predictionChart) {
        predictionChart.destroy();
    }
    
    // Format data for chart
    const rainProb = result.probability * 100;
    const noRainProb = 100 - rainProb;
    
    // Create new chart
    predictionChart = new Chart(chartCanvas, {
        type: 'doughnut',
        data: {
            labels: ['Rain', 'No Rain'],
            datasets: [{
                data: [rainProb, noRainProb],
                backgroundColor: [
                    'rgba(13, 110, 253, 0.8)',
                    'rgba(32, 201, 151, 0.8)'
                ],
                borderColor: [
                    'rgba(13, 110, 253, 1)',
                    'rgba(32, 201, 151, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw.toFixed(1) + '%';
                            return label + ': ' + value;
                        }
                    }
                },
                title: {
                    display: true,
                    text: 'Rainfall Prediction Results',
                    font: {
                        size: 16
                    }
                }
            }
        }
    });
}

// Create rain animation
function createRainAnimation() {
    // If already raining, don't create duplicate animations
    if (isRaining) return;
    
    // Create rain container if it doesn't exist
    if (!rainContainer) {
        rainContainer = document.createElement('div');
        rainContainer.className = 'rain-container';
        document.body.appendChild(rainContainer);
    }
    
    // Create raindrops
    const dropCount = Math.floor(window.innerWidth / 10); // Number of raindrops based on screen width
    
    for (let i = 0; i < dropCount; i++) {
        createRaindrop();
    }
    
    isRaining = true;
}

// Create a single raindrop
function createRaindrop() {
    const drop = document.createElement('div');
    drop.className = 'raindrop';
    
    // Random horizontal position
    const leftPos = Math.random() * 100;
    drop.style.left = `${leftPos}%`;
    
    // Random drop size
    const size = (Math.random() * 0.5) + 0.5; // 0.5 to 1
    drop.style.width = `${1 + size}px`;
    drop.style.height = `${10 + (size * 15)}px`;
    
    // Random opacity
    drop.style.opacity = 0.2 + (Math.random() * 0.6);
    
    // Random fall duration
    const duration = 0.5 + (Math.random() * 0.7);
    drop.style.animation = `rain-fall ${duration}s linear infinite`;
    
    // Random delay
    drop.style.animationDelay = `${Math.random() * 2}s`;
    
    // Add to container
    rainContainer.appendChild(drop);
    
    return drop;
}

// Remove rain animation
function removeRainAnimation() {
    if (rainContainer && isRaining) {
        // Clear all raindrops
        while (rainContainer.firstChild) {
            rainContainer.removeChild(rainContainer.firstChild);
        }
        
        isRaining = false;
    }
}
