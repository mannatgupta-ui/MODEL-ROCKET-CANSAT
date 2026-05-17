import asyncio
import json
from fastapi import FastAPI
import websockets

app = FastAPI()

# This holds the merged latest state
latest_telemetry = {}

BACKEND_WS_URL = "ws://localhost:8000/ws/telemetry"

async def ws_listener():
    global latest_telemetry

    while True:
        try:
            async with websockets.connect(BACKEND_WS_URL) as ws:
                print("Gateway connected to backend WS")

                async for message in ws:
                    data = json.loads(message)

                    # Merge packet into global telemetry
                    latest_telemetry.update(data)

        except Exception as e:
            print("WS error, retrying...", e)
            await asyncio.sleep(2)


@app.on_event("startup")
async def startup():
    asyncio.create_task(ws_listener())


@app.get("/telemetry")
def get_telemetry():
    return latest_telemetry
import uvicorn

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=9000)
