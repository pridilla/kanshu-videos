#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = ["requests", "websockets", "rich"]
# ///
"""
Dispatch and monitor MiniMax H3 Omni-Modal renders directly on remote Mac M3 Max.
"""

import argparse
import asyncio
import json
import os
import sys
import time
from pathlib import Path
from typing import Any, Dict, Optional
import requests
import websockets
from rich.console import Console
from rich.panel import Panel
from rich.progress import Progress, SpinnerColumn, BarColumn, TextColumn, TimeRemainingColumn

console = Console()

def log_info(msg: str) -> None:
    console.print(f"[bold cyan]ℹ [INFO][/bold cyan] {msg}")

def log_success(msg: str) -> None:
    console.print(f"[bold green]✔ [SUCCESS][/bold green] {msg}")

def log_error(msg: str) -> None:
    console.print(f"[bold red]✖ [ERROR][/bold red] {msg}")


def upload_asset(server: str, file_path: str) -> str:
    """Uploads asset to ComfyUI /upload/image endpoint."""
    url = f"{server.rstrip('/')}/upload/image"
    p = Path(file_path)
    if not p.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    log_info(f"Uploading '{p.name}' ({p.stat().st_size / (1024*1024):.2f} MB) to M3 Max ComfyUI...")
    with open(p, "rb") as f:
        files = {"image": (p.name, f)}
        r = requests.post(url, files=files, timeout=60)
        r.raise_for_status()
        data = r.json()
        return data.get("name", p.name)


async def execute_and_stream_m3(
    server: str,
    prompt_graph: Dict[str, Any],
    output_path: str,
) -> str:
    """Queues job and streams live progress from M3 Max over WebSocket."""
    base_url = server.rstrip('/')
    ws_url = base_url.replace("http://", "ws://").replace("https://", "wss://") + "/ws"

    client_id = f"m3_client_{int(time.time())}"
    ws_endpoint = f"{ws_url}?clientId={client_id}"

    log_info(f"Connecting to WebSocket: {ws_endpoint}")
    async with websockets.connect(ws_endpoint, max_size=100 * 1024 * 1024) as ws:
        # Submit prompt
        payload = {"prompt": prompt_graph, "client_id": client_id}
        r = requests.post(f"{base_url}/prompt", json=payload, timeout=30)
        if r.status_code != 200:
            raise RuntimeError(f"Failed to queue prompt: {r.status_code} {r.text}")
        prompt_id = r.json().get("prompt_id")
        log_success(f"Job queued on M3 Max! Prompt ID: [bold]{prompt_id}[/bold]")

        cur_node_id: Optional[str] = None
        cur_node_title: str = ""
        output_images = []

        progress = Progress(
            SpinnerColumn(),
            TextColumn("[progress.description]{task.description}"),
            BarColumn(),
            TextColumn("[progress.percentage]{task.percentage:>3.0f}%"),
            TimeRemainingColumn(),
            console=console,
            transient=True,
        )

        active_task = None
        progress.start()

        try:
            while True:
                msg = await ws.recv()
                if isinstance(msg, bytes):
                    continue

                event = json.loads(msg)
                msg_type = event.get("type")
                data = event.get("data", {})

                if msg_type == "status":
                    status_info = data.get("status", {})
                    exec_info = status_info.get("exec_info", {})
                    q_rem = exec_info.get("queue_remaining", 0)

                elif msg_type == "execution_start":
                    if data.get("prompt_id") == prompt_id:
                        log_info("🚀 Execution started on Apple Silicon Metal (MPS)...")

                elif msg_type == "executing":
                    node_id = data.get("node")
                    if node_id is None:
                        if data.get("prompt_id") == prompt_id:
                            log_success("All workflow nodes finished executing!")
                            break
                    else:
                        cur_node_id = str(node_id)
                        meta = prompt_graph.get(cur_node_id, {}).get("_meta", {})
                        cur_node_title = meta.get("title", f"Node #{cur_node_id}")
                        log_info(f"⚡ Executing on Metal: [bold]{cur_node_title}[/bold] (Node #{cur_node_id})")
                        if active_task is not None:
                            progress.remove_task(active_task)
                            active_task = None

                elif msg_type == "progress":
                    val = data.get("value", 0)
                    max_val = data.get("max", 1)
                    if active_task is None:
                        active_task = progress.add_task(f"Processing {cur_node_title}", total=max_val)
                    progress.update(active_task, completed=val, total=max_val)

                elif msg_type == "executed":
                    if data.get("prompt_id") == prompt_id:
                        out_data = data.get("output", {})
                        for k, v in out_data.items():
                            if isinstance(v, list):
                                for item in v:
                                    if isinstance(item, dict) and "filename" in item:
                                        output_images.append(item)

                elif msg_type == "execution_error":
                    if data.get("prompt_id") == prompt_id:
                        err_msg = data.get("exception_message", "Unknown error")
                        err_trace = data.get("traceback", "")
                        progress.stop()
                        log_error(f"Execution Error on M3 Max:\n{err_msg}\n{err_trace}")
                        raise RuntimeError(f"M3 Max Execution Error: {err_msg}")

        finally:
            progress.stop()

        # Retrieve output
        # If output_images is empty, check history endpoint
        if not output_images:
            h_res = requests.get(f"{base_url}/history/{prompt_id}", timeout=30)
            if h_res.status_code == 200:
                h_data = h_res.json().get(prompt_id, {}).get("outputs", {})
                for node_out in h_data.values():
                    for key, val in node_out.items():
                        if isinstance(val, list):
                            for item in val:
                                if isinstance(item, dict) and "filename" in item:
                                    output_images.append(item)

        if not output_images:
            raise RuntimeError("No output video file generated.")

        target_item = output_images[-1]
        fn = target_item["filename"]
        subfolder = target_item.get("subfolder", "")
        file_type = target_item.get("type", "output")

        view_url = f"{base_url}/view?filename={fn}&subfolder={subfolder}&type={file_type}"
        log_info(f"Downloading master video from M3 Max: '{fn}'...")

        v_res = requests.get(view_url, timeout=120)
        v_res.raise_for_status()

        out_path = Path(output_path).resolve()
        out_path.parent.mkdir(parents=True, exist_ok=True)
        with open(out_path, "wb") as f:
            f.write(v_res.content)

        log_success(f"Master MP4 saved to: [bold green]{out_path}[/bold green] ({len(v_res.content)/(1024*1024):.2f} MB)")
        return str(out_path)


