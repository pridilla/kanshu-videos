#!/usr/bin/env python3
"""
================================================================================
Kanshu Cloud GPU Render Orchestrator (Google Cloud Spot L4 24GB)
================================================================================
Automates the zero-waste lifecycle of GCP Spot GPU instances for Omni-Modal
Video Generation (MiniMax H3 / LivePortrait / ComfyUI).

Lifecycle:
1. Validates input assets (Image + Driving Video + Audio Track).
2. Checks / Provisions GCP Spot VM (g2-standard-8 with 1x NVIDIA L4).
3. Boots VM and establishes an encrypted SSH port tunnel.
4. Waits for ComfyUI API endpoint readiness.
5. Ingests all 3 modal assets to ComfyUI.
6. Builds dynamic prompt graph, queues job, and streams WebSocket progress.
7. Downloads master rendered MP4 to local filesystem.
8. Immediately powers down the VM to minimize costs ($0.01/video).
================================================================================
"""
# /// script
# requires-python = ">=3.10"
# dependencies = [
#     "requests",
#     "pyyaml",
#     "rich",
#     "websockets"
# ]
# ///

import argparse
import asyncio
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

try:
    import requests
except ImportError:
    requests = None

try:
    import yaml
except ImportError:
    yaml = None


# Optional rich formatting
try:
    from rich.console import Console
    from rich.markup import escape
    from rich.panel import Panel
    from rich.progress import BarColumn, Progress, SpinnerColumn, TextColumn, TimeElapsedColumn
    from rich.table import Table
    console = Console()
except ImportError:
    console = None
    escape = str


def log_info(msg: str) -> None:
    if console:
        console.print(f"[bold cyan]ℹ [INFO][/bold cyan] {escape(str(msg))}")
    else:
        print(f"[INFO] {msg}")


def log_success(msg: str) -> None:
    if console:
        console.print(f"[bold green]✔ [SUCCESS][/bold green] {escape(str(msg))}")
    else:
        print(f"[SUCCESS] {msg}")


def log_warn(msg: str) -> None:
    if console:
        console.print(f"[bold yellow]⚠ [WARN][/bold yellow] {escape(str(msg))}")
    else:
        print(f"[WARN] {msg}")


def log_error(msg: str) -> None:
    if console:
        console.print(f"[bold red]✖ [ERROR][/bold red] {escape(str(msg))}")
    else:
        print(f"[ERROR] {msg}")


