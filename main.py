import asyncio
import threading
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
import uvicorn

from serialReader import telemetry_queue, run_serial

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start serial reader in a background thread
    loop = asyncio.get_event_loop()
    thread = threading.Thread(target=run_serial, args=(loop, telemetry_queue), daemon=True)
    thread.start()
    print("Serial reader thread started")
    yield
    # Cleanup if needed

app = FastAPI(lifespan=lifespan)

@app.websocket("/ws/telemetry")
async def telemetry_ws(websocket: WebSocket):
    await websocket.accept()
    print("WebSocket client connected")

    try:
        while True:
            # Wait for next telemetry packet
            data = await telemetry_queue.get()
            await websocket.send_json(data)
    except WebSocketDisconnect:
        print("❌ WebSocket client disconnected")
    except Exception as e:
        print("❌ WebSocket error:", e)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
