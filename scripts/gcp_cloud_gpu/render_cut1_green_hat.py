#!/usr/bin/env python3
import asyncio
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
from workflows.workflow_builder import build_omni_modal_prompt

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
    
    log_info("🎬 Starting Cloud GPU Render for Green Hat Cut 1")
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.05)
    
    # Ensure dirs exist
    (PROJECT_ROOT / "content/green_hat_dialogue/renders").mkdir(parents=True, exist_ok=True)
    (PROJECT_ROOT / "engine/public/green_hat").mkdir(parents=True, exist_ok=True)
    
    try:
        if not gcp.start_instance():
            log_error("Failed to start Spot VM. Please check GCP credentials and quotas.")
            sys.exit(1)
            
        gcp.open_ssh_tunnel(local_port=8188, remote_port=8188)
        client = ComfyUIClient(base_url="http://127.0.0.1:8188")
        if not client.wait_for_health(max_retries=60, interval=2.0):
            raise RuntimeError("ComfyUI server failed to respond.")
            
        image_path = "/Users/peterridilla/.gemini/antigravity/brain/47a83b38-bbb1-495e-990e-c74a246ccdd7/jia_keyframe_green_hat_1789018682315.jpg"
        audio_path = str(PROJECT_ROOT / "content/green_hat_dialogue/cut1_jia.mp3")
        workflow_path = str(SCRIPT_DIR / "workflows/green_hat/cut1_workflow.json")
        raw_output = str(PROJECT_ROOT / "content/green_hat_dialogue/renders/raw_h3_cut1.mp4")
        cadence_output = str(PROJECT_ROOT / "engine/public/green_hat/cut1_video.mp4")
        
        log_info(f"Uploading assets...")
        up_img = client.upload_file(image_path)
        up_aud = client.upload_file(audio_path)
        
        prompt_graph = build_omni_modal_prompt(
            template_path=workflow_path,
            image_filename=up_img,
            audio_filename=up_aud,
            local_audio_path=audio_path,
            fps=24,
            crf=18,
            output_prefix="GreenHat_Cut1_Master",
        )
        
        log_info(f"Executing workflow for Cut 1...")
        raw_mp4 = asyncio.run(client.execute_and_stream(prompt_graph, raw_output))
        log_success(f"✔ Completed Cut 1 -> {raw_mp4}")
        
        apply_anime_cadence(raw_mp4, cadence_output)
        
    except Exception as e:
        log_error(f"Render failed: {str(e)}")
    finally:
        gcp.stop_instance()
        total_seconds = time.time() - start_time
        total_cost = (total_seconds / 3600.0) * gcp.cost_per_hour
        ledger.record_render(
            cost_usd=total_cost,
            duration_seconds=total_seconds,
            output_file="green_hat_cut1",
            spot_vm=gcp.instance_name,
        )
        log_success(f"Render session closed. Total Cost: ${total_cost:.4f}")

if __name__ == "__main__":
    run_render()
