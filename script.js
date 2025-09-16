const btn = document.getElementById('btn');
const out = document.getElementById('out');
const cityInput = document.getElementById('city');

btn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (!city) {
    out.textContent = '⚠️ Please enter a city name.';
    return;
  }
  getWeatherForCity(city);
});

async function getWeatherForCity(city) {
  out.textContent = '🔍 Searching location…';
  try {
    // 1) Geocode city -> lat/lon
    const geoUrl = 'https://geocoding-api.open-meteo.com/v1/search?name='
                 + encodeURIComponent(city) + '&count=1';
    const geoResp = await fetch(geoUrl);
    if (!geoResp.ok) throw new Error('Geocoding failed');
    const geoJson = await geoResp.json();
    if (!geoJson.results || geoJson.results.length === 0) {
      out.textContent = '❌ Location not found. Try another city.';
      return;
    }
    const loc = geoJson.results[0];
    const lat = loc.latitude, lon = loc.longitude;
    const name = loc.name + (loc.country ? ', ' + loc.country : '');

    out.textContent = `📍 Found: ${name}. Fetching weather…`;

    // 2) Fetch current weather
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`;
    const wResp = await fetch(weatherUrl);
    if (!wResp.ok) throw new Error('Weather fetch failed');
    const wJson = await wResp.json();
    if (!wJson.current_weather) {
      out.textContent = '⚠️ No current weather available.';
      return;
    }

    const cw = wJson.current_weather;
    out.innerHTML = `
      <h3>📍 ${name}</h3>
      🕒 ${cw.time} <span class="small">(${wJson.timezone || 'local'})</span><br/><br/>
      <div>
        🌡️ <strong>${cw.temperature}°C</strong><br/>
        💨 Wind: ${cw.windspeed} km/h <br/>
        🧭 Direction: ${cw.winddirection}°<br/>
        🌤️ Weather code: ${cw.weathercode}
      </div>
      <div class="small" style="margin-top:8px">Source: Open-Meteo</div>
    `;
  } catch (err) {
    console.error(err);
    out.textContent = '⚠️ Error: ' + (err.message || 'Something went wrong.');
  }
}
