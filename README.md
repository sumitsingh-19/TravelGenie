# TravelGenie — AI-Powered Personalized Travel Companion

> **Final-Year B.Tech Computer Science Capstone Project**  
> Built with modern full-stack web architecture, deterministic constraint optimization, and an elegant modern startup aesthetic matching Airbnb, Notion, and Linear.

---

## 🌟 Overview & Product Vision

**TravelGenie** solves the fragmentation and manual effort of vacation planning. Instead of being an AI wrapper producing hallucinations or free-form text, TravelGenie separates probabilistic natural language parsing from rigorous, deterministic mathematical scheduling:

```text
USER NATURAL PREFERENCES
        ↓
AI PARSING & STRUCTURING (Pace, Interests, Walking Limits)
        ↓
POI DISCOVERY & FILTERING
        ↓
MULTI-FACTOR EXPLAINABLE INTEREST SCORING
        ↓
TRANSIT, GEOGRAPHIC & ROUTE SEQUENCING
        ↓
CONSTRAINT SOLVING (Opening Hours, Time Limits, Fatigue)
        ↓
BUDGET VALIDATION & OPTIMIZATION
        ↓
PERSONALIZED ITINERARY TIMELINE
        ↓
WEATHER MONITORING & SENSORS
        ↓
DYNAMIC 1-CLICK RE-PLANNING
```

---

## 🎨 Design System & Visual Identity

All screens strictly follow the established TravelGenie design system established in the Login screen:
- **Primary Accent**: `#ff573d` (coral/orange) with `#f44d33` hover and soft glow `rgba(255,87,61,0.25)`
- **Background**: Soft warm off-white `#f4f4f4`
- **Cards**: Pure white `#ffffff` with rounded corners (`rounded-[32px]`, `rounded-2xl`) and subtle shadow `shadow-[0_4px_20px_rgba(0,0,0,0.08)]`
- **Typography & Brand**: Clean sans-serif, `TravelGenie`, "Plan Smarter, Travel Better" tagline, crisp high-contrast text (`#202020` / `#111827`, secondary `#666666`)
- **Pill Buttons**: `rounded-full` buttons with active scale transforms

---

## 🛠️ Technology Stack

### Frontend
- **React 19** + **Vite**
- **Tailwind CSS**
- **React Router v7**
- **Leaflet** + **React Leaflet** (OpenStreetMap rendering with numbered pins and route polylines)
- **Lucide React** (Modern clean iconography)
- **Axios** (With automatic JWT Bearer token interception)

### Backend
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose**
- **JWT Authentication** + **bcryptjs**
- **Custom Deterministic Optimizer Engine** (`filtering.js`, `scoring.js`, `scheduling.js`, `optimizer.js`)
- **Intelligent Local NLP Parser & Assistant Service** with live LLM (OpenAI / Gemini) hookup via environment variables

---

## 🚀 Installation & Running Locally

### Prerequisites
- Node.js (v18 or v24+)
- MongoDB running locally on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI

### 1. Backend Server Setup
```bash
cd server
npm install
npm run dev
```
*The server will start on `http://localhost:5000` and will automatically seed 26+ rich travel POIs across Paris, Goa, Manali, Jaipur, Bali, Tokyo, Kashmir, and Dubai on first startup.*

### 2. Frontend Client Setup
```bash
cd client
npm install
npm run dev
```
*The client dev server will launch on `http://localhost:5173`.*

---

## 🔑 Environment Variables

### Backend (`server/.env`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/travelgenie
JWT_SECRET=travelgenie_secret_key_2026
AI_API_KEY=
WEATHER_API_KEY=
GOOGLE_MAPS_API_KEY=
```

---

## 📱 Application Routes & Pages

| Route | Page Description |
|---|---|
| `/` | Modern landing page with hero, interactive preview, features, and how it works |
| `/login` | Beautiful authentication page with scenic travel photo and Google login button |
| `/register` | Account registration matching the exact design and aesthetics of the login page |
| `/dashboard` | Executive dashboard with metrics, upcoming trips, and explore destinations |
| `/trips` | "My Trips" hub: upcoming, completed, and draft trips with duplicate/share/delete |
| `/trips/new` | Multi-step trip creation wizard (Basics: Destination, Dates, Travelers, Budget, Style) |
| `/trips/new/preferences` | AI Natural Language prompt with "Analyze My Preferences" structured tag badges |
| `/trips/new/constraints` | Daily hours limits, walking tolerance, transport preferences, dietary, and avoid list |
| `/trips/:tripId/generating` | Animated 5-stage optimizer pipeline visualization |
| `/trips/:tripId` | Master itinerary timeline with times, transit durations, explainable scores, feedback |
| `/trips/:tripId/map` | Interactive Leaflet route map with numbered pins and synchronized stop sidebar |
| `/trips/:tripId/budget` | Budget optimizer with category breakdown and 1-click AI savings suggestions |
| `/trips/:tripId/weather` | 4-day forecast cards, rain advisory detection, and 1-click "Replan This Day" |
| `/trips/:tripId/group` | Group collaboration with member invites, consensus bars, and conflict warnings |
| `/expenses` | Expense tracker with planned vs actual spending, receipts table, and logging modal |
| `/saved` | Saved places and destination bookmarks with 1-click trip planner launch |
| `/assistant` | Context-aware AI chatbot that executes deterministic actions (remove stops, replan, show spend) |
| `/settings` | User profile, display currency, default pace, and external service connection status |
| `/share/:shareId` | Public read-only trip viewer with "Copy Link" and "Plan a Trip Like This" |

---

## 🧠 Core Engineering Principles

1. **Why It's Not Just an AI Wrapper**:
   - Probabilistic LLMs frequently hallucinate closed attractions, impossible travel times, or budget overruns.
   - TravelGenie restricts AI to what it excels at: **natural-language parsing** into structured JSON and generating **human-readable rationale**.
   - All scheduling (opening hours, visit durations, travel times, lunch intervals, and budget boundaries) is computed deterministically by our custom graph and time-interval constraint engine.

2. **Feasibility Validation**:
   - Reordering or dragging items recalculates route transit times and cross-references against opening/closing hours.
   - If an impossible schedule is attempted, the application detects the conflict and presents a user-friendly resolution modal.

3. **1-Click Dynamic Weather Replanning**:
   - If adverse conditions (rain/storms) are detected on an outdoor activity day, clicking "Replan This Day" swaps outdoor venues for top-rated indoor museums, palaces, or bistros within the same geographic cluster and budget.

4. **Zero-Config Fallback & Production Ready**:
   - Works immediately out-of-the-box without requiring third-party API keys, while fully prepared for enterprise Google Places, OpenWeatherMap, and Gemini API keys via `.env`.
