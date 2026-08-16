# SmartField Backend — Setup Guide (for first-time setup)

This server does 3 things:
1. Listens to the same MQTT broker your ESP32 publishes to
2. Saves every sensor reading into a MongoDB database
3. Gives your dashboard a proper API to fetch live + historical data from

Follow these steps exactly, in order. Don't skip ahead.

---

## Step 1 — Install Node.js
1. Go to https://nodejs.org and download the **LTS version**.
2. Install it (just click through the installer).
3. Confirm it worked — open a terminal (Command Prompt / Terminal app) and type:
   ```
   node -v
   npm -v
   ```
   You should see version numbers, not an error.

---

## Step 2 — Create a free MongoDB Atlas database
1. Go to https://www.mongodb.com/cloud/atlas/register and make a free account.
2. Create a new **free (M0) cluster** — takes a few minutes to spin up.
3. Under "Database Access", create a database user with a username and password (save these somewhere safe).
4. Under "Network Access", click "Add IP Address" → "Allow Access From Anywhere" (0.0.0.0/0) — fine for a student project.
5. Click "Connect" on your cluster → "Drivers" → copy the connection string. It looks like:
   ```
   mongodb+srv://username:<password>@yourcluster.mongodb.net/
   ```
6. Replace `<password>` with your actual database user password, and add `smartfield` as the database name at the end:
   ```
   mongodb+srv://username:yourpassword@yourcluster.mongodb.net/smartfield
   ```

---

## Step 3 — Set up this project
1. Copy this whole `smartfield-backend` folder onto your computer.
2. Open a terminal **inside this folder** (e.g. `cd smartfield-backend`).
3. Install the dependencies:
   ```
   npm install
   ```
4. Copy `.env.example` to a new file called `.env`:
   ```
   cp .env.example .env
   ```
   (On Windows, just duplicate the file and rename it to `.env`)
5. Open `.env` in any text editor and paste in your MongoDB connection string from Step 2 as `MONGODB_URI`.
   Leave the MQTT and PORT values as they are — they already match your ESP32 code.

---

## Step 4 — Run it
```
npm start
```

You should see:
```
✅ Connected to MongoDB
✅ Connected to MQTT broker: mqtt://broker.hivemq.com:1883
✅ Subscribed to topic: esp32/data
🚀 SmartField backend running on http://localhost:3000
```

If your ESP32 is powered on and publishing, you'll also start seeing:
```
📩 Received sensor data: { temperature: 28.5, ... }
💾 Saved to MongoDB, id: ...
```

---

## Step 5 — Test it
Open these in your browser while the server is running:
- http://localhost:3000/api/health → confirms MongoDB + MQTT are connected
- http://localhost:3000/api/readings/latest → shows the most recent sensor reading
- http://localhost:3000/api/readings/history?limit=20 → shows the last 20 readings

If `/api/readings/latest` returns `{}`, it means no data has arrived yet — check your ESP32 is powered on and connected to WiFi.

---

## Troubleshooting
| Problem | Likely cause |
|---|---|
| `MongoDB connection error` | Wrong password in `.env`, or IP not whitelisted in Atlas Network Access |
| `MQTT connection error` | No internet, or broker.hivemq.com temporarily down (rare) |
| Server runs but `latest` is always empty | ESP32 not powered on, not connected to WiFi, or publishing to a different topic name — double check `esp32/data` matches exactly |
| `npm install` fails | Make sure you're inside the `smartfield-backend` folder when running it |

---

## What's next
Once this is running and saving data:
- Update your dashboard's JavaScript to `fetch('http://localhost:3000/api/readings/history')` instead of relying only on live MQTT, so charts show real history.
- When you're ready, we'll add Twilio SMS alerts as a next step — the code already has a comment marking exactly where that logic goes (`// This is where alert-threshold checks will go later`).
