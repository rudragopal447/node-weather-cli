# node-weather-cli

Simple command-line application that fetches current weather for a given city.

Usage

Run:

```
node index.js "New York"
```

Examples

- `node index.js "London"`
- `node index.js "San Francisco"`

How it works

- Geocoding: Uses Nominatim (OpenStreetMap) to convert a city name to latitude/longitude.
- Weather: Uses Open-Meteo's free API to fetch current weather (no API key required).

Notes

- This project intentionally avoids third-party npm dependencies to keep the footprint tiny.
- If you plan to publish or run many requests, please respect the upstream APIs' rate limits.
