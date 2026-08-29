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

def build_anchored_v2v_graph(image_name, video_name, denoise=0.55, frames=25, steps=5, cfg=5.0):
    prompt = {
        # 1. Load Model (14B Q4 GGUF)
        "1": {
            "class_type": "UnetLoaderGGUF",
            "inputs": {
                "unet_name": "wan2.1-i2v-14b-480p-Q4_K_M.gguf"
            }
        },
        # 2. Load VAE
        "2": {
            "class_type": "VAELoader",
            "inputs": {
                "vae_name": "wan_2.1_vae.safetensors"
            }
        },
        # 3. Load Text Encoder
        "3": {
            "class_type": "CLIPLoader",
            "inputs": {
                "clip_name": "umt5_xxl_fp8_e4m3fn_scaled.safetensors",
                "type": "wan"
            }
        },
        # 4. Positive Text Prompt
        "4": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "clip": ["3", 0],
                "text": "A graceful Asian female host speaking directly to camera, natural expressive lip movement, synchronized speech, crisp eye gaze, fine skin pores, elegant studio lighting, 8k cinematic portrait"
            }
        },
        # 5. Negative Text Prompt
        "5": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "clip": ["3", 0],
                "text": "blurry, plastic skin, deformed teeth, unnatural mouth opening, distorted face, low quality, static, cartoon, jerky motion"
            }
        },
        # 6. Load Pristine Target Host Image (Visual Anchor)
        "6": {
            "class_type": "LoadImage",
            "inputs": {
                "image": image_name
            }
        },
        # 7. WanImageToVideo (Injects Host Visual Identity into Cross-Attention)
        "7": {
            "class_type": "WanImageToVideo",
            "inputs": {
                "positive": ["4", 0],
                "negative": ["5", 0],
                "vae": ["2", 0],
                "width": 480,
                "height": 832,
                "length": frames,
                "batch_size": 1,
                "start_image": ["6", 0]
            }
        },
        # 8. Load Speaking LivePortrait Video
        "8": {
            "class_type": "VHS_LoadVideo",
            "inputs": {
                "video": video_name,
                "force_rate": 16.0,
                "custom_width": 480,
                "custom_height": 832,
                "frame_load_cap": frames,
                "skip_first_frames": 0,
                "select_every_nth": 1
            }
        },
        # 9. Encode Speaking Video into Latents
        "9": {
            "class_type": "VAEEncode",
            "inputs": {
                "pixels": ["8", 0],
                "vae": ["2", 0]
            }
        },
        # 10. KSampler (Conditions on Host Cross-Attention + Denoises Speaking Video Latents)
        "10": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["1", 0],
                "positive": ["7", 0],
                "negative": ["7", 1],
                "latent_image": ["9", 0],
                "seed": 42,
                "steps": steps,
                "cfg": cfg,
                "sampler_name": "uni_pc",
                "scheduler": "simple",
                "denoise": denoise
            }
        },
        # 11. Decode Enhanced Video
        "11": {
            "class_type": "VAEDecode",
            "inputs": {
                "samples": ["10", 0],
                "vae": ["2", 0]
            }
        },
        # 12. Combine Video with Audio
        "12": {
            "class_type": "VHS_VideoCombine",
            "inputs": {
                "images": ["11", 0],
                "audio": ["8", 2],
                "frame_rate": 16.0,
                "loop_count": 0,
                "filename_prefix": "wan21_anchored_v2v_5steps",
                "format": "video/h264-mp4",
                "pingpong": False,
                "save_output": True
            }
        }
    }
    return prompt

def run_job(server_url, prompt_graph):
    payload = json.dumps({"prompt": prompt_graph}).encode("utf-8")
    req = urllib.request.Request(
        f"{server_url}/prompt",
        data=payload,
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        prompt_id = res.get("prompt_id")
        print(f"\n1. Queued Anchored Wan2.1 V2V workflow. Prompt ID: {prompt_id}")

    print("\n2. Enhancing Video on M3 Max GPU (5 steps)...")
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
                        print(f"Generated Video: {filename} in {subfolder}")
                        return True
                    else:
                        print("Outputs:", outputs)
                        return False
        except Exception as e:
            pass

        time.sleep(4)
        elapsed = int(time.time() - start_time)
        print(f"\rWan2.1 Anchored V2V Running... ({elapsed}s elapsed)", end="", flush=True)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--server", default="http://192.168.100.15:8188")
    parser.add_argument("--image", default="content/14_etymology_maodun/raw/target_host_2.jpeg")
    parser.add_argument("--video", default="content/14_etymology_maodun/avatar_fullhead_hair_motion_with_voice.mp4")
    parser.add_argument("--denoise", type=float, default=0.55)
    parser.add_argument("--frames", type=int, default=25)
    parser.add_argument("--steps", type=int, default=5)
    
    args = parser.parse_args()
    if not check_server(args.server):
        sys.exit(1)
        
    uploaded_image = upload_file(args.server, args.image)
    uploaded_video = upload_file(args.server, args.video)
    
    graph = build_anchored_v2v_graph(
        image_name=uploaded_image,
        video_name=uploaded_video,
        denoise=args.denoise,
        frames=args.frames,
        steps=args.steps
    )
    run_job(args.server, graph)
