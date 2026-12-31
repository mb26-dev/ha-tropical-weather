<p align="center">
  <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/banner.jpg" alt="Tropical Weather Card" width="100%">
</p>

<p align="center"><b>A Home Assistant weather card built for the tropics</b><br>
Monsoon downpours · heat stress · thunderstorms · cyclones · tides · and what the weather means for your day</p>

<p align="center">
  <a href="https://github.com/hacs/integration"><img src="https://img.shields.io/badge/HACS-Default-41BDF5.svg" alt="HACS Default"></a>
  <img src="https://img.shields.io/badge/Home%20Assistant-2024.1%2B-03a9f4" alt="Home Assistant 2024.1+">
  <a href="https://github.com/mb26-dev/ha-tropical-weather/releases"><img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/.github/badge-release.svg?v=1.13.0" alt="Release v1.13.0"></a>
  <img src="https://img.shields.io/badge/languages-19-d4af37" alt="19 languages">
  <a href="https://ko-fi.com/mb26dev"><img src="https://img.shields.io/badge/Ko--fi-Buy%20me%20a%20coffee-FF5E5B?logo=ko-fi&logoColor=white" alt="Buy me a coffee on Ko-fi"></a>
</p>

Most weather cards are made for four seasons. In the tropics the questions are different: *Will the afternoon downpour hit before I get home? Is 35 °C feels-like normal today or dangerous? Is that thunderstorm coming towards us? Can the dog walk on the road yet? Will the laundry dry?*

**Tropical Weather Card** answers them in one card instead of a stack of five, using your weather integration plus the sensors you already have.

## Screenshots

<table>
  <tr>
    <td align="center" valign="top" width="58%">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/card-desktop.jpg" alt="Tropical Weather Card on a wide dashboard column" width="100%"><br>
      <sub><b>Wide column</b> – sky scene, rain outlook, day planner, tropical tiles, wind compass with 24 h graph, week strip and hourly chart.</sub>
    </td>
    <td align="center" valign="top" width="21%">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/card-phone.jpg" alt="Tropical Weather Card on a phone" width="100%"><br>
      <sub><b>Phone</b> – the layout adapts to the card width.</sub>
    </td>
    <td align="center" valign="top" width="21%">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/card-thai.jpg" alt="Tropical Weather Card in Thai" width="100%"><br>
      <sub><b>Thai</b> – one of 19 languages.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="3" align="center">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/day-planner.jpg" alt="Day planner tiles with rain in the next hour and beach time" width="45%"><br>
      <sub><b>Day planner</b> – rain in the next hour from the minute forecast, measured mosquito breeding pressure and beach time (new in 1.7.0; the rain line is an example).</sub>
    </td>
  </tr>
  <tr>
    <td colspan="3" align="center">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/flood-risk.png" alt="Day planner with the flood risk tile" width="70%"><br>
      <sub><b>Flood risk</b> – measured rain of the last 24 and 72 hours plus the next 6 hours (new in 1.9.0; the rain amounts are simulated).</sub>
    </td>
  </tr>
  <tr>
    <td colspan="3" align="center">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/run-work-outside.png" alt="Day planner with the run / work outside tile" width="70%"><br>
      <sub><b>Run / work outside</b> – WBGT in the sun right now and the next window below your limit (new in 1.10.0).</sub>
    </td>
  </tr>
  <tr>
    <td colspan="3" align="center">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/indoor.png" alt="Indoor tile with airing advice and mould risk per room" width="70%"><br>
      <sub><b>Indoor</b> – open the windows or keep them closed, from the dew point inside and outside, and the mould risk of each room (new in 1.11.0).</sub>
    </td>
  </tr>
  <tr>
    <td colspan="3" align="center">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/air-quality.png" alt="Day planner with the air quality tile" width="70%"><br>
      <sub><b>Air quality</b> – AQI or PM2.5 with the US EPA category, the 3 h trend and a haze note; poor air shortens the best time outside (new in 1.12.0).</sub>
    </td>
  </tr>
  <tr>
    <td colspan="3" align="center">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/sun-protection.png" alt="Day planner with the sun protection tile" width="70%"><br>
      <sub><b>Sun protection</b> – minutes to sunburn for your skin type at the current UV, the UV-safe times of the day and a reapply reminder (new in 1.13.0).</sub>
    </td>
  </tr>
  <tr>
    <td colspan="3" align="center">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/storm.jpg" alt="Thunderstorm approaching banner" width="70%"><br>
      <sub><b>Thunderstorm tracking</b> – the card follows the strikes and tells you when the storm will be overhead.</sub>
    </td>
  </tr>
</table>

<sub>The screenshots show live data with the photorealistic pack. The thunderstorm is simulated.</sub>

## Features

**Made for the tropics**
- **Climate-aware heat stress** – the heat index bands follow your latitude. 35 °C feels-like is *Normal* in Bangkok and *Extreme caution* in Berlin. Override with `climate:`.
- **Tropical conditions** – *Monsoon downpour* (≥ 12 mm/h), *Tropical heat* (UV ≥ 9 or feels-like above the hot band, daytime only) and *Tropical cyclone* replace the generic condition when they apply, with their own icons and sky scenes.
- **Rain outlook** – "Rain from 14:00 · until approx. 02:00 · peak 97 % · 9.0 mm" from the hourly forecast.
- **Mugginess** from the dew point, **UV max today**, **sea temperature** and **tide** (now, rising/falling, next high/low).

