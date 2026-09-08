---
name: gcp-spot-gpu-render
description: Automated Zero-Waste Cloud GPU Lifecycle Manager for Google Cloud Compute Engine Spot GPU instances (NVIDIA L4 24GB). Boots Spot VM on demand, dispatches MiniMax H3 / ComfyUI Omni-Modal video renders (Image + Driving Video + Audio), streams real-time execution progress, downloads master MP4s, and immediately powers down the VM to achieve sub-cent ($0.01) per-video costs.
---

# GCP Spot GPU Video Render Skill

This skill provides full-lifecycle automated cloud video rendering using Google Cloud Compute Engine Spot L4 GPU instances (`g2-standard-8` with 1x NVIDIA L4 24GB VRAM).

## When to Use This Skill
- Rendering omni-modal AI videos requiring synchronized **Reference Image + Driving Video + Audio Voiceover** (e.g. MiniMax H3, LivePortrait, AnimateDiff, Face Restoration).
- Offloading heavy GPU diffusion / transformer video workloads from local Apple Silicon / laptops to high-throughput cloud GPUs.
- Guaranteeing zero-waste, sub-cent cost per video ($0.005 - $0.010 per 60-second video) via automated on-demand boot and instant shutdown.

## Key Capabilities & Architecture

1. **Spot GPU Provisioning & Auto-Boot**:
   - Spawns / Boots GCP Spot VM (`g2-standard-8` + NVIDIA L4 24GB) at ~70% discount ($0.28/hr vs $0.95/hr).
   - Zero compute costs while stopped.
2. **Encrypted Secure Tunneling**:
   - Establishes encrypted SSH port forwarding over `gcloud compute ssh` (no public IP exposure needed).
3. **Omni-Modal Asset Ingestion**:
   - Multipart API upload of reference image, driving video, and voiceover audio to ComfyUI.
4. **Real-Time WebSocket Progress Streaming**:
   - Subscribes to ComfyUI execution events, streaming step progress, active nodes, and ETA.
5. **Persistent Cost Tracking & Hard $8.00 USD Budget Cap**:
   - Maintains a local `cost_ledger.json` recording every render session, duration, and exact USD spend.
   - **Hard Cap Guardrail**: Automatically evaluates monthly spend before booting any VM. If cumulative monthly cost reaches **$8.00 USD**, the orchestrator immediately **ABORTS** execution and keeps the VM offline to prevent overspending.
6. **Zero-Waste Auto-Shutdown & Dual Safety Guardrails**:
   - Immediate shutdown upon master video retrieval.
   - **Internal VM Watchdog Daemon**: A systemd service running on the VM continuously monitors ComfyUI queue and GPU utilization. If idle for 5 minutes (e.g., if client disconnects or crashes), the VM executes `sudo poweroff` automatically.


## Quick CLI Usage

### 1. Render Omni-Modal Video (Image + Video + Audio)
```bash
./scripts/gcp_cloud_gpu/start_and_render.sh \
  --image ./content/01_silent_period/character.png \
  --video ./content/01_silent_period/driving_motion.mp4 \
  --audio ./content/01_silent_period/voiceover.wav \
  --output ./out/master_reel.mp4
```

### 2. Check VM Status & Costs
```bash
python3 scripts/gcp_cloud_gpu/cloud_render_orchestrator.py --status
```

### 3. Provisioning a New Spot VM
```bash
./scripts/gcp_cloud_gpu/provision_vm.sh
```

## Critical MiniMax H3 & Omni-Modal Pipeline Rules

1. **Dynamic Frame Length Calculation (`length` & `frame_load_cap`)**:
   - Never hardcode `length: 243` or `frame_load_cap`.
   - Calculate target frames dynamically from the driving video / audio duration: `frame_count = round(duration_seconds * fps)`.
   - Hardcoding longer frame lengths forces the diffusion model to stretch/pad the output video beyond the audio duration, causing severe desync in lip-sync, gestures, and overall video length.

2. **ComfyUI `COMFY_AUTOGROW_V3` Dot Notation**:
   - ComfyUI API execution engine rejects nested dictionaries for dynamic inputs.
   - Use flat dotted keys: `"ref_images.ref_image_0": ["10", 0]`, `"ref_videos.ref_video_0": ["11", 0]`, `"ref_audios.ref_audio_0": ["12", 0]`.

3. **Qwen3-VL 32B GPU Acceleration (`device: default`)**:
   - On 40GB+ GPUs (like NVIDIA A100), ensure Node #5 `CLIPLoader` is set to `"device": "default"` (GPU).
   - Setting `"device": "cpu"` causes a severe 15-minute bottleneck for multimodal cross-attention across video frames. Running on GPU completes this step in ~20–30 seconds.

4. **MiniMax H3 Prompt Reference Syntax**:
   - Text prompt must include `<Picture 1>`, `<Video 1>`, and `<Audio 1>` tags to activate multimodal conditioning.
   - Do not use hardcoded dialogue lines or timestamps from previous test sessions in the prompt. Use generalized role definitions matching the references.

## Python SDK Integration

```python
from scripts.gcp_cloud_gpu.cloud_render_orchestrator import run_orchestration

stats = run_orchestration(
    image_path="path/to/char.png",
    video_path="path/to/motion.mp4",
    audio_path="path/to/audio.wav",
    output_path="./out/rendered_video.mp4",
    fps=24,
    crf=18,
)

print(f"Render complete in {stats['elapsed_seconds']}s. Total cost: ${stats['cost_usd']:.4f} ({stats['cost_cents']}¢)")
```
