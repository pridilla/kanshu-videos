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

# Use the EXACT same photorealistic base image
IMAGE_REF = Path("/Users/peterridilla/.gemini/antigravity/brain/f1e6e12d-7c68-4356-ace5-6028056cf831/virtual_influencer_base_1790277987381.jpg")
AUDIO_TRACK = PROJECT_ROOT / "content/stolen_slang_influencer/cut1_hook.wav"
RAW_OUT = PROJECT_ROOT / "content/stolen_slang_influencer/renders/raw_h3_photoreal_cut1.mp4"
FINAL_MUXED = PROJECT_ROOT / "content/stolen_slang_influencer/renders/h3_photoreal_cut1_final.mp4"
ARTIFACT_DIR = Path("/Users/peterridilla/.gemini/antigravity/brain/f1e6e12d-7c68-4356-ace5-6028056cf831")

def finalize_photoreal_video(raw_mp4: str, audio_path: str, final_mp4: str) -> None:
    log_info(f"Muxing audio track onto 24 FPS photorealistic video -> {final_mp4}...")
    subprocess.run([
        "ffmpeg", "-y",
        "-i", str(raw_mp4),
        "-i", str(audio_path),
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-movflags", "+faststart",
        "-shortest",
        str(final_mp4)
    ], check=True)
    log_success(f"Photorealistic H3 video ready: {final_mp4}")

def run_render():
    start_time = time.time()
    config = load_config()
    gcp = GCPManager(config)
    ledger = CostLedger(config)
    
    log_info("🎬 Starting MiniMax H3 Photorealistic Render (Exact Same Base Image)")
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.20)
    
    if not IMAGE_REF.exists():
        log_error(f"Reference image not found: {IMAGE_REF}")
        sys.exit(1)
        
    if not AUDIO_TRACK.exists():
        log_error(f"Audio track not found: {AUDIO_TRACK}")
        sys.exit(1)
        
    try:
        # Start or reuse running Spot VM
        if not gcp.start_instance():
            log_error("Failed to start Spot VM. Please check GCP credentials and quotas.")
            sys.exit(1)
            
        gcp.open_ssh_tunnel(local_port=8188, remote_port=8188)
        client = ComfyUIClient(base_url="http://127.0.0.1:8188")
        if not client.wait_for_health(max_retries=60, interval=2.0):
            raise RuntimeError("ComfyUI server failed to respond.")
            
        log_info(f"Uploading photorealistic reference image: {IMAGE_REF.name}...")
        up_img = client.upload_file(str(IMAGE_REF))
        log_info(f"Uploading driving audio track: {AUDIO_TRACK.name}...")
        up_aud = client.upload_file(str(AUDIO_TRACK))
        
        template_path = SCRIPT_DIR / "workflows/minimax_h3_pure_ref2va_24fps_template.json"
        with open(template_path, "r", encoding="utf-8") as f:
            prompt_graph = json.load(f)
            
        # Optimize Qwen3-VL for GPU on A100 (device: default)
        prompt_graph["5"]["inputs"]["device"] = "default"
        
        # Inject uploaded assets
        prompt_graph["10"]["inputs"]["image"] = up_img
        prompt_graph["12"]["inputs"]["audio"] = up_aud
        
        # Dynamic frame length calculation (5.29s * 24fps = 127 frames)
        duration_cmd = ["ffprobe", "-v", "quiet", "-show_entries", "format=duration", "-of", "csv=p=0", str(AUDIO_TRACK)]
        dur_res = subprocess.run(duration_cmd, capture_output=True, text=True, check=True)
        dur = float(dur_res.stdout.strip())
        frame_count = max(24, round(dur * 24))
        log_info(f"Audio duration: {dur:.2f}s -> Setting H3 frame length to {frame_count} frames")
        
        prompt_graph["20"]["inputs"]["length"] = frame_count
        prompt_graph["20"]["inputs"]["prompt"] = (
            "subject_definitions: <Subject 1> is the young woman content creator shown in <Picture 1>, "
            "featuring her dark brown wavy hair, curtain bangs, brown eyes, natural skin texture, oversized cream sweatshirt, and silver hoop earrings.\n\n"
            "summary: [reference generation] <Subject 1> delivers a live-action spoken TikTok presentation directly to smartphone camera.\n\n"
            "retention_analysis:\n"
            "<Picture 1> (face, facial features, eyes, hair, skin texture, cream sweatshirt, apartment background, selfie angle): fully_preserved.\n"
            "<Audio 1> (voiceover speech, vocal phonemes, dialogue delivery): fully_copy.\n\n"
            "detailed_description: [Shot 1] Photorealistic live-action vertical 9:16 smartphone video. <Subject 1> looks directly into the camera lens with confident, natural eye contact. Looking directly at the viewer with an amused, incredulous expression. Her mouth opening, lip movements, and speech articulation are strictly and continuously synchronized 1:1 with the spoken voice from <Audio 1>, maintaining natural head movement, realistic micro-expressions, and rapid biological eye blinks throughout.\n\n"
            "overall_soundscape: Clean room tone ambience.\n\n"
            "non_diegetic_music: None."
        )
        
        RAW_OUT.parent.mkdir(parents=True, exist_ok=True)
        log_info("Submitting workflow to MiniMax H3 engine...")
        raw_mp4 = asyncio.run(client.execute_and_stream(prompt_graph, str(RAW_OUT)))
        log_success(f"✔ Completed H3 render -> {raw_mp4}")
        
        # Finalize full 24fps photorealistic video (no 12fps stepping)
        finalize_photoreal_video(str(RAW_OUT), str(AUDIO_TRACK), str(FINAL_MUXED))
        
        # Copy to artifacts directory for review
        art_final = ARTIFACT_DIR / "h3_photoreal_cut1_final.mp4"
        subprocess.run(["cp", str(FINAL_MUXED), str(art_final)], check=False)
        log_success(f"✔ Copied final photorealistic H3 video to artifacts: {art_final}")
        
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
            output_file="slang_influencer_h3_photoreal_cut1",
            spot_vm=gcp.instance_name,
        )
        log_success(f"Render session closed. Total Cost: ${total_cost:.4f}")

if __name__ == "__main__":
    run_render()