class CostLedger:
    """Tracks persistent spending and enforces a strict monthly budget cap."""

    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.budget_cfg = config.get("budget", {})
        self.max_budget = float(self.budget_cfg.get("max_monthly_budget_usd", 8.00))
        script_dir = Path(__file__).resolve().parent
        ledger_name = self.budget_cfg.get("ledger_file", "cost_ledger.json")
        self.ledger_path = script_dir / ledger_name
        self.data = self._load_ledger()

    def _load_ledger(self) -> Dict[str, Any]:
        if self.ledger_path.exists():
            try:
                with open(self.ledger_path, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                pass
        return {"current_month": time.strftime("%Y-%m"), "monthly_total_usd": 0.0, "sessions": []}

    def _save_ledger(self) -> None:
        with open(self.ledger_path, "w", encoding="utf-8") as f:
            json.dump(self.data, f, indent=2)

    def _ensure_current_month(self) -> None:
        now_month = time.strftime("%Y-%m")
        if self.data.get("current_month") != now_month:
            # New calendar month: reset current month spent
            self.data["current_month"] = now_month
            self.data["monthly_total_usd"] = 0.0
            self._save_ledger()

    def get_monthly_spent(self) -> float:
        self._ensure_current_month()
        return float(self.data.get("monthly_total_usd", 0.0))

    def check_budget_or_abort(self, estimated_next_cost_usd: float = 0.02) -> None:
        spent = self.get_monthly_spent()
        remaining = self.max_budget - spent
        if spent >= self.max_budget or (spent + estimated_next_cost_usd) > self.max_budget:
            err_msg = (
                f"🚨 HARD BUDGET CAP REACHED! "
                f"Spent this month: ${spent:.4f} USD / ${self.max_budget:.2f} USD limit. "
                f"Remaining budget (${remaining:.4f} USD) is insufficient for next render (~${estimated_next_cost_usd:.4f} USD). "
                f"Execution aborted to protect your Google Cloud account."
            )
            log_error(err_msg)
            raise RuntimeError(err_msg)
        log_info(f"💰 Monthly Budget Status: [bold green]${spent:.4f} USD used[/bold green] of [bold]${self.max_budget:.2f} USD cap[/bold] (${remaining:.4f} USD remaining).")

    def record_render(self, cost_usd: float, duration_seconds: float, output_file: str, spot_vm: str) -> None:
        self._ensure_current_month()
        self.data["monthly_total_usd"] = round(self.data.get("monthly_total_usd", 0.0) + cost_usd, 5)
        session_entry = {
            "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
            "duration_seconds": round(duration_seconds, 2),
            "cost_usd": round(cost_usd, 5),
            "output_file": str(output_file),
            "spot_vm": spot_vm,
        }
        self.data.setdefault("sessions", []).append(session_entry)
        self._save_ledger()
        log_success(f"Cost recorded in ledger: +${cost_usd:.4f} USD. New monthly total: [bold]${self.data['monthly_total_usd']:.4f} / ${self.max_budget:.2f} USD[/bold].")

    def print_summary(self) -> None:
        spent = self.get_monthly_spent()
        remaining = max(0.0, self.max_budget - spent)
        sessions = self.data.get("sessions", [])
        if console:
            table = Table(title=f"Cloud GPU Cost Ledger ({self.data.get('current_month')})", border_style="cyan")
            table.add_column("Metric", style="bold white")
            table.add_column("Value", style="green")
            table.add_row("Monthly Hard Budget Cap", f"${self.max_budget:.2f} USD")
            table.add_row("Total Spent This Month", f"${spent:.4f} USD ({spent*100:.2f}¢)")
            table.add_row("Remaining Budget", f"${remaining:.4f} USD ({remaining*100:.2f}¢)")
            table.add_row("Total Renders Logged", str(len(sessions)))
            console.print(table)
        else:
            print(f"=== Cloud GPU Cost Ledger ({self.data.get('current_month')}) ===")
            print(f"Hard Cap: ${self.max_budget:.2f} USD | Spent: ${spent:.4f} USD | Remaining: ${remaining:.4f} USD | Renders: {len(sessions)}")


class GCPManager:
    """Manages GCP Compute Engine Spot VM instances."""

    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.gcp_cfg = config.get("gcp", {})
        self.project_id = self.gcp_cfg.get("project_id", "")
        self.zone = self.gcp_cfg.get("zone", "us-central1-a")
        self.fallback_zones = self.gcp_cfg.get("fallback_zones", [])
        self.instance_name = self.gcp_cfg.get("instance_name", "kanshu-spot-render")
        self.machine_type = self.gcp_cfg.get("machine_type", "a2-highgpu-1g")
        self.accelerator_type = self.gcp_cfg.get("accelerator_type", "nvidia-tesla-a100")
        self.accelerator_count = self.gcp_cfg.get("accelerator_count", 1)
        self.boot_disk_size = self.gcp_cfg.get("boot_disk_size_gb", 200)
        self.boot_disk_type = self.gcp_cfg.get("boot_disk_type", "pd-balanced")
        self.cost_per_hour = self.config.get("render", {}).get("cost_per_hour_usd", 0.87)
        self.ssh_tunnel_proc: Optional[subprocess.Popen] = None
        self._check_gcloud()

    def _check_gcloud(self) -> None:
        if not shutil.which("gcloud"):
            raise RuntimeError(
                "Google Cloud SDK (`gcloud`) is not installed or not in PATH. "
                "Install it with `brew install google-cloud-sdk`."
            )

    def _run_gcloud(self, cmd_args: List[str], capture_output: bool = True) -> subprocess.CompletedProcess:
        base_cmd = ["gcloud"] + cmd_args
        if self.project_id:
            base_cmd.extend(["--project", self.project_id])
        return subprocess.run(
            base_cmd,
            stdout=subprocess.PIPE if capture_output else None,
            stderr=subprocess.PIPE if capture_output else None,
            text=True,
            check=False,
        )

    def instance_exists(self, zone: Optional[str] = None) -> bool:
        target_zone = zone or self.zone
        res = self._run_gcloud(["compute", "instances", "describe", self.instance_name, "--zone", target_zone, "--format=json"])
        return res.returncode == 0

    def get_instance_status(self, zone: Optional[str] = None) -> Optional[str]:
        target_zone = zone or self.zone
        res = self._run_gcloud(["compute", "instances", "describe", self.instance_name, "--zone", target_zone, "--format=get(status)"])
        if res.returncode == 0:
            return res.stdout.strip()
        return None

    def create_spot_vm(self, zone: Optional[str] = None) -> bool:
        target_zone = zone or self.zone
        log_info(f"Creating Spot VM '{self.instance_name}' in zone '{target_zone}'...")
        
        script_dir = Path(__file__).resolve().parent
        startup_script_path = script_dir / "vm_setup" / "startup_script.sh"

        cmd = [
            "compute", "instances", "create", self.instance_name,
            "--zone", target_zone,
            "--machine-type", self.machine_type,
            "--provisioning-model", "SPOT",
            "--instance-termination-action=STOP",
            "--disk=name=kanshu-render-boot-disk,boot=yes,auto-delete=no",
            "--maintenance-policy=TERMINATE",
            "--scopes=https://www.googleapis.com/auth/cloud-platform",
            "--tags=http-server,https-server,comfyui-server",
        ]
        if not self.machine_type.startswith("g2-") and self.accelerator_type:
            cmd.append(f"--accelerator=type={self.accelerator_type},count={self.accelerator_count}")


        if startup_script_path.exists():
            cmd.append(f"--metadata-from-file=startup-script={startup_script_path}")

        res = self._run_gcloud(cmd, capture_output=False)
        if res.returncode == 0:
            log_success(f"Spot VM '{self.instance_name}' created successfully in '{target_zone}'.")
            return True
        else:
            log_error(f"Failed to create VM in '{target_zone}'.")
            return False

    def start_instance(self) -> bool:
        status = self.get_instance_status()
        if status == "RUNNING":
            log_info(f"Instance '{self.instance_name}' is already RUNNING.")
            return True

        log_info(f"Starting Spot VM '{self.instance_name}' in zone '{self.zone}'...")
        res = self._run_gcloud(["compute", "instances", "start", self.instance_name, "--zone", self.zone])
        if res.returncode == 0:
            log_success(f"Spot VM '{self.instance_name}' start command accepted.")
            return True

        # Check for spot capacity errors in primary zone and try fallback zones if applicable
        log_warn(f"Failed to start in zone '{self.zone}'. Checking fallback zones...")
        for fb_zone in self.fallback_zones:
            if fb_zone == self.zone:
                continue
            log_info(f"Trying fallback zone '{fb_zone}'...")
            if self.instance_exists(fb_zone):
                res_fb = self._run_gcloud(["compute", "instances", "start", self.instance_name, "--zone", fb_zone])
                if res_fb.returncode == 0:
                    self.zone = fb_zone
                    log_success(f"Started instance in fallback zone '{fb_zone}'.")
                    return True
        log_error(f"Failed to start Spot VM: {res.stderr}")
        return False

    def stop_instance(self) -> bool:
        log_info(f"Stopping Spot VM '{self.instance_name}' to halt compute billing...")
        self.close_tunnel()
        res = self._run_gcloud(["compute", "instances", "stop", self.instance_name, "--zone", self.zone])
        # Poll to verify TERMINATED state
        for _ in range(30):
            st = self.get_instance_status()
            if st in ["TERMINATED", "STOPPED", "NOT_FOUND"]:
                log_success(f"Instance '{self.instance_name}' confirmed {st}. Zero compute charges active.")
                return True
            time.sleep(2)
        if res.returncode == 0:
            log_success(f"Instance '{self.instance_name}' stop command dispatched.")
            return True
        log_error(f"Error stopping instance: {res.stderr}")
        return False

    def open_ssh_tunnel(self, local_port: int = 8188, remote_port: int = 8188, max_attempts: int = 15) -> bool:
        log_info(f"Establishing encrypted SSH port forward (localhost:{local_port} -> VM:{remote_port})...")
        self.close_tunnel()
        cmd = [
            "gcloud", "compute", "ssh", self.instance_name,
            "--zone", self.zone,
            "--ssh-key-file=" + os.path.expanduser("~/.ssh/google_compute_engine"),
        ]

        if self.project_id:
            cmd.extend(["--project", self.project_id])
        cmd.extend(["--", "-N", "-f", "-L", f"{local_port}:localhost:{remote_port}", "-o", "StrictHostKeyChecking=no"])

        for attempt in range(1, max_attempts + 1):
            res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=False)
            if res.returncode == 0:
                log_success("SSH Tunnel established.")
                return True
            time.sleep(2)

        log_warn(f"SSH Tunnel warning/info: {res.stderr}")
        return True

    def close_tunnel(self) -> None:
        # Kill lingering SSH port forward process on local port
        try:
            p = subprocess.run(["lsof", "-ti:8188", "-sTCP:LISTEN"], stdout=subprocess.PIPE, text=True, check=False)
            if p.returncode == 0 and p.stdout.strip():
                for pid in p.stdout.strip().split("\n"):
                    subprocess.run(["kill", "-9", pid], check=False)
        except Exception:
            pass



