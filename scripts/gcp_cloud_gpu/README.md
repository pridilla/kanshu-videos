# Kanshu GCP Spot GPU Cloud Render Suite (NVIDIA L4 24GB)

> **Zero-Waste, Sub-Cent ($0.01/video) Automated Cloud GPU Rendering for Omni-Modal AI Video Generation**

---

## 1. Executive Summary & Cost Economics

Traditional cloud GPU setups waste massive amounts of money on idle compute time. This suite provides an **end-to-end, zero-waste lifecycle manager** for Google Cloud Compute Engine Spot GPU instances.

### Cost Breakdown
| Component | Specification | On-Demand Rate | Spot Discount Rate | Cost per 60s Video Render |
| :--- | :--- | :--- | :--- | :--- |
| **Compute VM** | `g2-standard-8` (8 vCPU, 32GB RAM) | ~$0.67 / hr | **~$0.20 / hr** | ~$0.0033 |
| **GPU Accelerator** | 1x NVIDIA L4 (24GB VRAM, Ada Lovelace) | ~$0.35 / hr | **~$0.08 / hr** | ~$0.0013 |
| **Persistent Disk** | 150GB Balanced PD (Stopped state) | $0.10 / GB / mo | **~$0.0005 / hr** | < $0.0001 |
| **Total Effective** | **8 vCPU + 32GB + 24GB L4 GPU** | **~$1.02 / hr** | **~$0.28 / hr ($0.0047/min)** | **~$0.005 - $0.010** |

*A typical 60–90 second MiniMax H3 / LivePortrait omni-modal render takes ~60–120 seconds of active GPU time on an NVIDIA L4, costing **less than one penny ($0.01)**.*

---

## 2. Architecture & Lifecycle Flow

```mermaid
sequenceDiagram
    autonumber
    participant CLI as Local Client (start_and_render.sh)
    participant GCP as Google Cloud API
    participant VM as Spot VM (NVIDIA L4)
    participant Comfy as ComfyUI Server
    participant WD as VM Idle Watchdog Daemon

    CLI->>GCP: 1. Check VM status & Start Spot Instance
    GCP->>VM: Boot VM & Launch Systemd Services
    VM->>Comfy: Start ComfyUI (:8188)
    VM->>WD: Start Idle Watchdog Daemon
    CLI->>GCP: 2. Establish SSH Port Tunnel (localhost:8188)
    CLI->>Comfy: 3. Health check probe (/system_stats)
    Comfy-->>CLI: 200 OK (NVIDIA L4 24GB Ready)
    CLI->>Comfy: 4. Upload Image + Driving Video + Audio Track
    CLI->>Comfy: 5. Submit Omni-Modal Prompt & Open WebSocket
    Comfy-->>CLI: 6. Real-time Node Progress & Frame Progress
    Comfy-->>CLI: 7. Execution Complete
    CLI->>Comfy: 8. Download Master MP4 Video
    CLI->>GCP: 9. Issue 'gcloud compute instances stop'
    GCP->>VM: Instance Stopped (Compute Billing = $0.00)

    Note over VM,WD: Fail-Safe Guardrail: If client disconnects,<br/>Watchdog detects 5 min idle and triggers 'sudo poweroff'.
```

---

## 3. Directory Layout

```
scripts/gcp_cloud_gpu/
├── README.md                          # Comprehensive documentation & runbook
├── config.yaml                        # GCP & ComfyUI configuration
├── config.example.yaml                # Example configuration reference
├── requirements.txt                   # Python dependencies (requests, websockets, pyyaml, rich)
├── start_and_render.sh                # Single-command CLI wrapper
├── cloud_render_orchestrator.py       # Core async Python orchestrator
├── provision_vm.sh                    # Automated GCP Spot VM creator & setup script
├── vm_setup/
│   ├── startup_script.sh              # VM initialization script (CUDA 12, ComfyUI, nodes)
│   ├── install_models.sh              # Downloads LivePortrait / InsightFace / MiniMax models
│   ├── idle_watchdog.sh               # Self-terminating 5-minute idle daemon
│   ├── comfyui.service                # Systemd service for ComfyUI API
│   └── comfyui-idle-watchdog.service  # Systemd service for idle watchdog
└── workflows/
    ├── omni_modal_h3_template.json    # ComfyUI API workflow graph for Image + Video + Audio
    └── workflow_builder.py            # Dynamic prompt JSON generator
```

