#!/usr/bin/env node
const https = require('https');
const { URL } = require('url');

function getJSON(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers }, (res) => {
      const { statusCode } = res;
      if (statusCode !== 200) {
        res.resume();
        return reject(new Error(`Request Failed. Status Code: ${statusCode}`));
      }
      let raw = '';
      res.on('data', (chunk) => raw += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(raw);
          resolve(parsed);
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', (e) => reject(e));
  });
}

const weatherCodes = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snow fall',
  73: 'Moderate snow fall',
  75: 'Heavy snow fall',
  77: 'Snow grains',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail'
};

async function main() {
  const city = process.argv.slice(2).join(' ').trim();
  if (!city) {
    console.error('Usage: node index.js "City Name"');
    process.exit(1);
  }
  try {
    const nominatimUrl = new URL('https://nominatim.openstreetmap.org/search');
    nominatimUrl.searchParams.set('q', city);
    nominatimUrl.searchParams.set('format', 'json');
    nominatimUrl.searchParams.set('limit', '1');
    nominatimUrl.searchParams.set('addressdetails', '1');

    const geo = await getJSON(nominatimUrl.toString(), { 'User-Agent': 'node-weather-cli (github.com)' });
    if (!Array.isArray(geo) || geo.length === 0) {
      console.error(`City not found: ${city}`);
      process.exit(2);
    }
    const place = geo[0];
    const lat = place.lat;
    const lon = place.lon;
    const display_name = (place.display_name || city).split(',')[0];

    const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
    weatherUrl.searchParams.set('latitude', lat);
    weatherUrl.searchParams.set('longitude', lon);
    weatherUrl.searchParams.set('current_weather', 'true');
    weatherUrl.searchParams.set('temperature_unit', 'celsius');

    const weather = await getJSON(weatherUrl.toString());
    if (!weather || !weather.current_weather) {
      console.error('Weather data unavailable.');
      process.exit(3);
    }
    const cw = weather.current_weather;
    const temp = cw.temperature;
    const code = cw.weathercode;
    const desc = weatherCodes[code] || `Code ${code}`;
    console.log(`Weather in ${display_name}: ${temp}°C, ${desc}`);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(4);
  }
}

main();
