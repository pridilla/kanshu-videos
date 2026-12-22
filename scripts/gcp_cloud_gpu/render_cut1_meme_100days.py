#!/Users/peterridilla/Documents/fun/kanshu/videos/scripts/gcp_cloud_gpu/.venv/bin/python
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

def run_render():
    start_time = time.time()
    config = load_config()
    gcp = GCPManager(config)
    ledger = CostLedger(config)
    
    log_info("🎬 Starting Cloud GPU Render for Meme 100 Days: Scene 1 (风和日丽)")
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.08)
    
    # Ensure dirs exist
    (PROJECT_ROOT / "content/meme_100days/renders").mkdir(parents=True, exist_ok=True)
    (PROJECT_ROOT / "engine/public/content/meme_100days").mkdir(parents=True, exist_ok=True)
    
    try:
        if not gcp.start_instance():
            log_error("Failed to start Spot VM. Please check GCP credentials and quotas.")
            sys.exit(1)
            
        gcp.open_ssh_tunnel(local_port=8188, remote_port=8188)
        client = ComfyUIClient(base_url="http://127.0.0.1:8188")
        if not client.wait_for_health(max_retries=60, interval=2.0):
            raise RuntimeError("ComfyUI server failed to respond.")
            
        image_path = str(PROJECT_ROOT / "content/meme_100days/keyframes/scene1_keyframe.jpg")
        workflow_path = str(SCRIPT_DIR / "workflows/meme_100days/scene1_workflow.json")
        raw_output = str(PROJECT_ROOT / "content/meme_100days/renders/raw_h3_scene1.mp4")
        public_output = str(PROJECT_ROOT / "engine/public/content/meme_100days/scene1_video.mp4")
        
        log_info("Uploading reference image...")
        up_img = client.upload_file(image_path)
        
        prompt_graph = build_omni_modal_prompt(
            template_path=workflow_path,
            image_filename=up_img,
            video_filename=None,
            audio_filename=None,
            fps=24,
            crf=18,
            width=720,
            height=1280,
            frame_count=36,
            output_prefix="Meme100_Scene1_Master",
        )
        
        log_info("Executing H3 workflow for Scene 1 (36 frames / 1.5s @ 24 FPS)...")
        raw_mp4 = asyncio.run(client.execute_and_stream(prompt_graph, raw_output))
        log_success(f"✔ Completed Scene 1 -> {raw_mp4}")
        
        # Copy to public engine directory
        Path(public_output).parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["cp", raw_mp4, public_output], check=True)
        log_success(f"✔ Copied to engine public -> {public_output}")
        
    except Exception as e:
        log_error(f"Render failed: {str(e)}")
        raise
    finally:
        gcp.stop_instance()
        total_seconds = time.time() - start_time
        total_cost = (total_seconds / 3600.0) * gcp.cost_per_hour
        ledger.record_render(
            cost_usd=total_cost,
            duration_seconds=total_seconds,
            output_file="meme_100days_scene1",
            spot_vm=gcp.instance_name,
        )
        log_success(f"Render session closed. Total Cost: ${total_cost:.4f}")

if __name__ == "__main__":
    run_render()
