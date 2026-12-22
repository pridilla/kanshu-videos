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
    log_warn,
)

IMAGE_REF = Path("/Users/peterridilla/.gemini/antigravity/brain/f1e6e12d-7c68-4356-ace5-6028056cf831/virtual_influencer_base_1790277987381.jpg")
STS_DIR = PROJECT_ROOT / "content/stolen_slang_influencer/sts_audio"
RENDERS_DIR = PROJECT_ROOT / "content/stolen_slang_influencer/renders"
RENDERS_DIR.mkdir(parents=True, exist_ok=True)
ARTIFACT_DIR = Path("/Users/peterridilla/.gemini/antigravity/brain/f1e6e12d-7c68-4356-ace5-6028056cf831")

CUTS = [
    {
        "id": 1,
        "name": "Cut 1: The Hook",
        "audio": STS_DIR / "cut1_hook_sts.wav",
        "raw_out": RENDERS_DIR / "raw_h3_cut1.mp4",
        "final_out": RENDERS_DIR / "h3_final_cut1.mp4",
        "artifact_out": ARTIFACT_DIR / "h3_final_cut1.mp4",
        "prompt": (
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
    },
    {
        "id": 2,
        "name": "Cut 2: The Evidence (1800s Sailors)",
        "audio": STS_DIR / "cut2_sailors_sts.wav",
        "raw_out": RENDERS_DIR / "raw_h3_cut2.mp4",
        "final_out": RENDERS_DIR / "h3_final_cut2.mp4",
        "artifact_out": ARTIFACT_DIR / "h3_final_cut2.mp4",
        "prompt": (
            "subject_definitions: <Subject 1> is the young woman content creator shown in <Picture 1>, "
            "featuring her dark brown wavy hair, curtain bangs, brown eyes, natural skin texture, oversized cream sweatshirt, and silver hoop earrings.\n\n"
            "summary: [reference generation] <Subject 1> delivers an animated, funny explanation directly to smartphone camera.\n\n"
            "retention_analysis:\n"
            "<Picture 1> (face, facial features, eyes, hair, skin texture, cream sweatshirt, apartment background, selfie angle): fully_preserved.\n"
            "<Audio 1> (voiceover speech, vocal phonemes, dialogue delivery): fully_copy.\n\n"
            "detailed_description: [Shot 1] Photorealistic live-action vertical 9:16 smartphone video. <Subject 1> looks at the camera, laughing slightly in disbelief at English grammar. She speaks expressively with lively micro-expressions, head gestures, and perfectly synchronized lip articulation matching <Audio 1>. Natural symmetrical eye blinking and steady camera eye contact throughout.\n\n"
            "overall_soundscape: Clean room tone ambience.\n\n"
            "non_diegetic_music: None."
        )
    },
    {
        "id": 3,
        "name": "Cut 3: The Punchline",
        "audio": STS_DIR / "cut3_punchline_sts.wav",
        "raw_out": RENDERS_DIR / "raw_h3_cut3.mp4",
        "final_out": RENDERS_DIR / "h3_final_cut3.mp4",
        "artifact_out": ARTIFACT_DIR / "h3_final_cut3.mp4",
        "prompt": (
            "subject_definitions: <Subject 1> is the young woman content creator shown in <Picture 1>, "
            "featuring her dark brown wavy hair, curtain bangs, brown eyes, natural skin texture, oversized cream sweatshirt, and silver hoop earrings.\n\n"
            "summary: [reference generation] <Subject 1> delivers a comedic punchline directly to smartphone camera.\n\n"
            "retention_analysis:\n"
            "<Picture 1> (face, facial features, eyes, hair, skin texture, cream sweatshirt, apartment background, selfie angle): fully_preserved.\n"
            "<Audio 1> (voiceover speech, vocal phonemes, dialogue delivery): fully_copy.\n\n"
            "detailed_description: [Shot 1] Photorealistic live-action vertical 9:16 smartphone video. <Subject 1> shrugs slightly with an amused smirk into the camera. Her mouth movements are strictly synchronized 1:1 with <Audio 1>, finishing with a charming head tilt and smile at the camera. Natural eye contact and biological blinks.\n\n"
            "overall_soundscape: Clean room tone ambience.\n\n"
            "non_diegetic_music: None."
        )
    }
]

def finalize_video(raw_mp4: str, audio_path: str, final_mp4: str, artifact_mp4: str) -> None:
    log_info(f"Muxing audio onto 24 FPS video -> {final_mp4}...")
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
    subprocess.run(["cp", str(final_mp4), str(artifact_mp4)], check=False)
    log_success(f"✔ Finalized video saved to: {final_mp4} and {artifact_mp4}")

def run_batch():
    start_time = time.time()
    config = load_config()
    gcp = GCPManager(config)
    ledger = CostLedger(config)
    
    log_info("🎬 Starting MiniMax H3 Batch Render for All 3 Scenes")
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.20)
    
    if not IMAGE_REF.exists():
        log_error(f"Reference image not found: {IMAGE_REF}")
        sys.exit(1)
        
    try:
        if not gcp.start_instance():
            log_error("Failed to start Spot VM. Please check GCP quotas/credentials.")
            sys.exit(1)
            
        gcp.open_ssh_tunnel(local_port=8188, remote_port=8188)
        client = ComfyUIClient(base_url="http://127.0.0.1:8188")
        if not client.wait_for_health(max_retries=60, interval=2.0):
            raise RuntimeError("ComfyUI server failed to respond.")
            
        log_info(f"Uploading base image: {IMAGE_REF.name}...")
        up_img = client.upload_file(str(IMAGE_REF))
        
        template_path = SCRIPT_DIR / "workflows/minimax_h3_pure_ref2va_24fps_template.json"
        with open(template_path, "r", encoding="utf-8") as f:
            base_template = json.load(f)
            
        for cut in CUTS:
            log_info(f"\n==========================================")
            log_info(f"🚀 Processing {cut['name']}...")
            log_info(f"==========================================")
            
            if not cut["audio"].exists():
                log_error(f"Audio not found for {cut['name']}: {cut['audio']}")
                continue
                
            # Probe duration
            cmd = ["ffprobe", "-v", "quiet", "-show_entries", "format=duration", "-of", "csv=p=0", str(cut["audio"])]
            dur = float(subprocess.run(cmd, capture_output=True, text=True, check=True).stdout.strip())
            frame_count = max(24, round(dur * 24))
            log_info(f"Audio duration: {dur:.2f}s -> Setting length to {frame_count} frames")
            
            up_aud = client.upload_file(str(cut["audio"]))
            
            # Deep copy template
            graph = json.loads(json.dumps(base_template))
            graph["5"]["inputs"]["device"] = "default"  # GPU Qwen3-VL
            graph["10"]["inputs"]["image"] = up_img
            graph["12"]["inputs"]["audio"] = up_aud
            graph["20"]["inputs"]["length"] = frame_count
            graph["20"]["inputs"]["prompt"] = cut["prompt"]
            
            log_info(f"Executing MiniMax H3 inference for {cut['name']} ({frame_count} frames)...")
            raw_mp4 = asyncio.run(client.execute_and_stream(graph, str(cut["raw_out"])))
            log_success(f"✔ Completed {cut['name']} -> {raw_mp4}")
            
            finalize_video(str(cut["raw_out"]), str(cut["audio"]), str(cut["final_out"]), str(cut["artifact_out"]))
            
        log_success("🎉 All 3 scenes rendered successfully!")
        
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
            output_file="slang_influencer_all_3_cuts",
            spot_vm=gcp.instance_name,
        )
        log_success(f"Render session closed. Total Cost: ${total_cost:.4f}")

if __name__ == "__main__":
    run_batch()