**Your day, planned**
- **Asphalt / paws** – estimated road surface temperature from air temperature, solar radiation and wind. Red above 52 °C (paw burns within a minute) with the time it is safe to walk again.
- **Best time outside** – the dry, comfortable windows of the next hours, from dawn until 22:00 (evenings after dark count too): no thunderstorm, feels-like within the comfortable band of your climate (below 32 °C in the tropics) and UV below 3, so you need no sun protection. Usually a morning and an evening window.
- **Laundry** – does it dry outside today, until when, or not at all.
- **Mosquitoes** – Aedes (dengue) biting risk for the current hour: breeding conditions from temperature, humidity and rain, combined with the time of day (peaks after sunrise and before sunset), heat, wind and rain. Shows the next peak biting window. With the `breeding` option the breeding pressure comes from rain actually measured over the last 14 days instead of the forecast. Optionally the real dengue situation in your region from [Mosquito Watch](https://github.com/mb26-dev/ha-mosquito-watch): weekly national surveillance data for Thailand, Brazil, Malaysia, Singapore and the United States, and monthly data for 85 countries worldwide.
- **Beach time** (opt-in) – the next window for the beach: daylight, dry, no thunder, UV and waves below your limits and not near low tide. Shows the current wave height and whether the tide is rising or falling.
- **Flood risk** (opt-in, new in 1.9.0) – heavy rain and flood risk from the rain your gauge measured in the last 24 and 72 hours plus the forecast for the next 6 hours: *Ground saturated · 48 mm in 24 h · +20 mm next 6 h*. Levels follow common tropical daily rainfall classes (heavy from 35 mm, very heavy from 90 mm in 24 h). Without a rain gauge the tile shows the forecast part and says so.
- **Run / work outside** (opt-in, new in 1.10.0) – the Wet Bulb Globe Temperature (WBGT) in the sun for every forecast hour, from air temperature, humidity, sunlight and wind (Liljegren model, the method behind most heat-stress services). Shows the current WBGT with a risk level for training and outdoor work and the next dry window without thunder below your limit, today or tomorrow: *27.4° · Caution · WBGT < 28°C: Tomorrow 06–09*.
- **Indoor: mould and airing** (opt-in, new in 1.11.0) – add your rooms' temperature and humidity sensors and the card tells you whether to open the windows or keep them closed: it compares the dew point inside and outside (the real amount of water in the air) and how hot it feels, and looks ahead in the hourly forecast: *Open windows · open now until ~09:00* or, the tropical normal, *Keep windows closed · more humid outside · run AC / dehumidifier · airing window 05–08*. Each room shows its mould risk from how many of the last 24 hours its humidity stayed above 70 %.
- **Air quality and haze** (opt-in, new in 1.12.0) – any AQI sensor (WAQI, IQAir / AirVisual, …) and / or a PM2.5 sensor: the tile shows the AQI or µg/m³ with its US EPA category and whether the air got better or worse in the last 3 hours. From *Unhealthy for sensitive groups* the best time outside and the run / work tile add a note, from *Unhealthy* they show no good window. In smoke or haze season (high PM2.5 and fog or poor visibility) it says *Haze · keep windows closed*, and the indoor tile keeps the windows closed too.
- **Sun protection** (opt-in, new in 1.13.0) – how many minutes until unprotected skin of your Fitzpatrick skin type burns at the current UV index, when the UV is below 3 today (*UV-safe before 09:00 · after 16:00*, from the hourly forecast) and a reminder to reapply sunscreen every 2 hours and after swimming. Without UV in the forecast the tile says so instead of guessing. An estimate, not medical advice.
- **Rain in the next hour** – with a minute-by-minute forecast (e.g. Pirate Weather minutely) the rain banner says when rain starts and how long it lasts, or when it stops: *Rain from approx. 15:40 · approx. 25 min*.

**Official warnings**
- **Warning banner** – shows the warnings of your national weather service on top of the card, coloured by severity (advisory, moderate, severe, extreme), with validity, instructions and a link to the bulletin. Works with CAP alert sensors (e.g. the [CAP Alerts](https://github.com/seevee/cap_alerts) integration with its WMO source, which includes TMD and many other national weather services), Meteoalarm, feedreader events and any sensor with a warning text. Filter it to your province or region with `alert_areas`.

**Thunderstorms and cyclones**
- **Storm approach** – with the [Blitzortung](https://github.com/mrk-its/homeassistant-blitzortung) integration the card tracks every strike and calculates whether the storm is approaching, passing or moving away: *"Thunderstorm approaching from SW · overhead in ~11 min"*.
- **30/30 rule** – after a strike within 10 km: *"Stay indoors until 17:42"*.
- **Cyclone alert** with name and distance from any cyclone sensor.

**Weather done properly**
- **Your own rain gauge and light sensor** – measured rain and sunshine beat camera guesses and forecasts, and the card shows where the current condition comes from (*Rain gauge*, *Light sensor*, *Camera*, *Forecast*).
- **Source check** – compares several weather integrations and your own sensors, so you see at a glance whether the models agree.
- **Local pressure** – a station pressure sensor is reduced to sea level with your elevation, plus the 3 h trend.
- **Wind compass** with Beaufort scale, gusts and a 24 h wind and gust graph.
- **Week strip** (8 days, 6 on phones), **hourly chart** with temperature, rain probability and UV, **8-day list**, **tide curve** and an optional **radar tab** that embeds any radar card you already use.
- **Animated icons and sky scenes** built in, plus an optional **photorealistic pack**.
- **Your units** – °C or °F, km/h, m/s, mph or knots, hPa, mbar, inHg or mmHg, mm or inches, km or miles, m or feet: the card shows the units of your weather entity (your Home Assistant unit system) and converts sensors that report in other units, so a station in °F, mph, inHg and in/h works as well as a metric one. Override with `units:`.
- **19 languages**, picked automatically from your Home Assistant profile.
- **Visual editor** – every option in the dashboard editor, grouped in sections with entity pickers and help texts.

## Installation

### HACS (recommended)

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mb26-dev&repository=ha-tropical-weather&category=plugin)

1. Open **HACS** in Home Assistant, search for **Tropical Weather Card** and install it.
2. Reload the browser.

<details>
<summary>Not showing up in HACS yet? Add it as a custom repository</summary>

1. HACS → ⋮ → **Custom repositories** → add `https://github.com/mb26-dev/ha-tropical-weather`, type **Dashboard**.
2. Install **Tropical Weather Card** and reload the browser.

</details>

### Manual

1. Copy `dist/tropical-weather-card.js` to `/config/www/tropical-weather/`.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**: `/local/tropical-weather/tropical-weather-card.js`, type **JavaScript module**.
3. Reload the browser.

## Configuration

The minimum is a weather entity. Add the card through the dashboard editor (search for *Tropical Weather Card*) and set it up in the visual editor, or write it in YAML.

### Visual editor

Every option can be set in the dashboard editor, no YAML needed. The options are grouped in collapsible sections: **Basics**, **Own sensors**, **Day planner**, **Sea & thunderstorms**, **Warnings** and **Appearance**. Entity pickers only offer entities that fit (weather entities for the forecast, temperature sensors for temperature and so on); an entity you already use is always kept. Every field has a short help text, labels are translated into all 19 languages (help texts in English and German).

Empty fields are removed from the configuration instead of being saved as empty values, defaults are not written into your YAML, and options the editor does not show (for example `radar_card`, `observed_max_age` or `grid_options`) stay as they are. The radar tab holds a whole card configuration and is set in the code editor.

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/editor-basics.png" alt="Visual editor, Basics section" width="100%"><br>
      <sub><b>Basics</b> – weather entity, sources, language and climate zone.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="https://raw.githubusercontent.com/mb26-dev/ha-tropical-weather/main/images/editor-sensors.png" alt="Visual editor, Own sensors section" width="100%"><br>
      <sub><b>Own sensors</b> – pickers filtered by device class, with help texts.</sub>
    </td>
  </tr>
</table>

### YAML

The minimum:

```yaml
type: custom:tropical-weather-card
weather: weather.home
```

A full example with every optional sensor:

```yaml
type: custom:tropical-weather-card
weather: weather.pirateweather
sources:                      # compared in the Sources tab
  - weather.pirateweather
  - weather.openweathermap
  - weather.forecast_home
temperature: sensor.outside_temperature
humidity: sensor.outside_humidity
pressure: sensor.outdoor_pressure
pressure_trend: sensor.pressure_change_3h
solar_radiation: sensor.pirateweather_downward_short_wave_radiation_flux
sea_temperature: sensor.sea_surface_temperature
tide: sensor.tide_extremes
lightning_distance: sensor.home_lightning_distance
lightning_counter: sensor.home_lightning_counter
lightning_azimuth: sensor.home_lightning_azimuth
cyclone: sensor.nearest_tropical_cyclone
observed_condition: input_select.sky_check   # what a camera sees right now
dengue: sensor.dengue_bangkok_level            # Mosquito Watch
breeding: sensor.mosquito_breeding_outlook   # Mosquito Watch, measured breeding pressure
beach: true                                  # beach time tile
waves: sensor.current_wave_height            # wave height in m
nowcast: sensor.pirate_weather_nowcast       # minute-by-minute rain, see below
flood: true                                  # flood risk tile (uses rain_rate)
activity: true                               # run / work outside tile (WBGT)
indoor:                                      # indoor tile: mould risk and airing advice
  - name: Living room
    temperature: sensor.living_room_temperature
    humidity: sensor.living_room_humidity
  - name: Bedroom
    temperature: sensor.bedroom_temperature
    humidity: sensor.bedroom_humidity
alerts:                       # official warnings banner
  - auto                      # every CAP alert sensor
  - event.latest_alerts_from_thai_meteorological_department_tmd
alert_areas: [TH-10]   # ISO 3166-2 codes or area names
radar_card:
  type: custom:radarwise-card
  entity: weather.pirateweather
```

### Options

| Option | Default | Description |
|---|---|---|
| `weather` | **required** | Weather entity with hourly and daily forecasts. |
| `name` | location name | Title in the sky scene. |
| `sources` | `[weather]` | Weather entities compared in the *Sources* tab. |
| `temperature` / `humidity` | – | Your own outdoor sensors. They replace the model values in the header and the heat index. |
| `pressure` | – | Station pressure sensor; reduced to sea level with `elevation`. |
| `elevation` | HA elevation | Height above sea level in m for the pressure reduction. |
| `pressure_offset` | `0` | Correction in hPa added after the reduction. |
| `pressure_trend` | – | Sensor with the pressure change over 3 h (hPa, inHg, ...). |
| `solar_radiation` | – | Global radiation in W/m². Without it the card models it from sun position and cloud cover. |
| `sea_temperature` | – | Sea surface temperature sensor. |
| `tide` | – | Sensor with a `predictions` attribute: list of `{time, height, type: high \| low}`. |
| `lightning_distance` / `lightning_counter` / `lightning_azimuth` | – | Blitzortung sensors for the lightning tile, storm approach and 30/30 rule. |
| `lightning_alert_km` | `15` | Distance for the lightning alert. |
| `cyclone` | – | Sensor whose state is the storm name and with a `distance_km` (or `distance`) attribute. |
| `cyclone_alert_km` | `400` | Distance at which a cyclone takes over the sky scene. |
| `rain_consensus` | `true` | The rain outlook, laundry and best-time tiles ask every weather entity in `sources`, not only the main one. A model counts as "rain" with a probability of 50 % or more, or with 0.3 mm or more when it gives no probability. The outlook shows how many models agree; the laundry tile only counts an hour as wet when more than half of the models agree. |
| `observed_condition` | – | An entity whose state is a weather condition seen right now (`sunny`, `partlycloudy`, `cloudy`, `rainy`, `pouring`, ...), for example an `input_select` filled from your outdoor cameras. For the current hour it overrules every model: hero condition (gold ● marker), rain outlook, laundry and best time. `unknown` is ignored. See [Observed weather from cameras](#observed-weather-from-cameras). |
| `rain_rate` | – | Your own rain gauge: a rain rate sensor in mm/h (or in/h), or an accumulating rain sensor in mm or in (e.g. rain today), whose increase over the last 15 minutes is used. From 0.2 mm/h it shows rain (from 10 mm/h heavy rain) and beats every other source; at 0 the current hour counts as dry, so the models and the camera cannot report rain. See [Your own sensors](#your-own-sensors-rain-gauge-and-light-sensor). |
| `illuminance` | – | An outdoor light sensor in lux. By day (sun above 10°) its 10-minute mean is compared with the clear-sky illuminance for the current sun elevation: from 65 % sunny, from 35 % partly cloudy, below that cloudy. It overrules the camera for clouds and sun. |
| `illuminance_factor` | `120` | Lux per W/m² used for the clear-sky illuminance. Raise it if the sensor shows *Sunny* under a hazy sky, lower it if it never reaches *Sunny* in full sun. |
| `illuminance_max` | – | The highest value your sensor can report (e.g. `65535`). At that value it counts as full sun, so a saturated sensor does not look like clouds. |
| `observed_max_age` | – | Minutes after which `observed_condition` counts as outdated. Without it the card trusts the observation as long as it holds a condition, so the source should switch to `unknown` when it stops observing (at night, on errors). If the entity has a `checked_at` attribute (ISO time of the last check), the age is taken from it, with 45 minutes as default. |
| `dengue` | – | Dengue level sensor of [Mosquito Watch](https://github.com/mb26-dev/ha-mosquito-watch). Works with every Mosquito Watch country and the world source. The mosquito tile then also shows the dengue situation in your region: *below normal*, *normal*, *elevated* or *high*, with the cases of the last 4 weeks (weekly sources) or the level only (monthly world source). |
| `breeding` | – | Breeding outlook sensor of [Mosquito Watch](https://github.com/mb26-dev/ha-mosquito-watch) 0.3 or later (`sensor.mosquito_breeding_outlook`). Its score (rain of the last 14 days, temperature and humidity measured at your home) replaces the forecast-based breeding pressure of the mosquito tile, which then shows *Breeding: Low / Moderate / High*. The tile still combines it with the biting activity of the current hour. |
| `beach` | `false` | Shows the *Beach time* tile. Needs `tide` and/or `waves`. An hour counts as good from 6 to 19 h with the sun above 5°, under 30 % rain, no thunder, UV below `beach_max_uv`, waves below `beach_max_wave` and the tide at 30 % of the local range or more. |
| `waves` | – | Wave height: a plain sensor (m or ft), or a [Sea State Forecast](https://github.com/mb26-dev/ha-sea-state) sensor with a `wave_height_m` attribute. An hourly list in a `forecast` attribute (`time` or `datetime` with `wave_height` or `wave_height_m`) is used when present. |
| `beach_max_wave` | `1.0` | Highest wave height in m for beach time. |
| `beach_max_uv` | `8` | Hours from this UV index on do not count as beach time. |
| `best_max_feels` | climate band | Highest feels-like temperature for *Best time outside*. Default: top of the comfortable band (32 °C tropical, 29 °C subtropical, 27 °C temperate). |
| `best_max_uv` | `3` | Hours from this UV index on do not count as *Best time outside*. |
| `nowcast` | – | A sensor with a minute-by-minute rain forecast (lists older than 15 minutes are ignored) in its `data` (or `minutely`) attribute: a list of `{time, precipIntensity, precipProbability}` as Pirate Weather delivers it. A minute counts as rain from 0.1 mm/h at 50 % probability. When rain starts within the next hour the rain banner shows when and for how long, or when it stops. A dry observation (`observed_condition`, `rain_rate`, `illuminance`) beats rain the forecast puts on the current minutes. See [Rain in the next hour](#rain-in-the-next-hour). |
| `flood` | `false` | Shows the *Flood risk* tile: rain measured by `rain_rate` in the last 24 h and 72 h plus the forecast rain of the next 6 h (per hour the median of all `sources` with `rain_consensus`). See [Flood risk](#flood-risk). |
| `flood_heavy_mm` | `35` | Rain in mm within 24 h from which it counts as *heavy rain*. |
| `flood_very_heavy_mm` | `90` | Rain in mm within 24 h from which it counts as *very heavy rain*. 72 h of measured rain above this value counts as saturated ground. |
| `activity` | `false` | Shows the *Run / work outside* tile: WBGT in the sun now and the next window below `activity_max_wbgt` (dry, no thunder, 05–21 h). See [Run / work outside (WBGT)](#run--work-outside-wbgt). |
| `activity_max_wbgt` | `28` | WBGT limit in °C for the window. 28 °C is the ISO 7243 reference value for acclimatised people at moderate work; use 26 for hard training or when not used to the heat. |
| `alerts` | – | Warning entities for the banner. `auto` adds every CAP alert sensor (an entity with `severity` and `geocodes` or `identifier`). Also accepts event entities (feedreader), Meteoalarm and plain sensors whose state is the warning. |
| `alert_areas` | – | Only show warnings whose `geocodes` or area description contain one of these codes or names (e.g. `TH-10`, `Bangkok`). Warnings without area information are always shown. |
| `alert_min_severity` | `minor` | Lowest severity shown: `minor`, `moderate`, `severe` or `extreme`. Warnings without a severity count as `minor`. |
| `alert_max_age` | `24` | Hours an event entity (e.g. a feed item) stays visible when it has no expiry time. |
| `wind_gust` | weather attribute | Gust sensor (any speed unit); by default `wind_gust_speed` of the weather entity. |
| `radar_card` | – | Any card config; shown in the *Radar* tab. |
| `climate` | `auto` | Heat stress bands: `auto` (from latitude), `tropical`, `subtropical` or `temperate`. |
| `indoor` | – | List of rooms, each with `name` (optional, default: the name of the humidity sensor), `temperature` and `humidity` (sensors, up to 8 rooms). Shows the *Indoor* tile with the airing advice and the mould risk per room. See [Indoor: mould and airing](#indoor-mould-and-airing). |
| `indoor_mold_rh` | `70` | Relative humidity in % from which the hours count towards the mould risk. Hours 10 points above it (80 % by default) count as very humid. |
| `air_quality` | – | Air quality index sensor (any AQI, read on the US EPA scale). Shows the *Air quality* tile and feeds the best time outside. See [Air quality and haze](#air-quality-and-haze). |
| `pm25` | – | PM2.5 sensor in µg/m³ (mg/m³ is converted), turned into the US EPA AQI with the 2024 breakpoints. Can be used alone or together with `air_quality`. |
| `sun_protection` | `false` | Shows the *Sun protection* tile: minutes to sunburn at the current UV, UV-safe times and a reapply note. See [Sun protection](#sun-protection). |
| `skin_type` | `2` | Fitzpatrick skin type 1–6 used for the minutes to sunburn (1 always burns, 2 burns easily, 3 sometimes, 4 rarely, 5 very rarely, 6 never). |
| `units` | `auto` | Units shown on the card. `auto` uses the units of the main weather entity (your Home Assistant unit system, or what you set for that entity: °C/°F, km/h, m/s, mph or kn, hPa, mbar, inHg or mmHg, mm or in), distances in mi with an imperial length unit. `metric` shows °C, km/h, hPa, mm, km and m; `imperial` shows °F, mph, inHg, in, mi and ft. Weather entities and sensors are read in whatever unit they report (`temperature_unit` & co. or `unit_of_measurement`) and converted. The limits in the options (`best_max_feels`, `flood_heavy_mm`, `beach_max_wave`, `lightning_alert_km`, ...) stay metric. |
| `tropical_mode` | `true` | Monsoon, tropical heat and cyclone conditions. |
| `language` | `auto` | Language code, see below. `auto` uses your Home Assistant profile. |
| `show_week` | `true` | Week strip above the tabs. |
| `insights` | `true` | Day planner row (paws, best time, laundry, mosquitoes). |
| `show_hours` | `24` | Hours in the hourly chart. |
| `show_hours_compact` | `3` | Hours shown on narrow cards (below 520 px, e.g. phones): big columns with time, icon, temperature, rain probability and amount instead of the chart. 1 to 6. |
| `glow` | `true` | Gold glow around the card. `false` uses your theme's normal card shadow instead. |
| `asset_path` | – | Folder with an alternative icon and background pack, see below. |

### Observed weather from cameras

Forecast models often expect rain while the sun is shining. If you have outdoor cameras and an AI Task entity (for example Google Gemini), Home Assistant can look outside and tell the card what is really happening:

1. Create an `input_select` helper **Sky Check** with the options `unknown`, `sunny`, `partlycloudy`, `cloudy`, `rainy`, `pouring`.
2. Add an automation that asks the AI every 15 minutes in daylight:

<details>
<summary>Automation (YAML)</summary>

```yaml
alias: Sky Check from Outdoor Cameras
triggers:
  - trigger: time_pattern
    minutes: /15
    id: check
  - trigger: numeric_state
    entity_id: sun.sun
    attribute: elevation
    below: 3
    id: night
actions:
  - choose:
      - conditions:
          - condition: trigger
            id: check
          - condition: numeric_state
            entity_id: sun.sun
            attribute: elevation
            above: 3
        sequence:
          - action: ai_task.generate_data
            data:
              entity_id: ai_task.google_ai_task
              task_name: sky check
              instructions: >-
                Outdoor camera images taken just now. Judge the weather at this moment only from
                what you see: sunlight and hard shadows mean sunny; some sun with patchy shadows
                means partlycloudy; soft light without shadows means cloudy; falling rain, rain
                streaks, splashes in puddles or drops on the lens mean rainy, heavy rain means
                pouring. A wet ground alone does not mean it is raining now.
              structure:
                condition:
                  required: true
                  selector:
                    select:
                      options: [sunny, partlycloudy, cloudy, rainy, pouring]
              attachments:
                - media_content_id: media-source://camera/camera.garden
                  media_content_type: image/jpeg
            response_variable: sky
            continue_on_error: true
          - action: input_select.select_option
            target:
              entity_id: input_select.sky_check
            data:
              option: "{{ sky.data.condition if sky is defined and sky.data is defined else 'unknown' }}"
      - conditions:
          - condition: trigger
            id: night
        sequence:
          - action: input_select.select_option
            target:
              entity_id: input_select.sky_check
            data:
              option: unknown
mode: single
```

</details>

3. Set `observed_condition: input_select.sky_check` on the card.

Cameras that only stream (RTSP, go2rtc) can be added as a *Generic Camera* with a still image URL such as `http://<go2rtc-host>:1984/api/frame.jpeg?src=<stream>`.

### Rain in the next hour

Pirate Weather has a minute-by-minute forecast for the next 60 minutes. The Pirate Weather integration only shows its text summary, so the minutes come from a small REST sensor. Put this into a package (or the `rest:` section of `configuration.yaml`):

```yaml
# secrets.yaml
pirate_weather_minutely_url: "https://api.pirateweather.net/forecast/YOUR_API_KEY/LATITUDE,LONGITUDE?exclude=currently,hourly,daily,alerts,flags&units=si"
```

```yaml
rest:
  - resource: !secret pirate_weather_minutely_url
    scan_interval: 86400            # refreshed on demand by the automation below
    sensor:
      - name: "Pirate Weather Nowcast"
        value_template: "{{ (value_json.minutely.summary | default('unknown'))[:250] }}"
        json_attributes_path: "$.minutely"
        json_attributes:
          - data
```

The minutes only matter when rain is possible, so fetch them on demand instead of on a fixed schedule:

```yaml
automation:
  - alias: "Pirate Weather nowcast on demand"
    mode: single
    triggers:
      - trigger: time_pattern
        minutes: "/10"
      - trigger: numeric_state
        entity_id: sensor.pirateweather_precip_probability
        above: 19
    conditions:
      - condition: or
        conditions:
          - condition: numeric_state
            entity_id: sensor.pirateweather_precip_probability
            above: 19
          - condition: numeric_state
            entity_id: sensor.pirateweather_nearest_storm_distance
            below: 30
    actions:
      - action: homeassistant.update_entity
        target:
          entity_id: sensor.pirate_weather_nowcast
```

Then set `nowcast: sensor.pirate_weather_nowcast`. The card ignores a minute list older than 15 minutes, so on dry days the banner simply shows the hourly outlook. The minute list is large, so exclude the sensor from the recorder.

## Your own sensors: rain gauge and light sensor

A camera has to guess; a rain gauge and a light sensor measure. When both are set, the card decides the current weather in this order:

1. **Rain gauge** (`rain_rate`) above 0.2 mm/h: rain, from 10 mm/h heavy rain.
2. **Camera rain** (`observed_condition`), but only when there is no rain gauge. A rain gauge at 0 turns a camera *rain* into *cloudy*: dew, morning mist or drops on the lens are no longer reported as rain.
3. **Light sensor** (`illuminance`) by day: sunny, partly cloudy or cloudy.
4. **Camera** for everything else, then the **forecast** models.

Below the condition the card shows where it comes from: *Rain gauge · 3.2 mm/h*, *Light sensor · 82 klx*, *Camera* or *Forecast*.

```yaml
rain_rate: sensor.rain_gauge_rain_today   # or a rate sensor in mm/h
illuminance: sensor.outdoor_illuminance
illuminance_max: 65535                     # only if your sensor saturates
```

Mount the light sensor where it sees the open sky and gets no shade from walls or trees during the day.

### Flood risk

```yaml
rain_rate: sensor.rain_gauge_rain_rate   # mm/h, or an accumulating sensor in mm
flood: true
# flood_heavy_mm: 35
# flood_very_heavy_mm: 90
```

The tile adds up the rain your gauge measured from Home Assistant's long-term statistics (hourly mean of a rate sensor, hourly change of an accumulating sensor; values in inches are converted). The running hour, and sensors without statistics, come from the recorder history. It adds the forecast rain of the next 6 hours and rates the result:

| Level | When |
|---|---|
| **Very high** | 24 h measured + 6 h forecast ≥ `flood_very_heavy_mm`, or saturated ground and ≥ `flood_heavy_mm` |
| **High** | 24 h + 6 h ≥ `flood_heavy_mm`, or saturated ground and 30 % of `flood_heavy_mm` still to come in 6 h |
| **Moderate** | saturated ground (72 h measured ≥ `flood_very_heavy_mm`), or 24 h + 6 h ≥ half of `flood_heavy_mm` |
| **Low** | everything else |

The default thresholds are the daily rainfall classes of the Thai Meteorological Department (TMD): *heavy rain* 35.1–90.0 mm and *very heavy rain* 90.1 mm or more in 24 h. Other weather services use other limits – the India Meteorological Department (IMD), for example, counts 64.5 mm as heavy and 115.6 mm as very heavy – so set them to your national classes or to what floods your street. When fewer than 24 or 72 hours are recorded, the tile says how many hours it covers (*12 mm in 5 h*). While the gauge is unavailable the tile uses the forecast only and shows *Rain gauge offline*, because the missing hours would look dry. Without `rain_rate` it shows the forecast part with *No rain gauge · forecast only*. It is a guide for your own place, not an official flood warning.

### Run / work outside (WBGT)

```yaml
activity: true
# activity_max_wbgt: 28   # °C
```

The *Wet Bulb Globe Temperature* combines everything that makes heat dangerous for a working body – air temperature, humidity, sunshine and wind – into one number. Sport and labour guidelines are written in WBGT, not in air temperature or feels-like.

The card computes it for every forecast hour with the model of Liljegren et al. (2008), *Modeling the wet bulb globe temperature using standard meteorological measurements* (J. Occup. Environ. Hyg. 5:645–655), as implemented in the R package [HeatStress](https://github.com/anacv/HeatStress) (`wbgt.Liljegren`):

- **WBGT = 0.7 × T<sub>nwb</sub> + 0.2 × T<sub>g</sub> + 0.1 × T<sub>a</sub>** – natural wet bulb, black globe (50 mm) and air temperature.
- Globe and wet bulb come from their heat balances (radiation from sky, ground and sun, convection, evaporation), solved numerically.
- Inputs per hour: temperature and humidity (or dew point) of the forecast, wind speed converted from 10 m to 2 m, and the sunlight of the hour from the sun position and the forecast cloud cover (the same model the card uses for asphalt). The current hour uses your own `temperature`, `humidity` and `solar_radiation` sensors when they are set. Units of the weather entity (°F, mph, …) are converted.
- The calculation reproduces the reference data of the HeatStress package to within 0.001 °C.

| WBGT | Level | Meaning (ACSM, ISO 7243) |
|---|---|---|
| below 26 °C | **Low risk** | normal training and work |
| 26–28 °C | **Caution** | more breaks and drinks, watch people not used to the heat |
| 28–30 °C | **High risk** | limit intense training, longer rest periods |
| 30 °C and above | **Cancel hard training** | stop strenuous exercise, only light activity with long breaks |

Levels after the ACSM position stand on exertional heat illness (Armstrong et al. 2007) and the ISO 7243 reference values. The window below the limit only counts dry hours (fewer than 30 % of the models expect rain), without thunder, between 05:00 and 21:59. The values are model estimates for full sun; in shade the WBGT is lower. It does not replace medical advice or a measured WBGT on site. With °F as display unit the tile shows °F.

### Indoor: mould and airing

```yaml
indoor:
  - name: Living room
    temperature: sensor.living_room_temperature
    humidity: sensor.living_room_humidity
  - name: Bathroom
    temperature: sensor.bathroom_temperature
    humidity: sensor.bathroom_humidity
# indoor_mold_rh: 70   # %
```

In the visual editor the rooms are in the section *Indoor* (up to four there, more in YAML).

**Open the windows or run the AC?** Relative humidity alone does not tell you whether outside air dries your rooms, because warm air holds more water. The card compares the **dew point** – the absolute amount of water in the air – inside (mean of your rooms, from temperature and humidity with the Magnus formula) and outside (your own `temperature` and `humidity` sensors when both are set, otherwise the weather entity):

| Advice | When |
|---|---|
| **Open windows** · *open now until ~09:00* | the outside dew point is at least 2 °C below the inside one, it does not feel hotter outside than inside (heat index of both) and fewer than half of the models expect rain or thunder this hour. The time is the first forecast hour that no longer meets these conditions. |
| **Keep windows closed** · *more humid outside* | the outside dew point is above the inside one – the tropical normal for most of the day. With a room at 60 % or more the card adds *run AC / dehumidifier*. |
| **Keep windows closed** · *feels hotter outside* | the outside air is drier, but it feels hotter outside than inside. |
| **Airing makes little difference** | the dew points are within 2 °C and it is not hotter outside. |

When the windows should stay closed, the tile names the next *airing window* in the hourly forecast (usually early morning or after rain) if there is one in the next 24 hours.

**Mould risk** per room from the humidity history of the last 24 hours (Home Assistant history, refreshed every 10 minutes): mould grows where humidity stays high for long – building guidelines use about 80 % at the wall surface as the limit, which an indoor air humidity of around 70 % already reaches on cool walls or behind furniture.

| Level | Last 24 hours |
|---|---|
| **High** | 6 h or more at 80 % or above, or 18 h or more at 70 % or above |
| **Moderate** | 6 h or more at 70 % or above, or 80 % or above right now |
| **Low** | everything else |

The limit of 70 % can be changed with `indoor_mold_rh` (80 % = limit + 10). Each room also shows its temperature, humidity, dew point and the hours above the limit. Sensors in °F are converted. It is a rule of thumb for airing and drying, not a building survey.

### Air quality and haze

```yaml
air_quality: sensor.my_city_air_quality_index   # any AQI sensor, and / or
pm25: sensor.outdoor_pm2_5                       # PM2.5 in µg/m³
```

The *Air quality* tile shows the AQI (or, with only `pm25`, the concentration in µg/m³ and the AQI computed from it) with the US EPA category and the change over the last 3 hours from the Home Assistant history (10 AQI points or more count as rising or falling). With both sensors the AQI is the headline, PM2.5 is shown below it and the worse of the two decides the category.

| AQI | PM2.5 (µg/m³, US EPA 2024) | Category | Effect on the card |
|---|---|---|---|
| 0–50 | 0.0–9.0 | **Good** | – |
| 51–100 | 9.1–35.4 | **Moderate** | – |
| 101–150 | 35.5–55.4 | **Unhealthy for sensitive groups** | *Best time outside* and *Run / work outside* add *Air: sensitive groups limit time outside*; the indoor tile keeps the windows closed |
| 151–200 | 55.5–125.4 | **Unhealthy** | no good window in *Best time outside* and *Run / work outside* (*Air unhealthy · no good window*) |
| 201–300 | 125.5–225.4 | **Very unhealthy** | as above |
| 301+ | 225.5 and more | **Hazardous** | as above |

PM2.5 is converted with the breakpoints of the US EPA's 2024 revision of the Air Quality Index (40 CFR Part 58, Appendix G; [EPA fact sheet, February 2024](https://www.epa.gov/system/files/documents/2024-02/pm-naaqs-air-quality-index-fact-sheet.pdf)): the concentration is truncated to one decimal and interpolated linearly inside its band. The EPA uses 24-hour means for the official index; the card uses the current reading, as most AQI apps do for the "now" value. An AQI sensor is used as it reports – national indices on other scales (e.g. the Chinese AQI or the European CAQI) will be put into the US bands, so pick the US AQI where your integration offers it. Note: the *PM2.5* sensor of the WAQI integration reports the PM2.5 sub-index (an AQI value), not µg/m³ – use it as `air_quality`, not as `pm25`.

**Haze note** – when PM2.5 is in *Unhealthy for sensitive groups* or worse (with only an AQI sensor: an AQI of 101 or more) and the weather entity reports fog or haze or a visibility of 5 km or less, the tile adds *Haze · keep windows closed*, the typical picture of the burning season. The indoor tile then advises to keep the windows closed whatever the dew point says.

The sensor reading describes the air now; the card does not forecast air quality, so while the air is unhealthy it shows no window at all instead of guessing when it clears. It is a guide, not a health warning – follow your local authority's advice.

### Sun protection

```yaml
sun_protection: true
skin_type: 2   # Fitzpatrick 1–6, default 2
```

The *Sun protection* tile needs a UV index: the `uv_index` of the weather entity for "now" (else the current forecast hour) and the `uv_index` of the hourly forecast for the times. Many weather integrations provide it, not all do. Without any UV value the tile shows *No UV in the forecast* instead of guessing.

- **Minutes to sunburn** = MED ÷ (UV index × 0.025 W/m² × 60 s). The UV index is defined as 40 × the erythemally weighted irradiance in W/m², so one UV index point is 0.025 W/m² ([WHO, Global Solar UV Index: A Practical Guide, 2002](https://www.who.int/publications/i/item/9241590076)). The MED (minimal erythema dose) is the dose that just reddens unprotected skin:

| Skin type (Fitzpatrick) | | MED used (J/m²) | Published range (J/m²) | Example: UV 8 |
|---|---|---|---|---|
| 1 | always burns, never tans | 200 | 150–300 | ≈ 17 min |
| 2 | burns easily, tans little | 250 | 250–400 | ≈ 21 min |
| 3 | sometimes burns, tans gradually | 350 | 300–500 | ≈ 29 min |
| 4 | rarely burns, tans easily | 450 | 400–600 | ≈ 38 min |
| 5 | very rarely burns | 600 | 600–900 | ≈ 50 min |
| 6 | never burns | 1000 | 900–1500 | ≈ 83 min |

  The ranges are the MED values per skin type in [D'Orazio et al., *UV Radiation and the Skin*, Int. J. Mol. Sci. 2013, 14, 12222](https://doi.org/10.3390/ijms140612222) (Table 1, mJ/cm² × 10); the card uses the lower, cautious end, and 250 J/m² for type 2 as given by the [German Federal Office for Radiation Protection (BfS)](https://www.bfs.de/EN/topics/opt/uv/effect/acute/skin.html), which also names about 20 minutes at UV 8 for that skin type – the same as the formula. Below UV 0.5 the tile shows *No sunburn risk*; more than 5 hours is shown as *> 5 h*.
- **UV-safe before / after** – the first and the last forecast hour of today with a UV index of 3 or more (from 3 on, the WHO recommends sun protection; the same limit as `best_max_uv` in *Best time outside*). While that period has begun it shows *UV-safe after …*; in the evening the times for tomorrow. On days where the UV stays below 3 it says so.
- **Reapply** – a short reminder to reapply sunscreen every 2 hours and after swimming or sweating, shown while UV protection is needed today.

The numbers are a rough estimate for unprotected skin in the open: shade, clouds passing by, reflection from water and sand, altitude, medication and your own skin change the real time a lot. It is not medical advice – sunscreen does not make longer exposure safe, and children and sensitive skin need more care.

### Photorealistic pack

The card ships with animated vector icons. A photorealistic icon and sky pack is included in `dist/photoreal`. Copy that folder to `/config/www/tropical-weather/photoreal` and set:

```yaml
asset_path: /local/tropical-weather/photoreal
```

### Languages

English, Deutsch, ไทย, Tiếng Việt, Bahasa Indonesia, Bahasa Melayu, Filipino, ខ្មែរ, ລາວ, မြန်မာ, 简体中文, 繁體中文, 日本語, 한국어, हिन्दी, বাংলা, नेपाली, සිංහල, தமிழ்

Codes: `en de th vi id ms fil km lo my zh-Hans zh-Hant ja ko hi bn ne si ta`. Corrections from native speakers are very welcome – the strings are in [`src/i18n.js`](src/i18n.js).

## How the estimates work

- **Asphalt temperature**: air temperature + 0.033 × solar radiation, reduced by wind. Close to measured dark asphalt in full sun; it is a guide, not a measurement.
- **WBGT**: Liljegren model, see [Run / work outside (WBGT)](#run--work-outside-wbgt).
- **Solar radiation** (when no sensor is set): sun elevation from your coordinates, a clear-sky model (Haurwitz) and the forecast cloud cover (Kasten–Czeplak).
- **Storm approach**: a linear fit of the strike distances of the last 40 minutes. At least three strikes over six minutes are needed.
- **Laundry**: daylight hours (sun above 12°) without rain and below 92 % humidity. The current hour uses your own `humidity` sensor. Drying time depends on humidity: about 1.5 h below 65 %, 2.5 h below 80 %, otherwise 4 h. ✓ = enough time, ≈ = short window or rain close, ✗ = raining, dark or too humid.
- **Dengue** (with the `dengue` option): reported cases of the last 4 weeks against the 5-year median of the same weeks, from the Report 506 surveillance of the Department of Disease Control.
- **Mosquito risk**: breeding pressure from mean temperature (26–32 °C is ideal for Aedes), humidity and rain in the next two days, multiplied by Aedes biting activity for the current hour. Activity is highest from sunrise until the sun is about 30° high and again from 30° down to sunset, moderate in full daylight and low at night; above 33 °C, from 15 km/h wind or in rain of 2 mm/h or more it is reduced. Aedes is the day-biting dengue mosquito, so *Low* at night does not mean no mosquitoes at all. It shows conditions, not actual mosquito counts.

## Development

The card is plain JavaScript without a build toolchain. `src/card.src.js` holds the card, `src/i18n.js` the translations. `python build.py` combines them into `dist/tropical-weather-card.js`.

## License

MIT – see [LICENSE](LICENSE).
