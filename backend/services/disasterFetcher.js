const axios = require('axios');
const Disaster = require('../models/Disaster');
const Alert = require('../models/Alert');

// ---------------------------------------------------------------
// Auto-create an Alert in MongoDB for notable disasters
// Uses upsert so the same disaster never spawns duplicate alerts
// ---------------------------------------------------------------
const maybeCreateAlert = async (disaster, disasterId) => {
  if (disaster.severity < 3) return; // Alert for severity 3,4,5

  // severity 5 = critical, 4 = high, 3 = medium
  const severityLabel = disaster.severity === 5 ? 'critical'
    : disaster.severity === 4 ? 'high'
    : 'medium';
  const prefix = severityLabel.toUpperCase();
  const title = `${prefix}: ${disaster.title}`;
  const message = `${disaster.description} — Location: ${disaster.location.name}. Source: ${disaster.source}.`;

  try {
    await Alert.updateOne(
      { relatedDisaster: disasterId },
      {
        $setOnInsert: {
          title,
          message,
          severity: severityLabel,
          category: disaster.category,
          source: disaster.source,
          sourceType: disaster.sourceType,
          isRead: false,
          relatedDisaster: disasterId,
          location: {
            name: disaster.location.name,
            lat: disaster.location.lat,
            lng: disaster.location.lng
          }
        }
      },
      { upsert: true }
    );
  } catch (err) {
    // Ignore duplicate key errors silently
  }
};

// Estimate how many people could be affected based on earthquake magnitude.
// USGS doesn't provide this; we use an exponential approximation.
const estimateAffectedByMagnitude = (mag) => {
  if (mag >= 8.0) return 2000000;
  if (mag >= 7.5) return 1000000;
  if (mag >= 7.0) return 500000;
  if (mag >= 6.5) return 100000;
  if (mag >= 6.0) return 50000;
  if (mag >= 5.5) return 15000;
  if (mag >= 5.0) return 5000;
  if (mag >= 4.5) return 1000;
  return 500;
};

// Fetch earthquakes from USGS
const fetchEarthquakes = async () => {
  try {
    console.log('📡 Fetching earthquakes from USGS...');
    // all_month gives hundreds of quakes (M1+), significant_month only gives ~20
    const response = await axios.get('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_month.geojson', {
      timeout: 15000
    });
    const earthquakes = response.data.features;
    console.log(`Found ${earthquakes.length} earthquakes from USGS`);

    let addedCount = 0;
    for (const quake of earthquakes) {
      try {
        const { geometry, properties } = quake;
        const [lng, lat, depth] = geometry.coordinates;

        const disasterData = {
          title: properties.title || `Magnitude ${properties.mag} Earthquake`,
          description: properties.title || `Magnitude ${properties.mag} earthquake near ${properties.place}`,
          category: 'earthquake',
          // Severity scale: M4.5→3(med), M5.5→4(high), M6.5→5(critical)
          severity: Math.min(5, Math.max(1, Math.ceil(properties.mag - 2))),
          location: {
            name: properties.place || `${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E`,
            lat,
            lng,
            country: 'Global',
            region: 'Seismic Region'
          },
          source: 'USGS Earthquake Hazards Program',
          sourceType: 'government',
          status: properties.status === 'reviewed' ? 'active' : 'monitoring',
          affectedCount: estimateAffectedByMagnitude(properties.mag),
          reportedAt: new Date(properties.time),
          tags: ['earthquake', `magnitude-${Math.floor(properties.mag)}`, 'real-time', 'usgs'],
          verified: true,
          metadata: {
            usgsId: `${properties.net}${properties.code}`,
            depth,
            magnitude: properties.mag,
            place: properties.place,
            alert: properties.alert
          }
        };

        const result = await Disaster.findOneAndUpdate(
          { 'metadata.usgsId': `${properties.net}${properties.code}` },
          { $set: disasterData },
          { upsert: true, new: true }
        );
        // Auto-create alert for significant quakes
        await maybeCreateAlert(disasterData, result._id);
        addedCount++;
      } catch (err) {
        console.error(`  ⚠️  Error processing earthquake:`, err.message);
      }
    }
    console.log(`📊 Total earthquakes added/updated: ${addedCount}\n`);
  } catch (error) {
    console.error('❌ Error fetching earthquakes:', error.message);
  }
};

