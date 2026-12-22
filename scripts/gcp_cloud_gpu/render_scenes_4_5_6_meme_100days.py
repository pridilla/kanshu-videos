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

SCENES_TO_RENDER = [
    {
        "id": "scene4",
        "title": "Scene 4 (呆若木鸡)",
        "image": str(PROJECT_ROOT / "content/meme_100days/keyframes/scene4_keyframe.jpg"),
        "workflow": str(SCRIPT_DIR / "workflows/meme_100days/scene4_workflow.json"),
        "raw_output": str(PROJECT_ROOT / "content/meme_100days/renders/raw_h3_scene4.mp4"),
        "public_output": str(PROJECT_ROOT / "engine/public/content/meme_100days/scene4_video.mp4"),
        "prefix": "Meme100_Scene4_Master",
        "frames": 28,
    },
    {
        "id": "scene5",
        "title": "Scene 5 (鸡飞狗跳)",
        "image": str(PROJECT_ROOT / "content/meme_100days/keyframes/scene5_keyframe.jpg"),
        "workflow": str(SCRIPT_DIR / "workflows/meme_100days/scene5_workflow.json"),
        "raw_output": str(PROJECT_ROOT / "content/meme_100days/renders/raw_h3_scene5.mp4"),
        "public_output": str(PROJECT_ROOT / "engine/public/content/meme_100days/scene5_video.mp4"),
        "prefix": "Meme100_Scene5_Master",
        "frames": 28,
    },
    {
        "id": "scene6",
        "title": "Scene 6 (走投无路)",
        "image": str(PROJECT_ROOT / "content/meme_100days/keyframes/scene6_keyframe.jpg"),
        "workflow": str(SCRIPT_DIR / "workflows/meme_100days/scene6_workflow.json"),
        "raw_output": str(PROJECT_ROOT / "content/meme_100days/renders/raw_h3_scene6.mp4"),
        "public_output": str(PROJECT_ROOT / "engine/public/content/meme_100days/scene6_video.mp4"),
        "prefix": "Meme100_Scene6_Master",
        "frames": 28,
    }
]

def run_render():
    start_time = time.time()
    config = load_config()
    gcp = GCPManager(config)
    ledger = CostLedger(config)
    
    log_info("🎬 Starting Batch Cloud GPU Render for Meme 100 Days: Part 2 (Scenes 4, 5, 6)")
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.25)
    
    try:
        if not gcp.start_instance():
            log_error("Failed to start Spot VM. Please check GCP credentials and quotas.")
            sys.exit(1)
            
        gcp.open_ssh_tunnel(local_port=8188, remote_port=8188)
        client = ComfyUIClient(base_url="http://127.0.0.1:8188")
        if not client.wait_for_health(max_retries=60, interval=2.0):
            raise RuntimeError("ComfyUI server failed to respond.")
            
        for scene in SCENES_TO_RENDER:
            log_info(f"\n==========================================")
            log_info(f"▶ Processing {scene['title']}...")
            log_info(f"==========================================")
            
            up_img = client.upload_file(scene["image"])
            
            prompt_graph = build_omni_modal_prompt(
                template_path=scene["workflow"],
                image_filename=up_img,
                video_filename=None,
                audio_filename=None,
                fps=24,
                crf=18,
                width=720,
                height=1280,
                frame_count=scene["frames"],
                output_prefix=scene["prefix"],
            )
            
            log_info(f"Executing H3 workflow for {scene['id']} ({scene['frames']} frames / ~1.16s @ 24 FPS)...")
            raw_mp4 = asyncio.run(client.execute_and_stream(prompt_graph, scene["raw_output"]))
            log_success(f"✔ Completed {scene['id']} -> {raw_mp4}")
            
            Path(scene["public_output"]).parent.mkdir(parents=True, exist_ok=True)
            subprocess.run(["cp", raw_mp4, scene["public_output"]], check=True)
            log_success(f"✔ Copied to engine public -> {scene['public_output']}")
            
    except Exception as e:
        log_error(f"Batch render failed: {str(e)}")
        raise
    finally:
        gcp.stop_instance()
        total_seconds = time.time() - start_time
        total_cost = (total_seconds / 3600.0) * gcp.cost_per_hour
        ledger.record_render(
            cost_usd=total_cost,
            duration_seconds=total_seconds,
            output_file="meme_100days_scenes_4_5_6",
            spot_vm=gcp.instance_name,
        )
        log_success(f"Batch render session closed. Total Cost: ${total_cost:.4f}")

if __name__ == "__main__":
    run_render()