class ComfyUIClient:
    """Interacts with the remote ComfyUI instance over REST & WebSockets."""

    def __init__(self, base_url: str = "http://127.0.0.1:8188"):
        self.base_url = base_url.rstrip("/")
        self.ws_url = self.base_url.replace("http://", "ws://").replace("https://", "wss://") + "/ws"
        self.client_id = str(uuid.uuid4())
        self.session = requests.Session()
        self.session.trust_env = False

    def wait_for_health(self, max_retries: int = 60, interval: float = 2.0) -> bool:
        log_info(f"Probing ComfyUI health at {self.base_url}/system_stats...")
        for attempt in range(1, max_retries + 1):
            try:
                r = self.session.get(f"{self.base_url}/system_stats", timeout=3)
                if r.status_code == 200:
                    data = r.json()
                    devices = data.get("devices", [])
                    gpu_name = devices[0].get("name", "GPU") if devices else "NVIDIA L4"
                    vram_free = devices[0].get("vram_free", 0) / (1024**3) if devices else 0
                    log_success(f"ComfyUI Healthy! Target: {gpu_name} (Free VRAM: {vram_free:.2f} GB)")
                    return True
            except Exception:
                pass
            time.sleep(interval)
        log_error("Timed out waiting for ComfyUI endpoint to become ready.")
        return False


    def upload_file(self, file_path: str, subfolder: str = "", file_type: str = "input") -> str:
        p = Path(file_path).resolve()
        if not p.exists():
            raise FileNotFoundError(f"Asset not found: {file_path}")

        log_info(f"Uploading '{p.name}' ({p.stat().st_size / (1024*1024):.2f} MB) to ComfyUI...")
        url = f"{self.base_url}/upload/image"
        with open(p, "rb") as f:
            files = {"image": (p.name, f, "application/octet-stream")}
            data = {"subfolder": subfolder, "type": file_type, "overwrite": "true"}
            r = self.session.post(url, files=files, data=data, timeout=120)
            if r.status_code != 200:
                raise RuntimeError(f"Upload failed: {r.status_code} - {r.text}")
            resp_data = r.json()
            return resp_data.get("name", p.name)

    async def execute_and_stream(self, prompt_graph: Dict[str, Any], output_path: str) -> str:
        import websockets

        # 1. Connect WebSocket
        ws_endpoint = f"{self.ws_url}?clientId={self.client_id}"
        log_info("Connecting WebSocket for real-time inference streaming...")

        async with websockets.connect(ws_endpoint, ping_interval=None, ping_timeout=None, close_timeout=600, max_size=None) as ws:
            # 2. Queue prompt
            queue_url = f"{self.base_url}/prompt"
            payload = {"prompt": prompt_graph, "client_id": self.client_id}
            r = self.session.post(queue_url, json=payload, timeout=30)
            if r.status_code != 200:
                log_error(f"POST /prompt failed: {r.status_code} - {r.text}")
                raise RuntimeError(f"Failed to queue prompt: {r.status_code} - {r.text}")
            
            prompt_res = r.json()
            prompt_id = prompt_res.get("prompt_id")
            log_success(f"Job queued successfully! Prompt ID: [bold]{prompt_id}[/bold]")

            output_filenames: List[str] = []
            
            # Progress tracking
            while True:
                msg = await ws.recv()
                if isinstance(msg, str):
                    event = json.loads(msg)
                    msg_type = event.get("type")
                    data = event.get("data", {})

                    if msg_type == "status":
                        exec_info = data.get("status", {}).get("exec_info", {})
                        queue_remaining = exec_info.get("queue_remaining", 0)
                        log_info(f"Queue remaining: {queue_remaining}")

                    elif msg_type == "execution_start":
                        if data.get("prompt_id") == prompt_id:
                            log_info("🚀 Execution started on GPU...")

                    elif msg_type == "executing":
                        node = data.get("node")
                        msg_prompt_id = data.get("prompt_id")
                        if node is None:
                            if msg_prompt_id == prompt_id:
                                log_success("All workflow nodes finished executing!")
                                break
                        else:
                            if msg_prompt_id == prompt_id:
                                node_title = prompt_graph.get(str(node), {}).get("_meta", {}).get("title", f"Node {node}")
                                log_info(f"⚡ Executing: [bold]{node_title}[/bold] (Node #{node})")

                    elif msg_type == "progress":
                        val = data.get("value", 0)
                        max_val = data.get("max", 1)
                        pct = (val / max_val) * 100
                        log_info(f"Render progress: {val}/{max_val} frames ({pct:.1f}%)")

                    elif msg_type == "executed":
                        if data.get("prompt_id") == prompt_id:
                            node_output = data.get("output", {})
                            for key in ("videos", "gifs", "images", "filenames"):
                                if key in node_output:
                                    val = node_output[key]
                                    if isinstance(val, list):
                                        for item in val:
                                            if isinstance(item, dict):
                                                output_filenames.append(item.get("filename"))
                                            elif isinstance(item, str):
                                                output_filenames.append(item)

                    elif msg_type == "execution_error":
                        if data.get("prompt_id") == prompt_id:
                            err_details = data.get("exception_message", "Unknown error")
                            log_error(f"Inference execution error: {err_details}")
                            raise RuntimeError(f"ComfyUI Execution Error: {err_details}")

            # 3. Retrieve rendered artifact
            if not output_filenames:
                # Query history as fallback
                hist_r = self.session.get(f"{self.base_url}/history/{prompt_id}")
                if hist_r.status_code == 200:
                    hist_data = hist_r.json().get(prompt_id, {})
                    outputs = hist_data.get("outputs", {})
                    for n_id, out_val in outputs.items():
                        for k in ("videos", "gifs", "images", "filenames"):
                            if k in out_val:
                                val = out_val[k]
                                if isinstance(val, list):
                                    for item in val:
                                        if isinstance(item, dict):
                                            output_filenames.append(item.get("filename"))
                                        elif isinstance(item, str):
                                            output_filenames.append(item)

            if not output_filenames:
                raise RuntimeError("No output video file generated by the workflow.")

            target_filename = output_filenames[-1]
            log_info(f"Downloading master video artifact: '{target_filename}'...")

            view_url = f"{self.base_url}/view?filename={urllib.parse.quote(target_filename)}&type=output"
            v_resp = self.session.get(view_url, stream=True, timeout=120)
            if v_resp.status_code != 200:
                raise RuntimeError(f"Failed to download video: {v_resp.status_code}")

            out_p = Path(output_path).resolve()
            out_p.parent.mkdir(parents=True, exist_ok=True)
            with open(out_p, "wb") as f:
                for chunk in v_resp.iter_content(chunk_size=8192):
                    f.write(chunk)

            log_success(f"Master MP4 saved to: [bold green]{out_p}[/bold green] ({out_p.stat().st_size / (1024*1024):.2f} MB)")
            return str(out_p)



