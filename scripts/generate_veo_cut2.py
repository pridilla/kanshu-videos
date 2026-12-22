import os
import sys
import time
from pathlib import Path
from google import genai
from google.genai import types

def main():
    print("🚀 Initializing Google GenAI Client for Veo 3.1 Lite...")
    client = genai.Client()

    image_path = Path("content/07_cyberpunk_chengyu/assets/curated_cyberpunk_9_16/02_qiansimen_purple_bridge.jpg")
    output_dir = Path("content/07_cyberpunk_chengyu/renders_veo")
    output_dir.mkdir(parents=True, exist_ok=True)
    output_mp4 = output_dir / "veo_cut2_qiansimen.mp4"

    if not image_path.exists():
        print(f"❌ Error: Image not found at {image_path}")
        sys.exit(1)

    print(f"📸 Loading source photograph: {image_path.name}")
    image = types.Image.from_file(location=str(image_path.resolve()))

    prompt = (
        "A cinematic, slow camera tracking shot surveying the illuminated Chongqing Qiansimen bridge at night. "
        "Saturated purple, violet, and magenta neon LEDs pulse continuously along the suspension bridge towers and diagonal steel cables. "
        "Streams of glowing vehicle light trails speed across the bridge deck. "
        "Below, dark river waters shimmer with deep purple and amber reflections from the hillside stilt architecture of Hongyadong on the right bank. "
        "Atmospheric night haze, smooth cinematic motion, sharp photorealistic details."
    )

    print("⚙ Configuring Veo 3.1 Lite (9:16 portrait, 720p draft, 5 seconds)...")
    config = types.GenerateVideosConfig(
        aspect_ratio="9:16",
        resolution="720p",
        duration_seconds=5,
        fps=24,
    )

    print("📡 Dispatched video generation request to models/veo-3.1-lite-generate-preview...")
    start_time = time.time()
    try:
        operation = client.models.generate_videos(
            model="veo-3.1-lite-generate-preview",
            image=image,
            prompt=prompt,
            config=config,
        )
    except Exception as e:
        print(f"⚠️ Error with initial config ({e}), retrying without fps...")
        config = types.GenerateVideosConfig(
            aspect_ratio="9:16",
            resolution="720p",
            duration_seconds=5,
        )
        operation = client.models.generate_videos(
            model="veo-3.1-lite-generate-preview",
            image=image,
            prompt=prompt,
            config=config,
        )

    print(f"⏳ Operation created: {operation.name}. Polling for completion...")
    poll_count = 0
    while not operation.done:
        time.sleep(5)
        poll_count += 1
        elapsed = round(time.time() - start_time, 1)
        operation = client.operations.get(operation)
        print(f"   [{elapsed}s] Generating... (poll #{poll_count})")

    if operation.error:
        print(f"❌ Generation failed: {operation.error}")
        sys.exit(1)

    print("✔ Generation complete! Processing video result...")
    result = operation.response
    if not result.generated_videos:
        print(f"❌ No videos returned in response: {result}")
        sys.exit(1)

    gen_vid = result.generated_videos[0].video
    if gen_vid.video_bytes:
        with open(output_mp4, "wb") as f:
            f.write(gen_vid.video_bytes)
        print(f"🎉 Saved Veo 3.1 Lite video to {output_mp4} ({output_mp4.stat().st_size / 1e6:.2f} MB)")
    elif gen_vid.uri:
        print(f"Downloading from URI: {gen_vid.uri}...")
        client.files.download(file=gen_vid.uri, destination=str(output_mp4))
        print(f"🎉 Downloaded Veo 3.1 Lite video to {output_mp4}")
    else:
        print(f"❌ Video data missing in generated video object: {gen_vid}")
        sys.exit(1)

    total_time = round(time.time() - start_time, 1)
    print(f"⏱ Total elapsed time: {total_time}s")

if __name__ == "__main__":
    main()
