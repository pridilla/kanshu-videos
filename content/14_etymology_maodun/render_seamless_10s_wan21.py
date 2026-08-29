import json
import os
import subprocess
import sys
import time
import urllib.request
import struct
import mimetypes
import socket

server = "http://192.168.100.15:8188"
liveportrait_video = "/Users/peterridilla/Documents/fun/kanshu/videos/content/14_etymology_maodun/liveportrait_full_10s/target_host_2--driving_video_2.mp4"
audio_path = "/Users/peterridilla/Documents/fun/kanshu/videos/content/14_etymology_maodun/raw/converted_host_voice_2.mp3"
chunks_dir = "/Users/peterridilla/Documents/fun/kanshu/videos/content/14_etymology_maodun/seamless_chunks"
final_master_60fps = "/Users/peterridilla/Documents/fun/kanshu/videos/content/14_etymology_maodun/avatar_wan21_seamless_60fps_master.mp4"

os.makedirs(chunks_dir, exist_ok=True)

print("=== Step 1: Extracting Frame-Matched Anchors ===")
anchor1_path = os.path.join(chunks_dir, "anchor1.png")
anchor2_path = os.path.join(chunks_dir, "anchor2.png")

# Extract frame 0 (at 30fps) for Part 1
subprocess.run(["ffmpeg", "-y", "-i", liveportrait_video, "-vf", "select=eq(n\\,0)", "-vframes", "1", anchor1_path], check=True)
# Extract frame 144 (which is at 4.8s / frame 77 at 16fps) for Part 2
subprocess.run(["ffmpeg", "-y", "-i", liveportrait_video, "-vf", "select=eq(n\\,144)", "-vframes", "1", anchor2_path], check=True)
print(f"Anchors created: {anchor1_path}, {anchor2_path}")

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

print("\n=== Step 2: Uploading Assets to ComfyUI ===")
up_vid = upload_file(server, liveportrait_video)
up_a1 = upload_file(server, anchor1_path)
up_a2 = upload_file(server, anchor2_path)

def build_graph(image_name, video_name, prefix, skip_frames=0, frames=81, denoise=0.50, steps=5):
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
        print(f"\rRendering {part_name} on GPU... ({elapsed}s elapsed)", end="", flush=True)

def download_raw(server_ip, server_port, filename, outpath):
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.connect((server_ip, server_port))
    req = f"GET /view?filename={filename}&type=output HTTP/1.1\r\nHost: {server_ip}:{server_port}\r\nConnection: close\r\n\r\n"
    s.sendall(req.encode("utf-8"))
    with open(outpath, "wb") as f:
        while True:
            chunk = s.recv(65536)
            if not chunk:
                break
            f.write(chunk)
    s.close()
    print(f"Downloaded {filename} -> {outpath} ({os.path.getsize(outpath)} bytes)")

def parse_mp4_track_perfect(data):
    avcc_pos = data.find(b'avcC')
    pos = avcc_pos + 4
    num_sps = data[pos+5] & 0x1F
    pos += 6
    sps_list = []
    for _ in range(num_sps):
        sps_len = struct.unpack('>H', data[pos:pos+2])[0]
        pos += 2
        sps_list.append(data[pos:pos+sps_len])
        pos += sps_len
    num_pps = data[pos]
    pos += 1
    pps_list = []
    for _ in range(num_pps):
        pps_len = struct.unpack('>H', data[pos:pos+2])[0]
        pos += 2
        pps_list.append(data[pos:pos+pps_len])
        pos += pps_len

    trak_pos = []
    idx = 0
    while True:
        idx = data.find(b'trak', idx)
        if idx == -1:
            break
        trak_pos.append(idx - 4)
        idx += 4

    for p in trak_pos:
        trak_size = struct.unpack('>I', data[p:p+4])[0]
        tdata = data[p:p+trak_size]
        hdlr = tdata.find(b'hdlr')
        if hdlr != -1 and tdata[hdlr+12:hdlr+16] == b'vide':
            stsz = tdata.find(b'stsz')
            pos = stsz + 8
            sample_size, num_samples = struct.unpack('>II', tdata[pos:pos+8])
            pos += 8
            sample_sizes = [struct.unpack('>I', tdata[pos+i*4:pos+(i+1)*4])[0] for i in range(num_samples)]
            
            stco = tdata.find(b'stco')
            pos = stco + 8
            num_chunks = struct.unpack('>I', tdata[pos:pos+4])[0]
            pos += 4
            chunk_offsets = [struct.unpack('>I', tdata[pos+i*4:pos+(i+1)*4])[0] for i in range(num_chunks)]
            
            samples = []
            cur_search_pos = 48
            for i, sz in enumerate(sample_sizes):
                if i == 0:
                    samples.append(data[48:48+sz])
                    cur_search_pos = 48 + sz
                elif i == 1:
                    samples.append(data[cur_search_pos:cur_search_pos+sz])
                    cur_search_pos += sz
                else:
                    target = struct.pack('>I', sz - 4)
                    idx = data.find(target, cur_search_pos)
                    if idx != -1 and idx < cur_search_pos + 1000:
                        samples.append(data[idx:idx+sz])
                        cur_search_pos = idx + sz
                    else:
                        c_idx = i - 1
                        off = chunk_offsets[c_idx] + 365
                        samples.append(data[off:off+sz])
                        cur_search_pos = off + sz
            
            return sps_list, pps_list, samples