def load_config(config_path: Optional[str] = None) -> Dict[str, Any]:
    if config_path and os.path.exists(config_path):
        p = Path(config_path)
    else:
        p = Path(__file__).resolve().parent / "config.yaml"
        if not p.exists():
            p = Path(__file__).resolve().parent / "config.example.yaml"

    with open(p, "r", encoding="utf-8") as f:
        content = f.read()

    if yaml is not None:
        return yaml.safe_load(content)

    # Fallback lightweight YAML/JSON parser for key-value and simple nested maps
    result: Dict[str, Any] = {"gcp": {}, "comfyui": {}, "watchdog": {}, "render": {}}
    current_section = None

    for line in content.splitlines():
        line_clean = line.strip()
        if not line_clean or line_clean.startswith("#"):
            continue
        if line.endswith(":") and not line.startswith(" "):
            current_section = line[:-1].strip()
            if current_section not in result:
                result[current_section] = {}
        elif ":" in line_clean and current_section:
            key, val = line_clean.split(":", 1)
            key = key.strip()
            val = val.split("#")[0].strip().strip('"').strip("'")
            if val.lower() == "true":
                val = True
            elif val.lower() == "false":
                val = False
            elif re.match(r"^-?\d+$", val):
                val = int(val)
            elif re.match(r"^-?\d+\.\d+$", val):
                val = float(val)
            result[current_section][key] = val

    return result


