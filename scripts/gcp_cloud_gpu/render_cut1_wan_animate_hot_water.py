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

CUT1_ANIMATE = {
    "name": "Hot Water Cut 1 (Wan 2.2 Animate H3-Driven)",
    "image": str(PROJECT_ROOT / "content/hot_water_dialogue/maya_cut1_wan_target.jpg"),
    "driving_video": str(PROJECT_ROOT / "content/hot_water_dialogue/renders/h3_driving_cut1_480x832.mp4"),
    "workflow": str(SCRIPT_DIR / "workflows/hot_water/wan2_2_animate_cut1_workflow.json"),
    "raw_output": str(PROJECT_ROOT / "content/hot_water_dialogue/renders/raw_wan_animate_cut1.mp4"),
    "cadence_output": str(PROJECT_ROOT / "content/hot_water_dialogue/renders/wan_animate_cut1_stepped_12fps.mp4"),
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
    
    log_info("🎬 Starting Cloud GPU Render for Maya Cut 1 on Wan 2.2 Animate (H3-Driven)")
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.18)
    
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
            
        log_info(f"Processing {CUT1_ANIMATE['name']}...")
        
        up_img = client.upload_file(CUT1_ANIMATE['image'])
        up_vid = client.upload_file(CUT1_ANIMATE['driving_video'])
        
        with open(CUT1_ANIMATE['workflow'], "r", encoding="utf-8") as f:
            prompt_graph = json.load(f)
            
        # Inject uploaded asset filenames into ComfyUI workflow
        prompt_graph["6"]["inputs"]["image"] = up_img
        prompt_graph["8"]["inputs"]["video"] = up_vid
        
        log_info(f"Executing Wan 2.2 Animate workflow for {CUT1_ANIMATE['name']}...")
        raw_mp4 = asyncio.run(client.execute_and_stream(prompt_graph, CUT1_ANIMATE['raw_output']))
        log_success(f"✔ Completed {CUT1_ANIMATE['name']} -> {raw_mp4}")
        
        apply_anime_cadence(raw_mp4, CUT1_ANIMATE['cadence_output'])
        
        # Copy to artifacts for easy review
        artifact_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/47a83b38-bbb1-495e-990e-c74a246ccdd7")
        subprocess.run(["cp", raw_mp4, str(artifact_dir / "raw_wan_animate_cut1.mp4")], check=False)
        subprocess.run(["cp", CUT1_ANIMATE['cadence_output'], str(artifact_dir / "wan_animate_cut1_stepped_12fps.mp4")], check=False)
        
    except Exception as e:
        log_error(f"Render failed: {str(e)}")
    finally:
        gcp.stop_instance()
        total_seconds = time.time() - start_time
        total_cost = (total_seconds / 3600.0) * gcp.cost_per_hour
        ledger.record_run(
            video_name=CUT1_ANIMATE['name'],
            duration_seconds=total_seconds,
            cost_usd=total_cost,
            success=True,
            metadata={"model": "Wan 2.2 Animate 14B", "driving_video": "h3_pose_to_pose"}
        )
        log_success(f"Render session closed. Total Cost: ${total_cost:.4f}")

if __name__ == "__main__":
    run_render()
