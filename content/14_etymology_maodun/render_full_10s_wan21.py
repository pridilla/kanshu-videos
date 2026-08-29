import argparse
import json
import os
import subprocess
import sys
import time
import urllib.request
import urllib.parse
import mimetypes

def check_server(server_url):
    try:
        req = urllib.request.Request(f"{server_url}/system_stats")
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode())
            print(f"Connected to ComfyUI server at {server_url}!")
            return True
    except Exception as e:
        print(f"Error connecting to ComfyUI server at {server_url}: {e}")
        return False

def upload_file(server_url, file_path, endpoint="/upload/image", overwrite=True):
    filename = os.path.basename(file_path)
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    content_type, _ = mimetypes.guess_type(file_path)
    if content_type is None:
        content_type = "application/octet-stream"

    with open(file_path, "rb") as f:
        file_bytes = f.read()

    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="image"; filename="{filename}"\r\n'
        f"Content-Type: {content_type}\r\n\r\n"
    ).encode("utf-8") + file_bytes + (
        f"\r\n--{boundary}\r\n"
        f'Content-Disposition: form-data; name="overwrite"\r\n\r\n'
        f"{'true' if overwrite else 'false'}\r\n"
        f"--{boundary}--\r\n"
    ).encode("utf-8")

    req = urllib.request.Request(
        f"{server_url}{endpoint}",
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST"
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        uploaded_name = res.get("name", filename)
        print(f"Uploaded {filename} -> {uploaded_name}")
        return uploaded_name

def build_graph(image_name, video_name, prefix, skip_frames=0, frames=81, denoise=0.55, steps=5):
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
        "10": {"class_type": "KSampler", "inputs": {"model": ["1", 0], "positive": ["7", 0], "negative": ["7", 1], "latent_image": ["9", 0], "seed": 42, "steps": steps, "cfg": 5.0, "sampler_name": "uni_pc", "scheduler": "simple", "denoise": denoise}},
        "11": {"class_type": "VAEDecode", "inputs": {"samples": ["10", 0], "vae": ["2", 0]}},
        "12": {"class_type": "VHS_VideoCombine", "inputs": {"images": ["11", 0], "audio": ["8", 2], "frame_rate": 16.0, "loop_count": 0, "filename_prefix": prefix, "format": "video/h264-mp4", "pingpong": False, "save_output": True}}
    }

def run_chunk(server_url, graph, part_name):
    payload = json.dumps({"prompt": graph}).encode("utf-8")
    req = urllib.request.Request(f"{server_url}/prompt", data=payload, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        prompt_id = res.get("prompt_id")
        print(f"\nQueued {part_name} (Prompt ID: {prompt_id})...")

    start_time = time.time()
    while True:
        try:
            h_req = urllib.request.Request(f"{server_url}/history/{prompt_id}")
            with urllib.request.urlopen(h_req) as h_resp:
                h_data = json.loads(h_resp.read().decode())
                if prompt_id in h_data:
                    item = h_data[prompt_id]
                    status = item.get("status", {}).get("status_str", "unknown")
                    if status == "success":
                        outputs = item.get("outputs", {})
                        for node_id, out in outputs.items():
                            if "gifs" in out:
                                return out["gifs"][0]["filename"]
                            if "images" in out:
                                return out["images"][0]["filename"]
                    else:
                        print(f"\n{part_name} failed: {status}")
                        return None
        except Exception:
            pass
        time.sleep(4)
        elapsed = int(time.time() - start_time)
        print(f"\rRendering {part_name}... ({elapsed}s elapsed)", end="", flush=True)

if __name__ == "__main__":
    server = "http://192.168.100.15:8188"
    image = "content/14_etymology_maodun/raw/target_host_2.jpeg"
    liveportrait_video = "content/14_etymology_maodun/liveportrait_full_10s/target_host_2--driving_video_2.mp4"
    audio = "content/14_etymology_maodun/raw/converted_host_voice_2.mp3"

    if not os.path.exists(liveportrait_video):
        print(f"Waiting for LivePortrait video {liveportrait_video}...")
        while not os.path.exists(liveportrait_video):
            time.sleep(2)
        print("LivePortrait video is ready!")

    print("\n=== Step 1: Uploading assets to ComfyUI ===")
    up_img = upload_file(server, image)
    up_vid = upload_file(server, liveportrait_video)

    print("\n=== Step 2: Enhancing Part 1 with Wan2.1 (Frames 0-81, 0.0s to 5.0s) ===")
    g1 = build_graph(up_img, up_vid, prefix="wan21_enhanced_part1", skip_frames=0, frames=81)
    file1 = run_chunk(server, g1, "Part 1")

    print("\n=== Step 3: Enhancing Part 2 with Wan2.1 (Frames 80-161, 5.0s to 10.0s) ===")
    g2 = build_graph(up_img, up_vid, prefix="wan21_enhanced_part2", skip_frames=80, frames=81)
    file2 = run_chunk(server, g2, "Part 2")

    print(f"\nPart 1: {file1} | Part 2: {file2}")
    print("\n=== Step 4: Merging into Full 10s Wan2.1 Master Video ===")
    output_dir = "/Users/pridilla/ai-tools/ComfyUI/output"
    v1_path = os.path.join(output_dir, file1)
    v2_path = os.path.join(output_dir, file2)
    
    concat_txt = "content/14_etymology_maodun/concat_list.txt"
    with open(concat_txt, "w") as f:
        f.write(f"file '{v1_path}'\nfile '{v2_path}'\n")

    final_out = "content/14_etymology_maodun/avatar_wan21_full_10s_master.mp4"
    cmd = [
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_txt,
        "-i", audio, "-c:v", "libx264", "-crf", "18", "-preset", "slow",
        "-c:a", "aac", "-b:a", "192k", "-shortest", final_out
    ]
    subprocess.run(cmd, check=True)
    print(f"\n🎉 FULL 10-SECOND WAN2.1 MASTER VIDEO GENERATED: {final_out}")