def main():
    parser = argparse.ArgumentParser(description="Render MiniMax H3 on Remote M3 Max")
    parser.add_argument("-s", "--server", default="http://192.168.100.15:8188", help="M3 Max ComfyUI URL")
    parser.add_argument("-i", "--image", required=True, help="Path to character reference image")
    parser.add_argument("-v", "--video", required=True, help="Path to driving video")
    parser.add_argument("-a", "--audio", required=True, help="Path to voiceover audio track")
    parser.add_argument("-o", "--output", default="out/maodun_scene_01_m3max.mp4", help="Output MP4 path")
    parser.add_argument("-w", "--workflow", default="scripts/gcp_cloud_gpu/workflows/minimax_h3_prompt_manual_template.json", help="Workflow JSON path")
    parser.add_argument("--fps", type=int, default=24, help="Target FPS")
    args = parser.parse_args()

    console.print(Panel.fit(
        f"[bold green]🚀 Kanshu M3 Max Apple Silicon Video Renderer[/bold green]\n"
        f"Target Host: {args.server} | Metal (MPS) 0-SWAP Unified Memory\n"
        f"Image: {Path(args.image).name} | Video: {Path(args.video).name} | Audio: {Path(args.audio).name}",
        border_style="green"
    ))

    # 1. Upload files
    up_img = upload_asset(args.server, args.image)
    up_vid = upload_asset(args.server, args.video)
    up_aud = upload_asset(args.server, args.audio)

    # 2. Build prompt
    sys.path.insert(0, str(Path(__file__).resolve().parent / "gcp_cloud_gpu"))
    from workflows.workflow_builder import build_omni_modal_prompt

    prompt_graph = build_omni_modal_prompt(
        template_path=args.workflow,
        image_filename=up_img,
        video_filename=up_vid,
        audio_filename=up_aud,
        local_video_path=args.video,
        local_audio_path=args.audio,
        fps=args.fps,
    )

    # 3. Stream & Download
    start_t = time.time()
    out_file = asyncio.run(execute_and_stream_m3(args.server, prompt_graph, args.output))
    elapsed = time.time() - start_t

    log_success(f"Complete in {elapsed:.2f}s ({elapsed/60:.2f} min)! Total Cloud Compute Cost: $0.00 (Local Hardware) 🎉")


if __name__ == "__main__":
    main()
