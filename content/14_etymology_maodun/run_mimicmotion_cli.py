import json
import urllib.request
import urllib.parse
import time
import os
import sys
import argparse

COMFY_URL = os.getenv("COMFY_URL", "http://192.168.100.15:8188")

def check_server(url):
    try:
        req = urllib.request.urlopen(f"{url}/system_stats", timeout=5)
        data = json.loads(req.read().decode("utf-8"))
        print(f"Connected to ComfyUI server at {url}!")
        devices = data.get("devices", [])
        for dev in devices:
            print(f"  Device: {dev.get('name')} | VRAM Free: {dev.get('vram_free', 0) // (1024*1024)} MB / {dev.get('vram_total', 0) // (1024*1024)} MB")
        return True
    except Exception as e:
        print(f"Error connecting to ComfyUI server at {url}: {e}")
        return False

def upload_file(url, file_path, subfolder="", overwrite=True):
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    filename = os.path.basename(file_path)
    
    with open(file_path, "rb") as f:
        file_bytes = f.read()

    body = bytearray()
    body.extend(f"--{boundary}\r\n".encode("utf-8"))
    body.extend(f'Content-Disposition: form-data; name="image"; filename="{filename}"\r\n'.encode("utf-8"))
    body.extend(b"Content-Type: application/octet-stream\r\n\r\n")
    body.extend(file_bytes)
    body.extend(b"\r\n")

    if overwrite:
        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(b'Content-Disposition: form-data; name="overwrite"\r\n\r\n')
        body.extend(b"true\r\n")

    if subfolder:
        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(f'Content-Disposition: form-data; name="subfolder"\r\n\r\n'.encode("utf-8"))
        body.extend(subfolder.encode("utf-8"))
        body.extend(b"\r\n")

    body.extend(f"--{boundary}--\r\n".encode("utf-8"))

    req = urllib.request.Request(f"{url}/upload/image", data=body)
    req.add_header("Content-Type", f"multipart/form-data; boundary={boundary}")

    try:
        res = urllib.request.urlopen(req)
        resp_data = json.loads(res.read().decode("utf-8"))
        print(f"Uploaded {filename} successfully to {url} -> {resp_data.get('name', filename)}")
        return resp_data.get("name", filename)
    except Exception as e:
        print(f"Failed to upload {file_path} to {url}: {e}")
        return filename

def build_workflow(image_name, video_name, frame_cap=96, steps=10, cfg=2.0, noise_aug=0.02, context_size=72, context_overlap=16, width=768, height=1024):
    workflow = {
        # 1. Load Reference Image
        "1": {
            "class_type": "LoadImage",
            "inputs": {
                "image": image_name
            }
        },
        # 8. Scale Reference Image
        "8": {
            "class_type": "ImageScale",
            "inputs": {
                "image": ["1", 0],
                "upscale_method": "lanczos",
                "width": width,
                "height": height,
                "crop": "center"
            }
        },
        # 2. Load Driving Video
        "2": {
            "class_type": "VHS_LoadVideo",
            "inputs": {
                "video": video_name,
                "force_rate": 24,
                "force_size": "Custom",
                "custom_width": width,
                "custom_height": height,
                "frame_load_cap": frame_cap,
                "skip_first_frames": 0,
                "select_every_nth": 1
            }
        },
        # 3. Load MimicMotion Model
        "3": {
            "class_type": "DownloadAndLoadMimicMotionModel",
            "inputs": {
                "model": "MimicMotionMergedUnet_1-1-fp16.safetensors",
                "precision": "fp16"
            }
        },
        # 4. Extract DWPose Keypoints (Body, Face, Hands)
        "4": {
            "class_type": "MimicMotionGetPoses",
            "inputs": {
                "ref_image": ["8", 0],
                "pose_images": ["2", 0],
                "include_body": True,
                "include_face": True,
                "include_hand": True
            }
        },
        # 5. Fast Context-72 Sampler
        "5": {
            "class_type": "MimicMotionSampler",
            "inputs": {
                "mimic_pipeline": ["3", 0],
                "ref_image": ["8", 0],
                "pose_images": ["4", 0],
                "steps": steps,
                "cfg_min": cfg,
                "cfg_max": cfg,
                "seed": 42,
                "fps": 24,
                "noise_aug_strength": noise_aug,
                "context_size": context_size,
                "context_overlap": context_overlap,
                "keep_model_loaded": False
            }
        },
        # 6. MimicMotion VAE Decode
        "6": {
            "class_type": "MimicMotionDecode",
            "inputs": {
                "mimic_pipeline": ["3", 0],
                "samples": ["5", 0],
                "decode_chunk_size": 1
            }
        },
        # 7. Save Video (VHS Video Combine)
        "7": {
            "class_type": "VHS_VideoCombine",
            "inputs": {
                "images": ["6", 0],
                "frame_rate": 24,
                "loop_count": 0,
                "filename_prefix": f"maodun_pass1_c{context_size}_f{frame_cap}",
                "format": "video/h264-mp4",
                "pingpong": False,
                "save_output": True
            }
        }
    }
    return workflow

