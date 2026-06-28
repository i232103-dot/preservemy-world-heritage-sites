# 🌍 PreserveMy.World — Heritage Sites Full-Stack App

A full-stack heritage sites registry with:
- **Flask REST API** (Python backend)
- **Vanilla HTML/CSS/JS** frontend (no framework)
- **React + Vite** frontend

---

## 📁 Project Structure

```
fullstack-app/
├── app.py              ← Flask REST API
├── index.html          ← Standalone HTML frontend
├── README.md
└── react-app/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        └── index.css
```

---

## 🐍 1. Run the Flask Backend

### Prerequisites
```bash
pip install flask flask-cors
```

### Start the server
```bash
cd fullstack-app
python app.py
```

The API will be available at:
- `http://127.0.0.1:5000`
- `http://0.0.0.0:5000` (all interfaces — accessible via your machine's LAN IP)

> **Note:** The Flask backend **must be running** for both frontends to work.

---

## 🌐 2. Open the HTML Frontend

With the Flask API running, simply open `index.html` in your browser:

```bash
# Option A: Double-click index.html in your file manager
# Option B: Use a simple HTTP server
cd fullstack-app
python -m http.server 8080
# Then visit: http://127.0.0.1:8080
```

> The HTML frontend fetches from `http://127.0.0.1:5000` directly.

---

## ⚛️ 3. Run the React App

```bash
cd fullstack-app/react-app
npm install
npm run dev
```

Visit: **`http://localhost:5173`**

The Vite dev server proxies `/api` requests to `http://127.0.0.1:5000` automatically.

---

## 🔌 4. API Reference

### Base URL
```
http://127.0.0.1:5000
```

### Endpoints

| Method | Endpoint           | Description                   |
|--------|--------------------|-------------------------------|
| GET    | `/`                | API status / health check     |
| GET    | `/api/sites`       | List all heritage sites       |
| GET    | `/api/sites/<id>`  | Get a single site by ID       |
| POST   | `/api/sites`       | Add a new heritage site       |

#### Query parameters for `GET /api/sites`
- `?at_risk=true` — filter to at-risk sites only
- `?at_risk=false` — filter to protected sites only
- `?type=Natural` — filter by type (`Archaeological`, `Cultural`, `Natural`, `Mixed`)

---

## 🧪 5. Test with curl

### GET — API status
```bash
curl http://127.0.0.1:5000/
```

### GET — All heritage sites
```bash
curl http://127.0.0.1:5000/api/sites
```

### GET — Sites at risk only
```bash
curl "http://127.0.0.1:5000/api/sites?at_risk=true"
```

### GET — A single site by ID
```bash
curl http://127.0.0.1:5000/api/sites/1
```

### POST — Add a new site
```bash
curl -X POST http://127.0.0.1:5000/api/sites \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Colosseum",
    "location": "Rome, Italy",
    "type": "Archaeological",
    "description": "An ancient amphitheater in the centre of Rome.",
    "at_risk": false,
    "year_listed": 1980
  }'
```

### POST — Add an at-risk site
```bash
curl -X POST http://127.0.0.1:5000/api/sites \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Timbuktu",
    "location": "Tombouctou, Mali",
    "type": "Cultural",
    "description": "Famous historic city of mosques and mud-brick buildings.",
    "at_risk": true,
    "year_listed": 1988
  }'
```

---

## 📬 6. Test with Postman

### Setup
1. Open Postman
2. Set the **Base URL** to `http://127.0.0.1:5000`

### GET all sites
- **Method:** `GET`
- **URL:** `http://127.0.0.1:5000/api/sites`
- Click **Send**

### GET single site
- **Method:** `GET`
- **URL:** `http://127.0.0.1:5000/api/sites/1`
- Click **Send**

### POST — Add a new site
- **Method:** `POST`
- **URL:** `http://127.0.0.1:5000/api/sites`
- **Headers:** `Content-Type: application/json`
- **Body → raw → JSON:**
```json
{
  "name": "Colosseum",
  "location": "Rome, Italy",
  "type": "Archaeological",
  "description": "The great Roman amphitheater.",
  "at_risk": false,
  "year_listed": 1980
}
```
- Click **Send** → should return `201 Created`

---

## 📡 7. Access via Direct IP (LAN / Network)

The Flask server binds to `0.0.0.0`, making it accessible on your local network.

### Find your machine's IP
```powershell
# Windows
ipconfig
# Look for IPv4 Address under your active network adapter
# Example: 192.168.1.42
```

### Access the API
```
http://192.168.1.42:5000/api/sites
```

### Access from another device on the same network
Point a browser or Postman on another device to:
```
http://<YOUR_MACHINE_IP>:5000
```

> **Firewall note:** You may need to allow port 5000 in Windows Firewall:
> `Control Panel → Windows Firewall → Advanced Settings → Inbound Rules → New Rule → Port 5000`

---

## 🔧 POST Request Body Schema

```json
{
  "name":        "string (required)",
  "location":    "string (required)",
  "type":        "Archaeological | Cultural | Natural | Mixed (required)",
  "description": "string (optional)",
  "at_risk":     "boolean (optional, default: false)",
  "year_listed": "integer (optional)",
  "image_url":   "string URL (optional)"
}
```

---

## 💡 Quick Start Checklist

- [ ] `pip install flask flask-cors`
- [ ] `python app.py` (keep this terminal open)
- [ ] Open `index.html` in browser **OR** run `cd react-app && npm install && npm run dev`
- [ ] Visit `http://localhost:5173` (React) or `http://127.0.0.1:8080` (HTML)