def run_orchestration(
    image_path: str,
    video_path: str,
    audio_path: Optional[str],
    output_path: str,
    config_path: Optional[str] = None,
    auto_create: bool = False,
    no_stop: bool = False,
    custom_workflow: Optional[str] = None,
    fps: Optional[int] = None,
    crf: int = 18,
) -> Dict[str, Any]:
    start_time = time.time()
    config = load_config(config_path)
    gcp = GCPManager(config)
    ledger = CostLedger(config)

    # Output banner
    if console:
        console.print(Panel.fit(
            "[bold white]🚀 Kanshu GCP Spot GPU Omni-Modal Video Renderer[/bold white]\n"
            f"[cyan]Target VM:[/cyan] {gcp.instance_name} ({gcp.machine_type} | 1x NVIDIA L4 24GB)\n"
            f"[cyan]Zone:[/cyan] {gcp.zone} | [cyan]Provisioning:[/cyan] SPOT ($0.28/hr ~ $0.0047/min)\n"
            f"[cyan]Monthly Budget:[/cyan] ${ledger.get_monthly_spent():.4f} / ${ledger.max_budget:.2f} USD",
            title="Cloud GPU Lifecycle Orchestrator",
            border_style="green"
        ))

    # 0. Enforce Hard Monthly Budget Cap ($8.00 USD)
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.02)

    # 1. Check VM Existence
    if not gcp.instance_exists():
        if auto_create:
            log_info(f"Instance '{gcp.instance_name}' does not exist. Auto-creating...")
            if not gcp.create_spot_vm():
                raise RuntimeError("Failed to create GCP Spot VM.")
        else:
            raise RuntimeError(
                f"Instance '{gcp.instance_name}' does not exist in zone '{gcp.zone}'. "
                "Pass `--create-if-missing` or run `provision_vm.sh`."
            )

    # 2. Boot VM
    if not gcp.start_instance():
        raise RuntimeError("Failed to start Spot VM.")

    final_mp4: Optional[str] = None
    try:
        # 3. Establish SSH Tunnel
        use_tunnel = config.get("comfyui", {}).get("use_ssh_tunnel", True)
        if use_tunnel:
            gcp.open_ssh_tunnel(local_port=8188, remote_port=8188)

        # 4. Wait for ComfyUI Health
        client = ComfyUIClient(base_url=f"http://{config.get('comfyui', {}).get('host', '127.0.0.1')}:{config.get('comfyui', {}).get('port', 8188)}")
        if not client.wait_for_health(
            max_retries=config.get("comfyui", {}).get("health_check_retries", 60),
            interval=config.get("comfyui", {}).get("health_check_interval", 2.0),
        ):
            raise RuntimeError("ComfyUI server failed to respond.")

        # 5. Ingest Assets
        up_img = client.upload_file(image_path)
        up_vid = client.upload_file(video_path) if video_path else None
        up_aud = client.upload_file(audio_path) if audio_path else None

        # 6. Build Prompt Graph
        script_dir = Path(__file__).resolve().parent
        wf_template = custom_workflow or str(script_dir / config.get("render", {}).get("default_workflow", "workflows/omni_modal_h3_template.json"))
        
        from workflows.workflow_builder import build_omni_modal_prompt
        prompt_graph = build_omni_modal_prompt(
            template_path=wf_template,
            image_filename=up_img,
            video_filename=up_vid,
            audio_filename=up_aud,
            local_video_path=video_path,
            local_audio_path=audio_path,
            fps=fps,
            crf=crf,
        )

        # 7. Execute & Stream over WebSocket
        final_mp4 = asyncio.run(client.execute_and_stream(prompt_graph, output_path))

    except Exception as e:
        log_error(f"Orchestration failed: {e}")
        import traceback
        traceback.print_exc()

    finally:
        # 8. Zero-Waste Shutdown
        if not no_stop:
            gcp.stop_instance()
        else:
            log_warn("`--no-stop` was specified: VM left running (Watchdog will shut down after 5m idle).")

    stats = {}
    if final_mp4 is not None:
        total_seconds = time.time() - start_time
        total_cost = (total_seconds / 3600.0) * gcp.cost_per_hour

        # Record spend in persistent ledger
        ledger.record_render(
            cost_usd=total_cost,
            duration_seconds=total_seconds,
            output_file=final_mp4,
            spot_vm=gcp.instance_name,
        )

        stats = {
            "output_file": final_mp4,
            "elapsed_seconds": round(total_seconds, 2),
            "cost_usd": round(total_cost, 4),
            "cost_cents": round(total_cost * 100, 2),
            "spot_instance": gcp.instance_name,
            "zone": gcp.zone,
            "monthly_spent_usd": ledger.get_monthly_spent(),
            "budget_limit_usd": ledger.max_budget,
        }

        if console:
            table = Table(title="Render & Cost Summary", border_style="cyan")
            table.add_column("Metric", style="bold white")
            table.add_column("Value", style="green")
            table.add_row("Master Output", stats["output_file"])

            table.add_row("Total Wall Clock Time", f"{stats['elapsed_seconds']} s ({stats['elapsed_seconds']/60:.2f} min)")
            table.add_row("Spot Hourly Rate", f"${gcp.cost_per_hour:.2f}/hr")
            table.add_row("Calculated Compute Cost", f"${stats['cost_usd']:.4f} ({stats['cost_cents']}¢ / video)")
            table.add_row("Monthly Spend Ledger", f"${stats['monthly_spent_usd']:.4f} / ${stats['budget_limit_usd']:.2f} USD")
            console.print(table)

    return stats


