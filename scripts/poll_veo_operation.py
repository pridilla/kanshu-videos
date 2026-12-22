import sys
import time
from pathlib import Path
from google import genai

op_name = sys.argv[1] if len(sys.argv) > 1 else "projects/kanshu-492206/locations/us-central1/publishers/google/models/veo-3.1-lite-generate-001/operations/a5adb31a-34d3-4c86-b3ee-5c14e69f041e"
output_dir = Path("content/07_cyberpunk_chengyu/renders_veo")
output_dir.mkdir(parents=True, exist_ok=True)
output_mp4 = output_dir / "veo_cut2_qiansimen.mp4"

client = genai.Client(vertexai=True, project="kanshu-492206", location="us-central1")
print(f"⏳ Polling operation: {op_name}")

start_time = time.time()
while True:
    op = client.operations.get(op_name)
    elapsed = round(time.time() - start_time, 1)
    print(f"   [{elapsed}s] Done: {op.done}")
    if op.done:
        break
    time.sleep(5)

if op.error:
    print(f"❌ Error during generation: {op.error}")
    sys.exit(1)

print("✔ Generation complete! Processing video result...")
resp = op.response
if not resp.generated_videos:
    print(f"❌ No videos returned: {resp}")
    sys.exit(1)

vid = resp.generated_videos[0].video
if vid.video_bytes:
    with open(output_mp4, "wb") as f:
        f.write(vid.video_bytes)
    print(f"🎉 Saved Veo video to {output_mp4} ({output_mp4.stat().st_size / 1e6:.2f} MB)")
elif vid.uri:
    print(f"Downloading from {vid.uri}...")
    client.files.download(file=vid.uri, destination=str(output_mp4))
    print(f"🎉 Downloaded Veo video to {output_mp4}")
else:
    print(f"Video data: {vid}")

