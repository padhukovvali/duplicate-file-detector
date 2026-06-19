# Smart Duplicate File Detector & Performance Analyzer

A full-stack university expo project that compares three duplicate filename detection algorithms:

- Brute Force nested loops: `O(n^2)`
- Merge Sort + adjacent scan: `O(n log n)`
- Hash Set lookup: `O(n)`

## Project Structure

```text
src/
  backend/
    app.py
    requirements.txt
    data/sample_files.json
  frontend/
    package.json
    index.html
    vite.config.js
    tailwind.config.js
    postcss.config.js
    src/
      App.jsx
      main.jsx
      styles.css
      components/
      lib/
```

## Run Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

The Flask API runs on `http://127.0.0.1:5001`.

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite app runs on `http://127.0.0.1:5173`.

## API

- `GET /api/health`
- `GET /api/sample`
- `POST /api/analyze`

Example request:

```json
{
  "files": [
    "report.pdf",
    "notes.txt",
    "report.pdf"
  ]
}
```
Updated project on June 19, 2026.Updated on June 19
