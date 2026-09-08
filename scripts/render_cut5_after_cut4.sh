#!/usr/bin/env bash
set -e

echo "[WATCHDOG] Waiting for Cut 4 to finish rendering..."
while pgrep -f "task-328" >/dev/null || pgrep -f "cut4" >/dev/null; do
    sleep 5
done

# Wait an extra 10 seconds for VM state to settle cleanly
sleep 10
echo "[DISPATCH] Cut 4 finished! Now starting Cut 5 render on Spot GPU..."

/Users/peterridilla/Documents/fun/kanshu/videos/scripts/gcp_cloud_gpu/start_and_render.sh \
  --image /Users/peterridilla/Documents/fun/kanshu/videos/content/moyu_dialogue/cut5_maya_clean_720x1280.png \
  --audio /Users/peterridilla/Documents/fun/kanshu/videos/content/moyu_dialogue/cut5_maya_32k.wav \
  --workflow scripts/gcp_cloud_gpu/workflows/moyu_cut5_workflow.json \
  --output /Users/peterridilla/Documents/fun/kanshu/videos/content/moyu_dialogue/renders/moyu_cut5_rendered.mp4

echo "[SUCCESS] Cut 5 render completed!"
