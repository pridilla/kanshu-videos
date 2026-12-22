import time
import os
import subprocess
from pathlib import Path
from google import genai
from google.genai import types

def main():
    print("🚀 Initializing Vertex AI Client for Veo 3.1 Lite...")
    client = genai.Client(vertexai=True, project="kanshu-492206", location="us-central1")

    base_assets = Path("content/07_cyberpunk_chengyu/assets/curated_cyberpunk_9_16")
    output_dir = Path("content/07_cyberpunk_chengyu/renders_veo")
    output_dir.mkdir(parents=True, exist_ok=True)
    brain_dir = Path("/Users/peterridilla/.gemini/antigravity/brain/b51db0f1-4dcd-484f-af7a-40a8fc53dcc6")

    cuts = [
        {
            "id": 3,
            "name": "Shanghai Yan'an Electric Blue Highway",
            "image": base_assets / "03_yanan_electric_blue_highway.jpg",
            "output_mp4": output_dir / "veo_cut3_yanan.mp4",
            "brain_mp4": brain_dir / "veo_cut3_yanan.mp4",
            "brain_gif": brain_dir / "veo_cut3_animated.gif",
            "brain_preview": brain_dir / "veo_cut3_preview.jpg",
            "brain_original": brain_dir / "veo_cut3_original.jpg",
            "prompt": (
                "A cinematic forward tracking camera shot moving directly underneath the illuminated Yan'an elevated highway in Shanghai at night. "
                "The underside of the concrete overpass glows with continuous vibrant cyan and electric blue LED lighting. "
                "Below on the multi-lane roadway, streams of cars and urban taxis with glowing headlights drive forward in smooth motion. "
                "Saturated cyberpunk colors, sharp asphalt reflections, photorealistic."
            )
        },
        {
            "id": 4,
            "name": "Futuristic Spiral Flyover Interchange",
            "image": base_assets / "04_blue_pulse_bridge_curves.jpg",
            "output_mp4": output_dir / "veo_cut4_curves.mp4",
            "brain_mp4": brain_dir / "veo_cut4_curves.mp4",
            "brain_gif": brain_dir / "veo_cut4_animated.gif",
            "brain_preview": brain_dir / "veo_cut4_preview.jpg",
            "brain_original": brain_dir / "veo_cut4_original.jpg",
            "prompt": (
                "A cinematic slow camera tracking arc tracing the sweeping curves of a futuristic elevated highway interchange at night. "
                "Neon blue and cyan LED illumination flows along the structural edges of the overpass. "
                "Streams of rapid vehicle light streaks streak across the intersection below. "
                "Crisp architectural details, smooth cinematic motion, photorealistic."
            )
        },
        {
            "id": 5,
            "name": "Rooftop Skyscraper Vertigo Plunge",
            "image": base_assets / "05_rooftop_vertigo_skyline.jpg",
            "output_mp4": output_dir / "veo_cut5_rooftop.mp4",
            "brain_mp4": brain_dir / "veo_cut5_rooftop.mp4",
            "brain_gif": brain_dir / "veo_cut5_animated.gif",
            "brain_preview": brain_dir / "veo_cut5_preview.jpg",
            "brain_original": brain_dir / "veo_cut5_original.jpg",
            "prompt": (
                "A cinematic vertigo tilt-down and slow forward plunge from the edge of a skyscraper rooftop at night. "
                "Gazing down into the dense neon-drenched urban canyon, commercial neon signs, glowing office windows, and rooftop billboards flicker far below. "
                "Distant traffic streams like microchips along the streets. "
                "Atmospheric night haze, smooth cinematic motion, photorealistic."
            )
        }
    ]

    total_start = time.time()
    for cut in cuts:
        print(f"\n==================================================")
        print(f"🎬 Processing Cut {cut['id']}: {cut['name']}")
        print(f"==================================================")

        img_path = str(cut["image"].resolve())
        if not os.path.exists(img_path):
            print(f"❌ Image not found: {img_path}")
            continue

        img = types.Image.from_file(location=img_path)

        config = types.GenerateVideosConfig(
            aspect_ratio="9:16",
            resolution="720p",
            duration_seconds=4
        )

        print(f"📡 Dispatching Veo 3.1 Lite request for Cut {cut['id']}...")
        cut_start = time.time()
        op = client.models.generate_videos(
            model="veo-3.1-lite-generate-001",
            image=img,
            prompt=cut["prompt"],
            config=config
        )

        print(f"⏳ Polling operation: {op.name}...")
        while True:
            time.sleep(5)
            op = client.operations.get(op)
            elapsed = round(time.time() - cut_start, 1)
            print(f"   [{elapsed}s] Generating... Done: {op.done}")
            if op.done:
                break

        if op.error:
            print(f"❌ Error during Cut {cut['id']}: {op.error}")
            continue

        resp = op.response
        if not resp or not resp.generated_videos:
            print(f"❌ No videos in response: {resp}")
            continue

        vid = resp.generated_videos[0].video
        if vid.video_bytes:
            with open(cut["output_mp4"], "wb") as f:
                f.write(vid.video_bytes)
        elif vid.uri:
            client.files.download(file=vid.uri, destination=str(cut["output_mp4"]))

        print(f"✔ Saved MP4 to {cut['output_mp4']} ({cut['output_mp4'].stat().st_size / 1e6:.2f} MB)")

        # Copy to brain dir
        subprocess.run(["cp", str(cut["output_mp4"]), str(cut["brain_mp4"])], check=True)
        subprocess.run(["cp", img_path, str(cut["brain_original"])], check=True)

        # Generate preview frame and gif
        subprocess.run([
            "ffmpeg", "-y", "-ss", "00:00:01.5", "-i", str(cut["brain_mp4"]),
            "-frames:v", "1", "-q:v", "2", str(cut["brain_preview"])
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

        subprocess.run([
            "ffmpeg", "-y", "-t", "2.5", "-i", str(cut["brain_mp4"]),
            "-vf", "fps=15,scale=360:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse",
            str(cut["brain_gif"])
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

        print(f"🎉 Cut {cut['id']} artifacts created successfully in {round(time.time() - cut_start, 1)}s!")

    print(f"\n==================================================")
    print(f"🎉 Batch generation finished in {round(time.time() - total_start, 1)}s!")
    print(f"==================================================")

if __name__ == "__main__":
    main()