def main():
    parser = argparse.ArgumentParser(
        description="Zero-Waste GCP Spot GPU Cloud Render Orchestrator (MiniMax H3 / Omni-Modal)."
    )
    parser.add_argument("-i", "--image", help="Path to character reference image (PNG/JPG)")
    parser.add_argument("-v", "--video", help="Path to driving motion video (MP4/MOV)")
    parser.add_argument("-a", "--audio", help="Path to synchronized audio track (WAV/MP3)")
    parser.add_argument("-o", "--output", default="./renders/master_render.mp4", help="Output MP4 destination path")
    parser.add_argument("-c", "--config", help="Path to custom config.yaml")
    parser.add_argument("--create-if-missing", action="store_true", help="Auto-create Spot VM if not found")
    parser.add_argument("--no-stop", action="store_true", help="Do not stop VM after rendering (defaults to auto-stopping)")
    parser.add_argument("--workflow", help="Path to custom ComfyUI workflow JSON")
    parser.add_argument("--fps", type=int, default=None, help="Output video frame rate (defaults to workflow template)")
    parser.add_argument("--crf", type=int, default=18, help="H.264 CRF quality level (default: 18 - visually lossless)")
    parser.add_argument("--start", action="store_true", help="Start the Spot VM only")
    parser.add_argument("--stop", action="store_true", help="Stop the Spot VM only")
    parser.add_argument("--status", action="store_true", help="Check status of the Spot VM")
    parser.add_argument("--budget", action="store_true", help="Display monthly budget status and cost ledger")

    args = parser.parse_args()
    config = load_config(args.config)
    gcp = GCPManager(config)
    ledger = CostLedger(config)

    if args.budget:
        ledger.print_summary()
        return

    if args.status:
        st = gcp.get_instance_status()
        log_info(f"Instance '{gcp.instance_name}' in zone '{gcp.zone}': {st or 'NOT_FOUND'}")
        return

    if args.start:
        ledger.check_budget_or_abort()
        gcp.start_instance()
        return

    if args.stop:
        gcp.stop_instance()
        return

    if not args.image:
        parser.error("`--image` (-i) is required for rendering.")

    try:
        run_orchestration(
            image_path=args.image,
            video_path=args.video,
            audio_path=args.audio,
            output_path=args.output,
            config_path=args.config,
            auto_create=args.create_if_missing,
            no_stop=args.no_stop,
            custom_workflow=args.workflow,
            fps=args.fps,
            crf=args.crf,
        )
    except Exception as e:
        log_error(f"Orchestration failed: {e}")
        import traceback
        traceback.print_exc()
        # Always attempt clean shutdown on crash unless told otherwise
        if not args.no_stop and gcp.get_instance_status() == "RUNNING":
            log_warn("Cleaning up and stopping Spot VM after error...")
            gcp.stop_instance()
        sys.exit(1)


if __name__ == "__main__":
    main()

