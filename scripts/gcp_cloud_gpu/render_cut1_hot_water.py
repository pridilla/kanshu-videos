#!/usr/bin/env python3
import asyncio
import json
import os
import subprocess
import sys
import time
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent.parent
sys.path.insert(0, str(SCRIPT_DIR))

from cloud_render_orchestrator import (
    ComfyUIClient,
    CostLedger,
    GCPManager,
    load_config,
    log_error,
    log_info,
    log_success,
)

CUT1 = {
    "id": 1,
    "name": "Hot Water Cut 1 (Maya's Sneeze & Freeze)",
    "image1": "/Users/peterridilla/.gemini/antigravity/brain/47a83b38-bbb1-495e-990e-c74a246ccdd7/scene1_maya_clean_normal_1789419889905.jpg",
    "image2": "/Users/peterridilla/.gemini/antigravity/brain/47a83b38-bbb1-495e-990e-c74a246ccdd7/creative_bg_blizzard_1789419997719.jpg",
    "audio": str(PROJECT_ROOT / "content/hot_water_dialogue/cut1_maya.mp3"),
    "workflow": str(SCRIPT_DIR / "workflows/hot_water/cut1_workflow.json"),
    "raw_output": str(PROJECT_ROOT / "content/hot_water_dialogue/renders/raw_h3_cut1.mp4"),
    "cadence_output": str(PROJECT_ROOT / "engine/public/hot_water/cut1_video.mp4"),
}

def apply_anime_cadence(raw_mp4: str, out_mp4: str) -> None:
    out_path = Path(out_mp4)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y",
        "-i", raw_mp4,
        "-vf", "fps=12,fps=24",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-c:a", "copy",
        str(out_path)
    ]
    log_info(f"Applying stepped 12 FPS cadence to {raw_mp4} -> {out_path}...")
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        log_error(f"FFmpeg cadence error: {res.stderr}")
        raise RuntimeError(f"FFmpeg failed: {res.stderr}")
    log_success(f"Anime cadence applied successfully -> {out_path}")

def run_render():
    start_time = time.time()
    config = load_config()
    gcp = GCPManager(config)
    ledger = CostLedger(config)
    
    log_info("🎬 Starting Cloud GPU Render for Hot Water Cut 1")
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.20)
    
    try:
        if not gcp.start_instance():
            log_error("Failed to start Spot VM. Please check GCP credentials and quotas.")
            sys.exit(1)
            
        gcp.open_ssh_tunnel(local_port=8188, remote_port=8188)
        client = ComfyUIClient(base_url="http://127.0.0.1:8188")
        if not client.wait_for_health(max_retries=60, interval=2.0):
            raise RuntimeError("ComfyUI server failed to respond.")
            
        log_info(f"Processing {CUT1['name']}...")
        
        up_img1 = client.upload_file(CUT1['image1'])
        up_img2 = client.upload_file(CUT1['image2'])
        up_aud = client.upload_file(CUT1['audio'])
        
        with open(CUT1['workflow'], "r", encoding="utf-8") as f:
            prompt_graph = json.load(f)
            
        # Inject uploaded asset filenames into nodes
        prompt_graph["10"]["inputs"]["image"] = up_img1
        prompt_graph["11"]["inputs"]["image"] = up_img2
        prompt_graph["12"]["inputs"]["audio"] = up_aud
        
        log_info(f"Executing workflow for {CUT1['name']}...")
        raw_mp4 = asyncio.run(client.execute_and_stream(prompt_graph, CUT1['raw_output']))
        log_success(f"✔ Completed {CUT1['name']} -> {raw_mp4}")
        
        apply_anime_cadence(raw_mp4, CUT1['cadence_output'])
        
    except Exception as e:
        log_error(f"Render failed: {str(e)}")
    finally:
        gcp.stop_instance()
        total_seconds = time.time() - start_time
        total_cost = (total_seconds / 3600.0) * gcp.cost_per_hour
        ledger.record_render(
            cost_usd=total_cost,
            duration_seconds=total_seconds,
            output_file="hot_water_cut1",
            spot_vm=gcp.instance_name,
        )
        log_success(f"Render session closed. Total Cost: ${total_cost:.4f}")

if __name__ == "__main__":
    run_render()
