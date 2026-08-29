#!/usr/bin/env bash
# ==============================================================================
# Kanshu Cloud GPU - Zero-Waste Idle Watchdog Daemon
# Automatically shuts down the Spot VM if no rendering activity is detected
# for IDLE_TIMEOUT_SECONDS (default 300s = 5 minutes).
# Prevents runaway billing if client loses connection or script crashes.
# ==============================================================================

set -euo pipefail

IDLE_TIMEOUT_SECONDS="${WATCHDOG_IDLE_TIMEOUT:-300}"
CHECK_INTERVAL_SECONDS="${WATCHDOG_CHECK_INTERVAL:-30}"
GPU_UTIL_THRESHOLD="${WATCHDOG_GPU_THRESHOLD:-5}"
COMFYUI_PORT="${COMFYUI_PORT:-8188}"
LOG_FILE="/var/log/kanshu-watchdog.log"

log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] [WATCHDOG] $1" | tee -a "$LOG_FILE"
}

log "Starting Kanshu Zero-Waste Idle Watchdog Daemon..."
log "Config: Timeout=${IDLE_TIMEOUT_SECONDS}s, Interval=${CHECK_INTERVAL_SECONDS}s, GPU Threshold=${GPU_UTIL_THRESHOLD}%"

# Allow initial grace period after boot (e.g. 180 seconds for services to come up)
BOOT_GRACE_PERIOD=180
log "Sleeping ${BOOT_GRACE_PERIOD}s grace period for boot..."
sleep "$BOOT_GRACE_PERIOD"

idle_consecutive_seconds=0

while true; do
    is_busy=false

    # 1. Check ComfyUI API Queue Status if ComfyUI is running
    if curl -s -f "http://127.0.0.1:${COMFYUI_PORT}/queue" > /tmp/comfy_queue.json 2>/dev/null; then
        exec_running=$(grep -o '"queue_running": *\[[^]]*\]' /tmp/comfy_queue.json 2>/dev/null | grep -v '\[\]' || true)
        exec_pending=$(grep -o '"queue_pending": *\[[^]]*\]' /tmp/comfy_queue.json 2>/dev/null | grep -v '\[\]' || true)
        
        if [[ -n "$exec_running" || -n "$exec_pending" ]]; then
            is_busy=true
            log "ComfyUI has active or pending jobs in queue. (Running/Pending)"
        fi
    fi

    # 2. Check GPU Utilization via nvidia-smi
    if command -v nvidia-smi &>/dev/null; then
        gpu_util=$(nvidia-smi --query-gpu=utilization.gpu --format=csv,noheader,nounits 2>/dev/null | head -n 1 | tr -d ' ' || echo "0")
        if [[ "$gpu_util" =~ ^[0-9]+$ ]] && [ "$gpu_util" -ge "$GPU_UTIL_THRESHOLD" ]; then
            is_busy=true
            log "GPU is active (Utilization: ${gpu_util}% >= ${GPU_UTIL_THRESHOLD}%)"
        fi
    fi

    # 3. Check if active SSH session exists (optional safeguard)
    # If there are active non-root user SSH sessions, keep alive
    # ssh_sessions=$(who | grep -v "root" | wc -l || echo "0")

    if [ "$is_busy" = true ]; then
        idle_consecutive_seconds=0
    else
        idle_consecutive_seconds=$((idle_consecutive_seconds + CHECK_INTERVAL_SECONDS))
        log "Instance is IDLE (${idle_consecutive_seconds}/${IDLE_TIMEOUT_SECONDS}s)"
        
        if [ "$idle_consecutive_seconds" -ge "$IDLE_TIMEOUT_SECONDS" ]; then
            log "CRITICAL: Instance has been idle for ${idle_consecutive_seconds}s (>= ${IDLE_TIMEOUT_SECONDS}s)."
            log "Executing self-shutdown to prevent runaway GPU billing..."
            sync
            # Execute GCP VM shutdown
            sudo poweroff || sudo shutdown -h now
            exit 0
        fi
    fi

    sleep "$CHECK_INTERVAL_SECONDS"
done