def queue_workflow(url, workflow):
    payload = {
        "prompt": workflow,
        "client_id": "kanshu_cli_fast_c72"
    }
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(f"{url}/prompt", data=data, headers={"Content-Type": "application/json"})
    res = urllib.request.urlopen(req)
    result = json.loads(res.read().decode("utf-8"))
    prompt_id = result.get("prompt_id")
    print(f"Queued workflow. Prompt ID: {prompt_id}")
    return prompt_id

def monitor_progress_and_download(url, prompt_id, output_save_path):
    print("Monitoring GPU rendering progress...")
    last_dot = time.time()
    while True:
        try:
            req = urllib.request.Request(f"{url}/history/{prompt_id}")
            res = urllib.request.urlopen(req)
            history = json.loads(res.read().decode("utf-8"))
            if prompt_id in history:
                prompt_data = history[prompt_id]
                status = prompt_data.get("status", {})
                print(f"\nExecution finished! Status: {status.get('status_str')}")
                outputs = prompt_data.get("outputs", {})
                for node_id, node_output in outputs.items():
                    if "gifs" in node_output:
                        for gif in node_output["gifs"]:
                            filename = gif.get("filename")
                            subfolder = gif.get("subfolder", "")
                            view_url = f"{url}/view?filename={urllib.parse.quote(filename)}&subfolder={urllib.parse.quote(subfolder)}&type=output"
                            print(f"Downloading output video from {view_url} -> {output_save_path}...")
                            urllib.request.urlretrieve(view_url, output_save_path)
                            print(f"Saved completed video to: {output_save_path}")
                            return output_save_path
                break
        except Exception:
            pass

        try:
            q_res = urllib.request.urlopen(f"{url}/queue")
            q_data = json.loads(q_res.read().decode("utf-8"))
            running = q_data.get("queue_running", [])
            if running and time.time() - last_dot > 3:
                print(".", end="", flush=True)
                last_dot = time.time()
        except Exception:
            pass

        time.sleep(2)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run MimicMotion Pass 1 with Custom Context")
    parser.add_argument("--server", default=COMFY_URL, help="ComfyUI server URL")
    parser.add_argument("--image", default="content/14_etymology_maodun/raw/target_host_2.jpeg")
    parser.add_argument("--video", default="content/14_etymology_maodun/raw/driving_video_2.mp4")
    parser.add_argument("--out", default="content/14_etymology_maodun/mimicmotion_pass1_c72_f96.mp4")
    parser.add_argument("--frames", type=int, default=96, help="Frames to render")
    parser.add_argument("--steps", type=int, default=10, help="Denoising steps")
    parser.add_argument("--context", type=int, default=72, help="Context size")
    parser.add_argument("--overlap", type=int, default=16, help="Context overlap")
    parser.add_argument("--cfg", type=float, default=2.0)
    parser.add_argument("--noise_aug", type=float, default=0.02)
    args = parser.parse_args()

    if not check_server(args.server):
        sys.exit(1)

    print(f"\n1. Submitting Job to {args.server}...")
    print(f"   Config: frames={args.frames}, steps={args.steps} (fast 1/4 quality), context_size={args.context} (native 1.1 window), overlap={args.overlap}")
    uploaded_img = upload_file(args.server, args.image)
    uploaded_vid = upload_file(args.server, args.video)

    wf = build_workflow(uploaded_img, uploaded_vid, frame_cap=args.frames, steps=args.steps, cfg=args.cfg, noise_aug=args.noise_aug, context_size=args.context, context_overlap=args.overlap)
    pid = queue_workflow(args.server, wf)

    print(f"\n2. Monitoring rendering on M3 Max GPU...")
    monitor_progress_and_download(args.server, pid, args.out)
