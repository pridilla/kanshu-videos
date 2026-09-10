#!/usr/bin/env python3
"""
Batch Render Script for Chicu Dialogue Episode (5 Cuts)
Boots the GCP Spot L4 GPU VM once, runs inference for all 5 cuts sequentially,
downloads master MP4s, shuts down the VM, and applies 12 FPS anime cadence.
"""

import asyncio
import json
import os
import subprocess
import sys
import time
from pathlib import Path

# Add script dir to sys.path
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
    log_warn,
)
from workflows.workflow_builder import build_omni_modal_prompt


CUTS_CONFIG = [
    {
        "cut_id": 1,
        "name": "Cut 1 (Maya Urgent Question Hook)",
        "image": str(PROJECT_ROOT / "content/chicu_dialogue/keyframes/cut1_maya_keyframe.jpg"),
        "audio": str(PROJECT_ROOT / "content/chicu_dialogue/audio_32k/cut1_32k.wav"),
        "workflow": str(SCRIPT_DIR / "workflows/chicu/cut1_workflow.json"),
        "raw_output": str(PROJECT_ROOT / "content/chicu_dialogue/renders/raw_h3_cut1.mp4"),
        "cadence_output": str(PROJECT_ROOT / "engine/public/chicu/renders/cut1_video.mp4"),
    },
    {
        "cut_id": 2,
        "name": "Cut 2 (Jia Scoff Reaction)",
        "image": str(PROJECT_ROOT / "content/chicu_dialogue/keyframes/cut2_jia_keyframe.jpg"),
        "audio": str(PROJECT_ROOT / "content/chicu_dialogue/audio_32k/cut2_32k.wav"),
        "workflow": str(SCRIPT_DIR / "workflows/chicu/cut2_workflow.json"),
        "raw_output": str(PROJECT_ROOT / "content/chicu_dialogue/renders/raw_h3_cut2.mp4"),
        "cadence_output": str(PROJECT_ROOT / "engine/public/chicu/renders/cut2_video.mp4"),
    },
    {
        "cut_id": 3,
        "name": "Cut 3 (Jia Teahouse Lecture)",
        "image": str(PROJECT_ROOT / "content/chicu_dialogue/keyframes/cut3_twoshot_keyframe.jpg"),
        "audio": str(PROJECT_ROOT / "content/chicu_dialogue/audio_32k/cut3_32k.wav"),
        "workflow": str(SCRIPT_DIR / "workflows/chicu/cut3_workflow.json"),
        "raw_output": str(PROJECT_ROOT / "content/chicu_dialogue/renders/raw_h3_cut3.mp4"),
        "cadence_output": str(PROJECT_ROOT / "engine/public/chicu/renders/cut3_video.mp4"),
    },
    {
        "cut_id": 4,
        "name": "Cut 4 (Maya Spotting Gossip)",
        "image": str(PROJECT_ROOT / "content/chicu_dialogue/keyframes/cut4_maya_keyframe.jpg"),
        "audio": str(PROJECT_ROOT / "content/chicu_dialogue/audio_32k/cut4_32k.wav"),
        "workflow": str(SCRIPT_DIR / "workflows/chicu/cut4_workflow.json"),
        "raw_output": str(PROJECT_ROOT / "content/chicu_dialogue/renders/raw_h3_cut4.mp4"),
        "cadence_output": str(PROJECT_ROOT / "engine/public/chicu/renders/cut4_video.mp4"),
    },
    {
        "cut_id": 5,
        "name": "Cut 5 (Maya Battle Cry Climax)",
        "image": str(PROJECT_ROOT / "content/chicu_dialogue/keyframes/cut5_maya_keyframe.jpg"),
        "audio": str(PROJECT_ROOT / "content/chicu_dialogue/audio_32k/cut5_32k.wav"),
        "workflow": str(SCRIPT_DIR / "workflows/chicu/cut5_workflow.json"),
        "raw_output": str(PROJECT_ROOT / "content/chicu_dialogue/renders/raw_h3_cut5.mp4"),
        "cadence_output": str(PROJECT_ROOT / "engine/public/chicu/renders/cut5_video.mp4"),
    },
]


def apply_anime_cadence(raw_mp4: str, out_mp4: str) -> None:
    """Applies stepped 12 FPS anime cadence post-processing."""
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


