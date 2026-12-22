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

CUT1_WAN = {
    "name": "Hot Water Cut 1 (Wan 2.1 I2V 14B)",
    "image": str(PROJECT_ROOT / "content/hot_water_dialogue/maya_cut1_wan_target.jpg"),
    "audio": str(PROJECT_ROOT / "content/hot_water_dialogue/cut1_maya_v2.mp3"),
    "workflow": str(SCRIPT_DIR / "workflows/hot_water/wan2_1_i2v_cut1_workflow.json"),
    "raw_output": str(PROJECT_ROOT / "content/hot_water_dialogue/renders/raw_wan21_cut1.mp4"),
    "cadence_output": str(PROJECT_ROOT / "content/hot_water_dialogue/renders/wan21_cut1_stepped_12fps.mp4"),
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
    
    log_info("🎬 Starting Cloud GPU Render for Maya Cut 1 on Wan 2.1 I2V (14B)")
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.15)
    
    try:
        # Check if spot VM exists or create it
        if not gcp.instance_exists():
            log_info(f"Creating Spot VM '{gcp.instance_name}' with pre-loaded disk...")
            if not gcp.create_spot_vm():
                log_error("Failed to create Spot VM.")
                sys.exit(1)
        elif not gcp.start_instance():
            log_error("Failed to start Spot VM. Please check GCP credentials and quotas.")
            sys.exit(1)
            
        gcp.open_ssh_tunnel(local_port=8188, remote_port=8188)
        client = ComfyUIClient(base_url="http://127.0.0.1:8188")
        if not client.wait_for_health(max_retries=60, interval=2.0):
            raise RuntimeError("ComfyUI server failed to respond.")
            
        log_info(f"Processing {CUT1_WAN['name']}...")
        
        up_img = client.upload_file(CUT1_WAN['image'])
        up_aud = client.upload_file(CUT1_WAN['audio'])
        
        with open(CUT1_WAN['workflow'], "r", encoding="utf-8") as f:
            prompt_graph = json.load(f)
            
        # Inject uploaded asset filenames into ComfyUI workflow
        prompt_graph["4"]["inputs"]["image"] = up_img
        prompt_graph["10"]["inputs"]["audio"] = up_aud
        
        log_info(f"Executing Wan 2.1 I2V workflow for {CUT1_WAN['name']}...")
        raw_mp4 = asyncio.run(client.execute_and_stream(prompt_graph, CUT1_WAN['raw_output']))
        log_success(f"✔ Completed {CUT1_WAN['name']} -> {raw_mp4}")
        
        apply_anime_cadence(raw_mp4, CUT1_WAN['cadence_output'])
        
    except Exception as e:
        log_error(f"Render failed: {str(e)}")
    finally:
        gcp.stop_instance()
        total_seconds = time.time() - start_time
        total_cost = (total_seconds / 3600.0) * gcp.cost_per_hour
        ledger.record_render(
            cost_usd=total_cost,
            duration_seconds=total_seconds,
            output_file="wan21_cut1",
            spot_vm=gcp.instance_name,
        )
        log_success(f"Render session closed. Total Cost: ${total_cost:.4f}")

if __name__ == "__main__":
    run_render()
