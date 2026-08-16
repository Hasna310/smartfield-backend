const mongoose = require('mongoose');

// This defines the "shape" of one sensor reading document in MongoDB.
// It matches the JSON fields your ESP32 already publishes over MQTT.
const readingSchema = new mongoose.Schema({
  temperature: { type: Number, default: null },
  humidity: { type: Number, default: null },
  soil_moisture: { type: Number, default: null },
  soil_raw: { type: Number, default: null },
  nitrogen: { type: Number, default: null },
  phosphorus: { type: Number, default: null },
  potassium: { type: Number, default: null },
  gps_valid: { type: Boolean, default: false },
  latitude: { type: Number, default: null },
  longitude: { type: Number, default: null },
  altitude: { type: Number, default: null },
  speed_kmh: { type: Number, default: null },
  satellites: { type: Number, default: 0 },
  hdop: { type: Number, default: null },
  utc_time: { type: String, default: null },
  received_at: { type: Date, default: Date.now } // when the backend received it
});

module.exports = mongoose.model('Reading', readingSchema);
