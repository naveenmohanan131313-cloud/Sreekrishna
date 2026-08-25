# 🪷 SreeKrishna Sadhana

> "Whatever you do, whatever you eat, whatever you offer or give away,
> whatever austerities you perform - do that, O Kaunteya, as an offering to Me."
> — Bhagavad Gita 9.27

A personal spiritual diary and gentle daily-activity tracker. Every activity
you log through the day — study, work, exercise, family, personal projects,
spiritual practice — can be marked **Offered to Krishna**. At the end of the
day you surrender the whole day as one offering: completed tasks, unfinished
tasks, successes, mistakes, effort, and experience.

## Stack
- **Frontend:** React (Vite), plain CSS with a design-token system, no UI framework
- **Backend:** Python, FastAPI, SQLAlchemy, SQLite (single portable `sadhana.db` file)

## Folder structure

```
sreekrishna-sadhana/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app entry point
│   │   ├── database.py        # SQLite engine/session
│   │   ├── models.py          # Day, Activity, Offering tables
│   │   ├── schemas.py         # Pydantic request/response shapes
│   │   ├── crud.py            # DB access helpers
│   │   └── routers/
│   │       ├── days.py        # day, notes, month summary, offering endpoints
│   │       └── activities.py  # create/update/delete activities
│   ├── requirements.txt
│   └── sadhana.db             # created automatically on first run
│
├── frontend/
│   ├── public/
│   │   └── audio/
│   │       └── om-namo-narayanaya.mp3   # <-- add your chant file here
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx / App.css
│   │   ├── index.css
│   │   ├── api/
│   │   │   └── client.js          # fetch wrapper for the API
│   │   ├── context/
│   │   │   ├── ThemeContext.jsx   # light/dark mode
│   │   │   └── AudioContext.jsx   # background chanting, autoplay-safe
│   │   ├── styles/
│   │   │   └── tokens.css         # colour/type/spacing design tokens
│   │   ├── components/
│   │   │   ├── Layout/Header.jsx
│   │   │   ├── AudioPlayer/       # play/pause/mute/volume + "Begin Chanting"
│   │   │   ├── ThemeToggle/
│   │   │   ├── Calendar/          # month grid, offered-day markers
│   │   │   ├── DayView/           # the day's activities + notes + ritual
│   │   │   ├── ActivityForm/      # add a new activity
│   │   │   ├── ActivityList/      # activity + offer toggle
│   │   │   └── OfferingRitual/    # end-of-day surrender
│   │   └── pages/
│   │       ├── Today.jsx          # today's offering (default view)
│   │       └── Journey.jsx        # calendar + history browser
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Running it

### 1. Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
This creates `backend/sadhana.db` automatically and serves the API at
`http://127.0.0.1:8000`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` calls to the backend
(configured in `vite.config.js`), so both must be running.

### 3. Add the chant
Drop an mp3 into `frontend/public/audio/om-namo-narayanaya.mp3`
(see `frontend/public/audio/README.txt`). On first visit the site tries to
autoplay softly; if the browser blocks it, a "Begin Chanting" screen appears.

## Data model
- **Day** — one row per calendar date, holds free-form diary notes
- **Activity** — belongs to a Day; has a category, notes, `completed`, and `offered` flags
- **Offering** — one per Day; the end-of-day reflection (gratitude, shortcomings,
  overall reflection) and an `is_offered` flag marking the day as formally surrendered

## Extending it
- Add authentication if you want this hosted for more than yourself
- Swap SQLite for Postgres by changing `DATABASE_URL` in `backend/app/database.py`
- Add streak/consistency stats on the Journey page using the existing month-summary endpoint
