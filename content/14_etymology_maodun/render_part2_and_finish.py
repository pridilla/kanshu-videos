import json
import os
import subprocess
import sys
import time
import urllib.request

server = "http://192.168.100.15:8188"
image_name = "target_host_2.jpeg"
video_name = "target_host_2--driving_video_2.mp4"
audio_path = "/Users/peterridilla/Documents/fun/kanshu/videos/content/14_etymology_maodun/raw/converted_host_voice_2.mp3"
final_master = "/Users/peterridilla/Documents/fun/kanshu/videos/content/14_etymology_maodun/avatar_wan21_full_10s_master.mp4"

part1_file = "wan21_enhanced_part1_00001-audio.mp4"

def build_graph(skip_frames=77, frames=81, prefix="wan21_enhanced_part2"):
    return {
        "1": {"class_type": "UnetLoaderGGUF", "inputs": {"unet_name": "wan2.1-i2v-14b-480p-Q4_K_M.gguf"}},
        "2": {"class_type": "VAELoader", "inputs": {"vae_name": "wan_2.1_vae.safetensors"}},
        "3": {"class_type": "CLIPLoader", "inputs": {"clip_name": "umt5_xxl_fp8_e4m3fn_scaled.safetensors", "type": "wan"}},
        "4": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["3", 0], "text": "A graceful Asian female host speaking directly to camera, natural expressive lip movement, synchronized speech, crisp eye gaze, fine skin pores, elegant studio lighting, 8k cinematic portrait"}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["3", 0], "text": "blurry, plastic skin, deformed teeth, unnatural mouth opening, distorted face, low quality, static, cartoon, jerky motion"}},
        "6": {"class_type": "LoadImage", "inputs": {"image": image_name}},
        "7": {"class_type": "WanImageToVideo", "inputs": {"positive": ["4", 0], "negative": ["5", 0], "vae": ["2", 0], "width": 480, "height": 832, "length": frames, "batch_size": 1, "start_image": ["6", 0]}},
        "8": {"class_type": "VHS_LoadVideo", "inputs": {"video": video_name, "force_rate": 16.0, "custom_width": 480, "custom_height": 832, "frame_load_cap": frames, "skip_first_frames": skip_frames, "select_every_nth": 1}},
        "9": {"class_type": "VAEEncode", "inputs": {"pixels": ["8", 0], "vae": ["2", 0]}},
        "10": {"class_type": "KSampler", "inputs": {"model": ["1", 0], "positive": ["7", 0], "negative": ["7", 1], "latent_image": ["9", 0], "seed": 42, "steps": 5, "cfg": 5.0, "sampler_name": "uni_pc", "scheduler": "simple", "denoise": 0.55}},
        "11": {"class_type": "VAEDecode", "inputs": {"samples": ["10", 0], "vae": ["2", 0]}},
        "12": {"class_type": "VHS_VideoCombine", "inputs": {"images": ["11", 0], "audio": ["8", 2], "frame_rate": 16.0, "loop_count": 0, "filename_prefix": prefix, "format": "video/h264-mp4", "pingpong": False, "save_output": True}}
    }

def download_file(filename, out_path):
    url = f"{server}/view?filename={filename}&type=output"
    print(f"Downloading {filename} via curl...")
    subprocess.run(["curl", "--http0.9", "-s", url, "-o", out_path], check=True)
    print(f"Saved to {out_path} ({os.path.getsize(out_path)} bytes)")

print("=== Step 1: Queuing Part 2 (Exact 81 Frames, skip=77) ===")
g2 = build_graph(skip_frames=77, frames=81)
payload = json.dumps({"prompt": g2}).encode("utf-8")
req = urllib.request.Request(f"{server}/prompt", data=payload, headers={"Content-Type": "application/json"})
with urllib.request.urlopen(req) as resp:
    res = json.loads(resp.read().decode())
    prompt_id = res.get("prompt_id")
    print(f"Queued Part 2 (Prompt ID: {prompt_id})")

start_time = time.time()
part2_file = None
while True:
    try:
        h_req = urllib.request.Request(f"{server}/history/{prompt_id}")
        with urllib.request.urlopen(h_req) as h_resp:
            h_data = json.loads(h_resp.read().decode())
            if prompt_id in h_data:
                item = h_data[prompt_id]
                outputs = item.get("outputs", {})
                for k, v in outputs.items():
                    if "gifs" in v:
                        part2_file = v["gifs"][0]["filename"]
                        break
                if part2_file:
                    print(f"\nPart 2 Generated: {part2_file}")
                    break
    except Exception:
        pass
    time.sleep(4)
    elapsed = int(time.time() - start_time)
    print(f"\rRendering Part 2 on M3 Max GPU... ({elapsed}s elapsed)", end="", flush=True)

print("\n=== Step 2: Downloading Part 2 ===")
p2_local = "content/14_etymology_maodun/chunks/part2.mp4"
download_file(part2_file, p2_local)

print("\n=== Step 3: Concatenating and Muxing Full 10s Studio Audio ===")
concat_txt = "content/14_etymology_maodun/chunks/concat.txt"
p1_local = "content/14_etymology_maodun/chunks/part1.mp4"
with open(concat_txt, "w") as f:
    f.write(f"file '{os.path.abspath(p1_local)}'\nfile '{os.path.abspath(p2_local)}'\n")

cmd = [
    "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_txt,
    "-i", audio_path, "-c:v", "libx264", "-crf", "18", "-preset", "slow",
    "-c:a", "aac", "-b:a", "192k", "-shortest", final_master
]
subprocess.run(cmd, check=True)
print(f"\n🎉 FULL 10-SECOND WAN2.1 MASTER VIDEO READY: {final_master}")
