# Srinivas Institute SmartPark — IoT Autonomous Parking System

A comprehensive Smart Parking Web & Mobile Application featuring real-time parking slot occupancy monitoring, automated gate barriers, Twilio SMS alerts, and **MongoDB Atlas Cloud Database Integration**.

---

## 🍃 MongoDB Atlas Cloud Integration (Slots 1, 2, 3, 4)

In this project:
- **Slots 1, 2, 3, and 4** (`Slot 01`, `Slot 02`, `Slot 03`, `Slot 04`) are connected to **MongoDB Atlas Cloud Database**.
  - If a slot is marked **occupied** in the MongoDB database, it instantly reflects as **BUSY / Occupied** in the web app.
  - If a slot is marked **empty** in the MongoDB database, it reflects as **EMPTY / Available** in the web app.
- **Slots 5 and 6** (`Slot 05`, `Slot 06`) remain local campus parking bays (untouched).

### MongoDB Connection URI
Configured in `.env`:
```env
MONGODB_URI=mongodb+srv://<db_username>:<db_password>@smartparking.uxwiyom.mongodb.net/?appName=SmartParking
MONGODB_DB_NAME=smartparking
```
> **Note**: Replace `<db_username>` and `<db_password>` in your `.env` file with your MongoDB database credentials.

### MongoDB REST API Endpoints
- `GET /api/mongodb/status` — Cluster connection status & telemetry
- `GET /api/mongodb/slots` — Live state of Slots 1, 2, 3, 4
- `POST /api/mongodb/slots/update` — Update slot state in MongoDB (Payload: `{ slotNumber: 1, status: "available" | "occupied", currentPlate?: string }`)
- `POST /api/mongodb/reconnect` — Trigger reconnection attempt to MongoDB cluster

---

## 🚀 Running the Project

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Backend Server (Twilio + MongoDB Gateway on port 5000)**:
   ```bash
   npm run server
   ```

3. **Start Frontend Client (Vite Dev Server)**:
   ```bash
   npm run dev
   ```

