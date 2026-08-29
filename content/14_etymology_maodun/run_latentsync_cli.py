import argparse
import json
import os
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
            device = data.get("devices", [{}])[0]
            vram_free = device.get("vram_free", 0) // (1024 * 1024)
            vram_total = device.get("vram_total", 0) // (1024 * 1024)
            print(f"Connected to ComfyUI server at {server_url}!")
            print(f"  Device: {device.get('type', 'unknown')} | VRAM Free: {vram_free} MB / {vram_total} MB\n")
            return True
    except Exception as e:
        print(f"Error connecting to ComfyUI server at {server_url}: {e}")
        return False

def upload_file(server_url, file_path, endpoint="/upload/image", overwrite=True):
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")
    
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
        headers={
            "Content-Type": f"multipart/form-data; boundary={boundary}"
        },
        method="POST"
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        uploaded_name = res.get("name", filename)
        print(f"Uploaded {filename} successfully -> {uploaded_name}")
        return uploaded_name

def build_latentsync_prompt_graph(video_server_path, audio_name, lips_expression=1.5, steps=20):
    prompt = {
        # 1. Load Pristine Wan2.1 Video from server disk
        "1": {
            "class_type": "VHS_LoadVideoPath",
            "inputs": {
                "video": video_server_path,
                "force_rate": 16.0,
                "custom_width": 0,
                "custom_height": 0,
                "frame_load_cap": 0,
                "skip_first_frames": 0,
                "select_every_nth": 1
            }
        },
        # 2. Load Audio
        "2": {
            "class_type": "LoadAudio",
            "inputs": {
                "audio": audio_name
            }
        },
        # 3. LatentSync Node
        "3": {
            "class_type": "LatentSyncNode",
            "inputs": {
                "images": ["1", 0],
                "audio": ["2", 0],
                "seed": int(time.time()),
                "lips_expression": lips_expression,
                "inference_steps": steps
            }
        },
        # 4. Save Synced Video
        "4": {
            "class_type": "VHS_VideoCombine",
            "inputs": {
                "images": ["3", 0],
                "audio": ["2", 0],
                "frame_rate": 16.0,
                "loop_count": 0,
                "filename_prefix": "latentsync_wan21_synced",
                "format": "video/h264-mp4",
                "pingpong": False,
                "save_output": True
            }
        }
    }
    return prompt

def run_job(server_url, prompt_graph, output_path):
    payload = json.dumps({"prompt": prompt_graph}).encode("utf-8")
    req = urllib.request.Request(
        f"{server_url}/prompt",
        data=payload,
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        prompt_id = res.get("prompt_id")
        print(f"\nQueued LatentSync workflow. Prompt ID: {prompt_id}")

    print("\n2. Monitoring LatentSync inpainting on M3 Max GPU...")
    start_time = time.time()
    
    while True:
        try:
            h_req = urllib.request.Request(f"{server_url}/history/{prompt_id}")
            with urllib.request.urlopen(h_req) as h_resp:
                h_data = json.loads(h_resp.read().decode())
                if prompt_id in h_data:
                    item = h_data[prompt_id]
                    status = item.get("status", {})
                    status_str = status.get("status_str", "unknown")
                    print(f"\nExecution finished! Status: {status_str}")
                    
                    outputs = item.get("outputs", {})
                    video_info = None
                    for node_id, out in outputs.items():
                        if "gifs" in out:
                            video_info = out["gifs"][0]
                            break
                        if "images" in out:
                            video_info = out["images"][0]
                            break
                    
                    if video_info:
                        filename = video_info.get("filename")
                        subfolder = video_info.get("subfolder", "")
                        print(f"Generated Synced Video: {filename} in {subfolder}")
                        return True
                    else:
                        print("No video outputs found in job history.")
                        return False
        except Exception as e:
            pass

        time.sleep(2)
        elapsed = int(time.time() - start_time)
        print(f"\rInpainting synchronized lips with LatentSync... ({elapsed}s elapsed)", end="", flush=True)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--server", default="http://192.168.100.15:8188")
    parser.add_argument("--video_path", default="output/wan21_i2v_14b_gguf_00001.mp4")
    parser.add_argument("--audio", default="content/14_etymology_maodun/raw/converted_host_voice_2.mp3")
    parser.add_argument("--lips", type=float, default=1.5)
    parser.add_argument("--steps", type=int, default=20)
    parser.add_argument("--out", default="content/14_etymology_maodun/wan21_latentsync_master.mp4")
    
    args = parser.parse_args()
    if not check_server(args.server):
        sys.exit(1)
        
    uploaded_audio = upload_file(args.server, args.audio)
    
    graph = build_latentsync_prompt_graph(
        video_server_path=args.video_path,
        audio_name=uploaded_audio,
        lips_expression=args.lips,
        steps=args.steps
    )
    run_job(args.server, graph, args.out)
