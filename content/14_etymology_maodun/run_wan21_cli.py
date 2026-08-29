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

def upload_file(server_url, file_path, subfolder="", overwrite=True):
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
        f"{server_url}/upload/image",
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

def build_wan_i2v_prompt_graph(model_name, image_name, prompt_text, negative_text, width=480, height=832, frames=49, steps=20, cfg=5.0):
    is_gguf = model_name.lower().endswith(".gguf")
    
    loader_node = {
        "class_type": "UnetLoaderGGUF" if is_gguf else "UNETLoader",
        "inputs": {
            "unet_name": model_name
        }
    }
    if not is_gguf:
        loader_node["inputs"]["weight_dtype"] = "default"

    prompt = {
        "1": loader_node,
        "2": {
            "class_type": "CLIPLoader",
            "inputs": {
                "clip_name": "umt5_xxl_fp8_e4m3fn_scaled.safetensors",
                "type": "wan"
            }
        },
        "3": {
            "class_type": "VAELoader",
            "inputs": {
                "vae_name": "wan_2.1_vae.safetensors"
            }
        },
        "4": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "text": prompt_text,
                "clip": ["2", 0]
            }
        },
        "5": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "text": negative_text,
                "clip": ["2", 0]
            }
        },
        "6": {
            "class_type": "LoadImage",
            "inputs": {
                "image": image_name
            }
        },
        "7": {
            "class_type": "WanImageToVideo",
            "inputs": {
                "positive": ["4", 0],
                "negative": ["5", 0],
                "vae": ["3", 0],
                "width": width,
                "height": height,
                "length": frames,
                "batch_size": 1,
                "start_image": ["6", 0]
            }
        },
        "8": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["1", 0],
                "positive": ["7", 0],
                "negative": ["7", 1],
                "latent_image": ["7", 2],
                "seed": int(time.time()),
                "steps": steps,
                "cfg": cfg,
                "sampler_name": "uni_pc",
                "scheduler": "simple",
                "denoise": 1.0
            }
        },
        "9": {
            "class_type": "VAEDecode",
            "inputs": {
                "samples": ["8", 0],
                "vae": ["3", 0]
            }
        },
        "10": {
            "class_type": "VHS_VideoCombine",
            "inputs": {
                "images": ["9", 0],
                "frame_rate": 16,
                "loop_count": 0,
                "filename_prefix": "wan21_i2v_14b_gguf",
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
        print(f"\nQueued Wan2.1 workflow. Prompt ID: {prompt_id}")

    print("\n2. Monitoring Wan2.1 rendering on M3 Max GPU...")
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
                        file_type = video_info.get("type", "output")
                        view_url = f"{server_url}/view?filename={filename}&subfolder={subfolder}&type={file_type}"
                        print(f"Downloading output video from {view_url} -> {output_path}...")
                        
                        os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
                        urllib.request.urlretrieve(view_url, output_path)
                        print(f"Saved completed Wan2.1 video to: {output_path}")
                        return True
                    else:
                        print("No video outputs found in job history.")
                        return False
        except Exception as e:
            pass

        time.sleep(3)
        elapsed = int(time.time() - start_time)
        print(f"\rGenerating video with Wan2.1 DiT (GGUF)... ({elapsed}s elapsed)", end="", flush=True)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--server", default="http://192.168.100.15:8188")
    parser.add_argument("--model", default="wan2.1-i2v-14b-480p-Q4_K_M.gguf")
    parser.add_argument("--image", default="content/14_etymology_maodun/raw/target_host_2.jpeg")
    parser.add_argument("--prompt", default="A graceful Asian female host in a minimalist black turtleneck, sitting in a warm aesthetic studio, looking at the camera, natural subtle posture change, gentle breathing, expressive eye contact, high fidelity cinematic lighting, 8k")
    parser.add_argument("--negative", default="low quality, blurry, distorted face, jerky motion, deformed limbs, cartoon, static image")
    parser.add_argument("--width", type=int, default=480)
    parser.add_argument("--height", type=int, default=832)
    parser.add_argument("--frames", type=int, default=49)
    parser.add_argument("--steps", type=int, default=20)
    parser.add_argument("--cfg", type=float, default=5.0)
    parser.add_argument("--out", default="content/14_etymology_maodun/wan21_14b_gguf_preview.mp4")
    
    args = parser.parse_args()
    if not check_server(args.server):
        sys.exit(1)
        
    uploaded_image = upload_file(args.server, args.image)
    graph = build_wan_i2v_prompt_graph(
        model_name=args.model,
        image_name=uploaded_image,
        prompt_text=args.prompt,
        negative_text=args.negative,
        width=args.width,
        height=args.height,
        frames=args.frames,
        steps=args.steps,
        cfg=args.cfg
    )
    run_job(args.server, graph, args.out)
