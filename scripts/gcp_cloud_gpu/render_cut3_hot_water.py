#!/usr/bin/env python3
import asyncio
import json
import os
import shutil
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

CUT3 = {
    "id": 3,
    "name": "Hot Water Cut 3 (Maya Skepticism Blueprint)",
    "image1": "/Users/peterridilla/.gemini/antigravity/brain/47a83b38-bbb1-495e-990e-c74a246ccdd7/scene3_maya_clean_keyframe_1789592020145.jpg",
    "image2": "/Users/peterridilla/.gemini/antigravity/brain/47a83b38-bbb1-495e-990e-c74a246ccdd7/creative_bg_blueprint_1789592053541.jpg",
    "audio": str(PROJECT_ROOT / "content/hot_water_dialogue/cut3_maya.mp3"),
    "workflow": str(SCRIPT_DIR / "workflows/hot_water/cut3_workflow.json"),
    "raw_output": str(PROJECT_ROOT / "content/hot_water_dialogue/renders/raw_h3_cut3.mp4"),
    "final_output": str(PROJECT_ROOT / "engine/public/hot_water/cut3_video.mp4"),
}

def run_render():
    start_time = time.time()
    config = load_config()
    gcp = GCPManager(config)
    ledger = CostLedger(config)
    
    log_info("🎬 Starting Cloud GPU Render for Hot Water Cut 3 (Native 24 FPS)")
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.25)
    
    try:
        if not gcp.start_instance():
            log_error("Failed to start Spot VM. Please check GCP credentials and quotas.")
            sys.exit(1)
            
        gcp.open_ssh_tunnel(local_port=8188, remote_port=8188)
        client = ComfyUIClient(base_url="http://127.0.0.1:8188")
        if not client.wait_for_health(max_retries=60, interval=2.0):
            raise RuntimeError("ComfyUI server failed to respond.")
            
        log_info(f"Processing {CUT3['name']}...")
        
        up_img1 = client.upload_file(CUT3['image1'])
        up_img2 = client.upload_file(CUT3['image2'])
        up_aud = client.upload_file(CUT3['audio'])
        
        with open(CUT3['workflow'], "r", encoding="utf-8") as f:
            prompt_graph = json.load(f)
            
        # Inject uploaded asset filenames into nodes
        prompt_graph["10"]["inputs"]["image"] = up_img1
        prompt_graph["11"]["inputs"]["image"] = up_img2
        prompt_graph["12"]["inputs"]["audio"] = up_aud
        
        log_info(f"Executing workflow for {CUT3['name']} (122 frames)...")
        raw_mp4 = asyncio.run(client.execute_and_stream(prompt_graph, CUT3['raw_output']))
        log_success(f"✔ Completed {CUT3['name']} -> {raw_mp4}")
        
        # User directive: DO NOT apply 12 FPS decimation - keep pure native 24 FPS
        out_p = Path(CUT3['final_output'])
        out_p.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(raw_mp4, out_p)
        log_success(f"Preserved native 24 FPS (no 12 FPS limit applied) -> {out_p}")
        
    except Exception as e:
        log_error(f"Render failed: {str(e)}")
    finally:
        gcp.stop_instance()
        total_seconds = time.time() - start_time
        total_cost = (total_seconds / 3600.0) * gcp.cost_per_hour
        ledger.record_render(
            cost_usd=total_cost,
            duration_seconds=total_seconds,
            output_file="hot_water_cut3",
            spot_vm=gcp.instance_name,
        )
        log_success(f"Render session closed. Total Cost: ${total_cost:.4f}")

if __name__ == "__main__":
    run_render()
