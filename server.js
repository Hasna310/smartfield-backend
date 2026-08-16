require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const mqtt = require('mqtt');
const Reading = require('./models/Reading');

const app = express();
app.use(cors());
app.use(express.json());

// =====================================================
// 1. CONNECT TO MONGODB
// =====================================================
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.error('❌ MongoDB connection error:', err.message));

// =====================================================
// 2. CONNECT TO MQTT BROKER (same broker as your ESP32)
// =====================================================
const mqttClient = mqtt.connect(process.env.MQTT_BROKER_URL);
const MQTT_TOPIC = process.env.MQTT_TOPIC || 'esp32/data';

mqttClient.on('connect', () => {
  console.log('✅ Connected to MQTT broker:', process.env.MQTT_BROKER_URL);
  mqttClient.subscribe(MQTT_TOPIC, (err) => {
    if (err) console.error('❌ MQTT subscribe error:', err.message);
    else console.log('✅ Subscribed to topic:', MQTT_TOPIC);
  });
});

mqttClient.on('error', (err) => {
  console.error('❌ MQTT connection error:', err.message);
});

// Every time the ESP32 publishes a new JSON message, this runs
mqttClient.on('message', async (topic, message) => {
  if (topic !== MQTT_TOPIC) return;

  try {
    const data = JSON.parse(message.toString());
    console.log('📩 Received sensor data:', data);

    const reading = new Reading(data);
    await reading.save();
    console.log('💾 Saved to MongoDB, id:', reading._id);

    // This is where alert-threshold checks will go later (Step: SMS alerts)
  } catch (err) {
    console.error('❌ Failed to process MQTT message:', err.message);
  }
});

// =====================================================
// 3. REST API — this is what the dashboard will call
// =====================================================

// Health check — visit this in your browser to confirm the server is alive
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    mqtt: mqttClient.connected ? 'connected' : 'disconnected'
  });
});

// Get the most recent reading
app.get('/api/readings/latest', async (req, res) => {
  try {
    const latest = await Reading.findOne().sort({ received_at: -1 });
    res.json(latest || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get historical readings, e.g. /api/readings/history?limit=100
app.get('/api/readings/history', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const readings = await Reading.find()
      .sort({ received_at: -1 })
      .limit(limit);
    res.json(readings.reverse()); // oldest first, easier for charts
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================================================
// 4. START SERVER
// =====================================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 SmartField backend running on http://localhost:${PORT}`);
  console.log(`   Try it: http://localhost:${PORT}/api/health`);
});