---

## 4. Quick Start Guide

### Prerequisites
1. **Google Cloud SDK**:
   ```bash
   brew install google-cloud-sdk
   gcloud auth login
   gcloud config set project <your-project-id>
   ```
2. **Python Dependencies**:
   ```bash
   pip install -r scripts/gcp_cloud_gpu/requirements.txt
   ```

### Step 1: Configure Settings
Edit `scripts/gcp_cloud_gpu/config.yaml`:
```yaml
gcp:
  project_id: "your-gcp-project-id"
  zone: "us-central1-a"
  instance_name: "kanshu-l4-spot-render"
  machine_type: "g2-standard-8"
  accelerator_type: "nvidia-l4"
  accelerator_count: 1
```

### Step 2: One-Time Spot VM Provisioning
Run the automated provisioner to create the Spot VM, install CUDA 12, PyTorch, ComfyUI, custom nodes, model checkpoints, and systemd services:
```bash
./scripts/gcp_cloud_gpu/provision_vm.sh
```
*Once provisioning finishes, the script automatically stops the VM so no idle compute fees occur.*

### Step 3: Run an Omni-Modal Video Render
Execute the one-command render script:
```bash
./scripts/gcp_cloud_gpu/start_and_render.sh \
  --image ./content/character.png \
  --video ./content/driving_motion.mp4 \
  --audio ./content/voiceover.wav \
  --output ./out/master_render.mp4
```

---

## 5. CLI Reference & Options

| Argument | Shorthand | Default | Description |
| :--- | :--- | :--- | :--- |
| `--image` | `-i` | *Required* | Path to character reference image (PNG/JPG) |
| `--video` | `-v` | *Required* | Path to driving motion video (MP4/MOV) |
| `--audio` | `-a` | *Optional* | Path to synchronized voiceover audio (WAV/MP3) |
| `--output` | `-o` | `./renders/master_render.mp4` | Output destination path for the rendered MP4 |
| `--fps` | | `30` | Target video frame rate |
| `--crf` | | `18` | H.264 video compression quality (18 = visually lossless) |
| `--create-if-missing` | | `False` | Auto-create GCP Spot VM if not found |
| `--no-stop` | | `False` | Keep VM running after render (defaults to auto-stopping) |
| `--status` | | | Check current Spot VM running state |
| `--start` | | | Manually start the VM without rendering |
| `--stop` | | | Manually stop the VM |

---

## 6. Zero-Waste Guardrails: VM Idle Watchdog Daemon

To guarantee that costs never spiral out of control if your network drops or terminal window closes, the VM is equipped with a background systemd watchdog daemon (`comfyui-idle-watchdog.service`):

1. **Queue Inspection**: Queries `http://127.0.0.1:8188/queue` every 30 seconds.
2. **GPU Activity**: Checks `nvidia-smi` GPU utilization.
3. **Automatic Shutdown**: If the GPU utilization is below 5% and no jobs are pending for 5 consecutive minutes (300s), the watchdog issues `sudo poweroff`.

---

## 7. Python SDK Integration

You can integrate cloud rendering directly into your Python pipelines:

```python
from scripts.gcp_cloud_gpu.cloud_render_orchestrator import run_orchestration

results = run_orchestration(
    image_path="./content/01_silent_period/character.png",
    video_path="./content/01_silent_period/driving_motion.mp4",
    audio_path="./content/01_silent_period/voiceover.wav",
    output_path="./out/final_reel.mp4",
    fps=30,
    crf=18,
)

print(f"Rendered in {results['elapsed_seconds']}s. Cost: ${results['cost_usd']} ({results['cost_cents']}¢)")
```