// Fetch weather alerts from OpenWeatherMap (requires API key)
const fetchWeatherAlerts = async () => {
  try {
    // This requires a free API key from https://openweathermap.org/api
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      console.warn('⚠️  OpenWeatherMap API key not set. Skipping weather alerts.');
      return;
    }

    // Example: Fetch alerts for major cities (you can add more cities)
    const cities = [
      { name: 'New York', lat: 40.7128, lng: -74.0060, country: 'USA' },
      { name: 'Los Angeles', lat: 34.0522, lng: -118.2437, country: 'USA' },
      { name: 'Tokyo', lat: 35.6762, lng: 139.6503, country: 'Japan' },
      { name: 'London', lat: 51.5074, lng: -0.1278, country: 'UK' }
    ];

    for (const city of cities) {
      try {
        const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather`, {
          params: {
            lat: city.lat,
            lon: city.lng,
            appid: apiKey
          }
        });

        const { weather, main } = response.data;
        const weatherType = weather[0]?.main || 'Unknown';

        if (['Thunderstorm', 'Tornado', 'Extreme'].includes(weatherType)) {
          const disasterExists = await Disaster.findOne({
            'location.name': city.name,
            category: weatherType.toLowerCase()
          });

          if (!disasterExists) {
            const disaster = new Disaster({
              title: `${weatherType} Alert in ${city.name}`,
              description: `Weather alert: ${weather[0]?.description || 'Severe weather detected'}`,
              category: weatherType.toLowerCase(),
              severity: 3,
              location: {
                name: city.name,
                lat: city.lat,
                lng: city.lng,
                country: city.country,
                region: city.name
              },
              source: 'OpenWeatherMap',
              sourceType: 'government',
              status: 'active',
              affectedCount: 0,
              reportedAt: new Date(),
              tags: [weatherType.toLowerCase(), 'weather-alert', 'real-time'],
              verified: true
            });
            await disaster.save();
            console.log(`✅ Added weather alert: ${disaster.title}`);
          }
        }
      } catch (err) {
        console.error(`Error fetching weather for ${city.name}:`, err.message);
      }
    }
  } catch (error) {
    console.error('❌ Error in weather fetcher:', error.message);
  }
};

// Map NASA EONET category titles to valid Mongoose enum values
const NASA_CATEGORY_MAP = {
  'wildfires': 'wildfire',
  'volcanoes': 'volcanic',
  'severe storms': 'hurricane',
  'floods': 'flood',
  'earthquakes': 'earthquake',
  'landslides': 'landslide',
  'droughts': 'drought',
  'sea and lake ice': 'other',
  'snow': 'other',
  'dust and haze': 'other',
  'manmade': 'industrial',
  'temperature extremes': 'drought',
  'water color': 'other',
  'tsunami': 'tsunami'
};

// Extract a valid [lng, lat] pair from a NASA EONET geometry
const extractNASACoordinates = (geometry) => {
  const coords = geometry.coordinates;
  if (!coords) return null;

  const geoType = (geometry.type || '').toLowerCase();

  if (geoType === 'point') {
    // coords = [lng, lat]
    if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
      return { lng: coords[0], lat: coords[1] };
    }
  } else if (geoType === 'polygon') {
    // coords = [[[lng, lat], ...]] — use centroid of first ring
    const ring = coords[0];
    if (Array.isArray(ring) && ring.length > 0) {
      const lngAvg = ring.reduce((s, p) => s + p[0], 0) / ring.length;
      const latAvg = ring.reduce((s, p) => s + p[1], 0) / ring.length;
      if (isFinite(lngAvg) && isFinite(latAvg)) {
        return { lng: lngAvg, lat: latAvg };
      }
    }
  } else if (geoType === 'multipoint' || geoType === 'linestring') {
    // coords = [[lng, lat], ...] — use first point
    if (Array.isArray(coords[0]) && typeof coords[0][0] === 'number') {
      return { lng: coords[0][0], lat: coords[0][1] };
    }
  }
  return null;
};

// Fetch from NASA EONET (Earth Observatory Natural Event Tracker)
const fetchNASADisasters = async () => {
  try {
    console.log('📡 Fetching disasters from NASA EONET...');
    const response = await axios.get('https://eonet.gsfc.nasa.gov/api/v3/events', {
      timeout: 10000
    });
    const events = response.data.events;
    console.log(`Found ${events.length} events from NASA`);

    let addedCount = 0;
    let skippedCount = 0;
    for (const event of events) {
      try {
        // Skip if no geometries
        if (!event.geometries || event.geometries.length === 0) {
          skippedCount++;
          continue;
        }

        // Use the most recent geometry
        const geometry = event.geometries[event.geometries.length - 1];
        const coords = extractNASACoordinates(geometry);

        if (!coords) {
          console.warn(`  ⚠️  Skipping "${event.title}": could not extract coordinates from geometry type "${geometry.type}"`);
          skippedCount++;
          continue;
        }

        const { lng, lat } = coords;

        // Validate coordinate ranges
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
          console.warn(`  ⚠️  Skipping "${event.title}": coordinates out of range (lat=${lat}, lng=${lng})`);
          skippedCount++;
          continue;
        }

        // Get category safely and map to valid enum
        const categories = Array.isArray(event.categories) ? event.categories : [];
        const rawCategory = categories.length > 0 ? (categories[0].title || '').toLowerCase() : 'other';
        const category = NASA_CATEGORY_MAP[rawCategory] || 'other';

        const disasterData = {
          title: event.title,
          description: `NASA EONET Event: ${event.title}`,
          category,
          severity: 4,
          location: {
            name: event.title,
            lat,
            lng,
            country: 'Global',
            region: 'Monitored Region'
          },
          source: 'NASA EONET',
          sourceType: 'government',
          status: 'active',
          affectedCount: 0,
          reportedAt: new Date(geometry.date),
          tags: ['nasa-eonet', 'satellite-detected', 'real-time'],
          verified: true,
          metadata: {
            nasaId: event.id,
            categories: categories.map(c => c.title || 'unknown')
          }
        };

        // Use updateOne with $set to properly handle nested metadata
        const result = await Disaster.findOneAndUpdate(
          { 'metadata.nasaId': event.id },
          { $set: disasterData },
          { upsert: true, new: true }
        );
        // Auto-create alert for high-severity NASA events
        await maybeCreateAlert(disasterData, result._id);
        addedCount++;
        console.log(`  ✅ Added/Updated: ${event.title} [${category}] @ (${lat.toFixed(2)}, ${lng.toFixed(2)}) (ID: ${event.id})`);
      } catch (err) {
        console.error(`  ⚠️  Error processing NASA event:`, err.message);
      }
    }
    console.log(`📊 Total NASA events added: ${addedCount}, skipped: ${skippedCount}\n`);
  } catch (error) {
    console.error('❌ Error fetching NASA disasters:', error.message);
  }
};

// Run all fetchers
const fetchAllRealData = async () => {
  console.log('\n🌍 Fetching real-life disaster data...');
  await fetchEarthquakes();
  await fetchWeatherAlerts();
  await fetchNASADisasters();
  console.log('✨ Real-time data fetch complete!\n');
};

module.exports = { fetchAllRealData, fetchEarthquakes, fetchWeatherAlerts, fetchNASADisasters };