def write_annexb(sps_list, pps_list, samples, out_path):
    with open(out_path, 'wb') as out:
        for sps in sps_list:
            out.write(b'\x00\x00\x00\x01' + sps)
        for pps in pps_list:
            out.write(b'\x00\x00\x00\x01' + pps)
        for s in samples:
            pos = 0
            while pos < len(s) - 4:
                nal_len = struct.unpack('>I', s[pos:pos+4])[0]
                if nal_len == 0 or pos + 4 + nal_len > len(s):
                    out.write(b'\x00\x00\x00\x01' + s[pos+4:])
                    break
                nal = s[pos+4:pos+4+nal_len]
                out.write(b'\x00\x00\x00\x01' + nal)
                pos += 4 + nal_len

print("\n=== Step 3: Rendering Pass 1 with Frame 0 Anchor (0.0s to 5.0s) ===")
g1 = build_graph(up_a1, up_vid, prefix="wan21_seamless_p1", skip_frames=0, frames=81, denoise=0.50)
file1 = run_chunk(server, g1, "Pass 1")

print("\n=== Step 4: Rendering Pass 2 with Frame 77 Anchor (5.0s to 10.0s) ===")
g2 = build_graph(up_a2, up_vid, prefix="wan21_seamless_p2", skip_frames=77, frames=81, denoise=0.50)
file2 = run_chunk(server, g2, "Pass 2")

print(f"\nPass 1: {file1} | Pass 2: {file2}")

print("\n=== Step 5: Downloading & Extracting Lossless Video Streams ===")
p1_raw = os.path.join(chunks_dir, "p1_raw.mp4")
p2_raw = os.path.join(chunks_dir, "p2_raw.mp4")
download_raw("192.168.100.15", 8188, file1, p1_raw)
download_raw("192.168.100.15", 8188, file2, p2_raw)

with open(p1_raw, "rb") as f:
    d1 = f.read()
with open(p2_raw, "rb") as f:
    d2 = f.read()

sps1, pps1, smp1 = parse_mp4_track_perfect(d1)
sps2, pps2, smp2 = parse_mp4_track_perfect(d2)

h264_1 = os.path.join(chunks_dir, "p1.h264")
h264_2 = os.path.join(chunks_dir, "p2.h264")
write_annexb(sps1, pps1, smp1, h264_1)
write_annexb(sps2, pps2, smp2, h264_2)

p1_mp4 = os.path.join(chunks_dir, "p1.mp4")
p2_mp4 = os.path.join(chunks_dir, "p2.mp4")
subprocess.run(["ffmpeg", "-y", "-r", "16", "-i", h264_1, "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", p1_mp4], check=True)
subprocess.run(["ffmpeg", "-y", "-r", "16", "-i", h264_2, "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", p2_mp4], check=True)

print("\n=== Step 6: Lossless Concatenation, 60 FPS Optical Flow & Audio Muxing ===")
concat_txt = os.path.join(chunks_dir, "concat.txt")
with open(concat_txt, "w") as f:
    f.write(f"file '{p1_mp4}'\nfile '{p2_mp4}'\n")

raw_16fps = os.path.join(chunks_dir, "assembled_16fps.mp4")
subprocess.run([
    "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_txt,
    "-i", audio_path, "-map", "0:v:0", "-map", "1:a:0",
    "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-c:a", "aac", "-b:a", "192k", "-shortest", raw_16fps
], check=True)

print("\n=== Step 7: Synthesizing Ultra-Fluid 60 FPS Master ===")
subprocess.run([
    "ffmpeg", "-y", "-i", raw_16fps,
    "-filter:v", "minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1",
    "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p",
    "-c:a", "copy", final_master_60fps
], check=True)

print(f"\n🎉 FULL SEAMLESS 10-SECOND 60 FPS MASTER READY: {final_master_60fps}")
