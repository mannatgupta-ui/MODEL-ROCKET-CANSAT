from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from serialReader import telemetry_queue

router = APIRouter()

@router.websocket("/ws/telemetry")
async def telemetry_ws(websocket: WebSocket):
    await websocket.accept()
    print("✅ WebSocket client connected")

    try:
        while True:
            data = await telemetry_queue.get()
            await websocket.send_json(data)

    except WebSocketDisconnect:
        print("❌ WebSocket client disconnected")

    except Exception as e:
        print("❌ WebSocket error:", e)
