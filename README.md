# Model Rocket Telemetry System

This project consists of a Python backend that reads serial telemetry data from a model rocket and a React (Vite) frontend UI that visualizes the telemetry in real-time.

Here is a complete breakdown of the requirements and how to install them for both the backend and the UI.

---

## 1. System Requirements
To run this project, you will need the following installed on your system:
- **Python 3.8+** (for the backend)
- **Node.js 18+** (for the frontend UI)
- **npm** (comes with Node.js, used for installing UI dependencies)

---

## 2. Backend Requirements (Python)

The backend reads from a serial port, decodes the packets, and serves them over a WebSocket using FastAPI.

### Dependencies
- `fastapi` (Web framework for the API and WebSockets)
- `uvicorn` (ASGI server to run FastAPI)
- `pyserial` (Library to read from the COM port)

### Installation & Setup
1. Open a terminal in the root folder (`MODEL ROCKET`).
2. (Optional but recommended) Create a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install the required Python packages using the `requirements.txt` file:
   ```bash
   pip install -r requirements.txt
   ```
4. **Configuration:** Ensure the correct COM port is set in `serialReader.py` (currently set to `COM10`).

### Running the Backend
```bash
python main.py
```
*The backend will start running on `http://0.0.0.0:8000`.*

---

## 3. Frontend Requirements (UI)

The UI is built using React, Vite, TypeScript, TailwindCSS, and Three.js for 3D rendering.

### Key Dependencies (from `ui/package.json`)
- **Framework & State:** `react`, `react-dom`, `react-router-dom`, `zustand`
- **3D Visualization:** `three`, `@react-three/fiber`, `@react-three/drei`
- **Styling & UI Components:** `tailwindcss`, `lucide-react`, `radix-ui` primitives, `shadcn/ui` (via Radix and Tailwind)
- **Data Visualization:** `recharts`
- **Build Tool:** `vite`

### Installation & Setup
1. Open a terminal and navigate to the `ui` folder:
   ```bash
   cd ui
   ```
2. Install all the Node.js dependencies using npm:
   ```bash
   npm install
   ```

### Running the Frontend
While inside the `ui` folder, start the development server:
```bash
npm run dev
```
*The UI will typically be accessible at `http://localhost:5173` or similar (check the terminal output).*

---

## Summary of Startup Flow
To run the full application:
1. Connect your telemetry receiver to the computer (verify it's on COM10 or update `serialReader.py`).
2. Open Terminal 1, run the backend: `python main.py`.
3. Open Terminal 2, navigate to `/ui`, and run the frontend: `npm run dev`.
4. Open the provided localhost link in your browser to view the rocket telemetry.
