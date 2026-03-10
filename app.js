const fetchBtn = document.getElementById('fetch-btn');
const latInput = document.getElementById('lat');
const lonInput = document.getElementById('lon');
const downloadBtn = document.getElementById('download-btn');
const dashboard = document.getElementById('dashboard');
const emptyState = document.getElementById('empty-state');
const loader = document.getElementById('loader');


let weatherChart = null;
let currentWeatherData = null;

fetchBtn.addEventListener('click', async () => {
    const lat = latInput.value.trim();
    const lon = lonInput.value.trim();

    if (!lat || !lon) {
        alert('Please enter both Latitude and Longitude');
        return;
    }

    showLoader(true);

    try {
        const data = await fetchWeatherData(lat, lon);
        currentWeatherData = data;

        await renderDashboard(data, `${lat}, ${lon}`);
    } catch (error) {
        console.error(error);
        alert(error.message || 'Error occurred while processing request.');
    } finally {
        showLoader(false);
    }
});

downloadBtn.addEventListener('click', () => {
    if (!currentWeatherData) return;
    downloadCSV(currentWeatherData);
});

async function fetchWeatherData(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&past_days=20&hourly=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,uv_index`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch weather data');
    return await response.json();
}

async function renderDashboard(data, locationName) {
    emptyState.classList.add('hidden');
    dashboard.classList.remove('hidden');

    const hourly = data.hourly;
    const labels = hourly.time.map(t => new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric' }));

    const temps = hourly.temperature_2m;
    const humidity = hourly.relative_humidity_2m;
    const precip = hourly.precipitation;
    const uv = hourly.uv_index;

    const avgTemp = (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1);
    const avgHumid = (humidity.reduce((a, b) => a + b, 0) / humidity.length).toFixed(0);
    const totalRain = precip.reduce((a, b) => a + b, 0).toFixed(1);
    const avgUV = (uv.reduce((a, b) => a + b, 0) / uv.length).toFixed(1);

    document.getElementById('avg-temp').innerText = `${avgTemp}°C`;
    document.getElementById('avg-humidity').innerText = `${avgHumid}%`;
    document.getElementById('total-rain').innerText = `${totalRain} mm`;
    document.getElementById('avg-uv').innerText = avgUV;

    updateChart(labels, temps, precip);

    // AI Crop Recommendation
    // Removed AI Crop Recommendation functionality
}

function updateChart(labels, temps, precip) {
    const ctx = document.getElementById('weatherChart').getContext('2d');
    if (weatherChart) weatherChart.destroy();

    const dailyLabels = labels.filter((_, i) => i % 24 === 0);
    const dailyTemps = temps.filter((_, i) => i % 24 === 0);
    const dailyPrecip = [];
    for (let i = 0; i < precip.length; i += 24) {
        dailyPrecip.push(precip.slice(i, i + 24).reduce((a, b) => a + b, 0));
    }

    weatherChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dailyLabels,
            datasets: [
                {
                    label: 'Temp (°C)',
                    data: dailyTemps,
                    borderColor: '#00f2fe',
                    backgroundColor: 'rgba(0, 242, 254, 0.1)',
                    yAxisID: 'y',
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Rain (mm)',
                    data: dailyPrecip,
                    borderColor: '#2ecc71',
                    backgroundColor: 'rgba(46, 204, 113, 0.2)',
                    type: 'bar',
                    yAxisID: 'y1',
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
                y1: { position: 'right', grid: { drawOnChartArea: false }, ticks: { color: '#94a3b8' } },
                x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            },
            plugins: { legend: { labels: { color: '#f8fafc' } } }
        }
    });
}

function downloadCSV(data) {
    const hourly = data.hourly;
    let csv = 'Timestamp,Temperature_2m,Humidity_2m,Precipitation,WindSpeed_10m,UV_Index\n';

    for (let i = 0; i < hourly.time.length; i++) {
        csv += `${hourly.time[i]},${hourly.temperature_2m[i]},${hourly.relative_humidity_2m[i]},${hourly.precipitation[i]},${hourly.wind_speed_10m[i]},${hourly.uv_index[i]}\n`;
    }

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weather_data_hourly_export.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}

function showLoader(show) {
    loader.classList.toggle('hidden', !show);
}