def run_batch_render():
    start_time = time.time()
    config = load_config()
    gcp = GCPManager(config)
    ledger = CostLedger(config)

    log_info("================================================================================")
    log_info("🎬 Starting Batch Cloud GPU Render for '吃醋 (Chī Cù)' Episode (5 Cuts)")
    log_info(f"Spot VM: {gcp.instance_name} ({gcp.machine_type} | 1x NVIDIA L4 24GB)")
    log_info(f"Budget: ${ledger.get_monthly_spent():.4f} / ${ledger.max_budget:.2f} USD")
    log_info("================================================================================")

    # 0. Budget Check
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.10)

    # Ensure output dirs exist
    (PROJECT_ROOT / "content/chicu_dialogue/renders").mkdir(parents=True, exist_ok=True)
    (PROJECT_ROOT / "engine/public/chicu/renders").mkdir(parents=True, exist_ok=True)

    # 1. Start VM
    if not gcp.start_instance():
        raise RuntimeError("Failed to start Spot VM.")

    completed_cuts = []
    try:
        # 2. Establish SSH Tunnel
        gcp.open_ssh_tunnel(local_port=8188, remote_port=8188)

        # 3. Wait for ComfyUI Health
        client = ComfyUIClient(base_url=f"http://127.0.0.1:8188")
        if not client.wait_for_health(max_retries=60, interval=2.0):
            raise RuntimeError("ComfyUI server failed to respond.")

        # 4. Render each cut sequentially
        for cut in CUTS_CONFIG:
            cut_start = time.time()
            log_info("--------------------------------------------------------------------------------")
            log_info(f"🚀 Processing {cut['name']}...")
            log_info(f"   Image: {cut['image']}")
            log_info(f"   Audio: {cut['audio']}")
            log_info(f"   Workflow: {cut['workflow']}")
            log_info("--------------------------------------------------------------------------------")

            # Upload Image & Audio
            up_img = client.upload_file(cut["image"])
            up_aud = client.upload_file(cut["audio"])

            # Build prompt graph
            prompt_graph = build_omni_modal_prompt(
                template_path=cut["workflow"],
                image_filename=up_img,
                audio_filename=up_aud,
                local_audio_path=cut["audio"],
                fps=24,
                crf=18,
                output_prefix=f"Chicu_Cut{cut['cut_id']}_Master",
            )

            # Execute & stream
            raw_mp4 = asyncio.run(client.execute_and_stream(prompt_graph, cut["raw_output"]))
            cut_elapsed = time.time() - cut_start
            log_success(f"✔ Completed {cut['name']} in {cut_elapsed:.1f}s -> {raw_mp4}")

            # Apply 12 FPS Anime Cadence
            apply_anime_cadence(raw_mp4, cut["cadence_output"])
            
            # Also keep a copy in content/chicu_dialogue/renders/
            copy_dst = str(PROJECT_ROOT / f"content/chicu_dialogue/renders/cut{cut['cut_id']}_video.mp4")
            subprocess.run(["cp", cut["cadence_output"], copy_dst], check=True)

            completed_cuts.append(cut["name"])

    finally:
        # 5. Zero-Waste Shutdown
        log_info("All cuts processed (or interrupted). Halting Spot VM immediately...")
        gcp.stop_instance()

    total_seconds = time.time() - start_time
    total_cost = (total_seconds / 3600.0) * gcp.cost_per_hour

    # Record total session spend in persistent ledger
    ledger.record_render(
        cost_usd=total_cost,
        duration_seconds=total_seconds,
        output_file="chicu_episode_5_cuts_batch",
        spot_vm=gcp.instance_name,
    )

    log_success("================================================================================")
    log_success(f"🎉 Batch Render Completed for all {len(completed_cuts)}/5 cuts!")
    log_success(f"⏱ Total Time: {total_seconds:.1f}s ({total_seconds/60:.2f} min)")
    log_success(f"💰 Total Cost: ${total_cost:.4f} USD ({total_cost*100:.2f}¢)")
    log_success(f"📊 New Monthly Total: ${ledger.get_monthly_spent():.4f} / ${ledger.max_budget:.2f} USD")
    log_success("================================================================================")


if __name__ == "__main__":
    run_batch_render()
