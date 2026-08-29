import json
import urllib.request
import os

server = "http://192.168.100.15:8188"

# 1. Build S2V Graph
graph = {
    "1": {
        "class_type": "AudioEncoderLoader",
        "inputs": {
            "audio_encoder_name": "wav2vec2_large_english_fp16.safetensors"
        }
    },
    "2": {
        "class_type": "LoadAudio",
        "inputs": {
            "audio": "converted_host_voice_2.mp3"
        }
    },
    "3": {
        "class_type": "AudioEncoderEncode",
        "inputs": {
            "audio_encoder": ["1", 0],
            "audio": ["2", 0]
        }
    },
    "4": {
        "class_type": "UnetLoaderGGUF",
        "inputs": {
            "unet_name": "Wan2.2-S2V-14B-Q4_K_M.gguf"
        }
    },
    "5": {
        "class_type": "VAELoader",
        "inputs": {
            "vae_name": "wan_2.1_vae.safetensors"
        }
    },
    "6": {
        "class_type": "CLIPLoader",
        "inputs": {
            "clip_name": "umt5_xxl_fp8_e4m3fn_scaled.safetensors",
            "type": "wan"
        }
    },
    "7": {
        "class_type": "CLIPTextEncode",
        "inputs": {
            "clip": ["6", 0],
            "text": "A graceful Asian female host speaking directly to camera, natural expressive lip movement, synchronized speech, crisp eye gaze, fine skin pores, elegant studio lighting, 8k cinematic portrait"
        }
    },
    "8": {
        "class_type": "CLIPTextEncode",
        "inputs": {
            "clip": ["6", 0],
            "text": "blurry, plastic skin, deformed teeth, unnatural mouth opening, distorted face, low quality, static, cartoon, jerky motion"
        }
    },
    "9": {
        "class_type": "LoadImage",
        "inputs": {
            "image": "target_host_2.jpeg"
        }
    },
    "10": {
        "class_type": "WanSoundImageToVideo",
        "inputs": {
            "positive": ["7", 0],
            "negative": ["8", 0],
            "vae": ["5", 0],
            "width": 480,
            "height": 832,
            "length": 81,
            "batch_size": 1,
            "ref_image": ["9", 0],
            "audio_encoder_output": ["3", 0]
        }
    },
    "11": {
        "class_type": "KSampler",
        "inputs": {
            "model": ["4", 0],
            "positive": ["10", 0],
            "negative": ["10", 1],
            "latent_image": ["10", 2],
            "seed": 42,
            "steps": 5,
            "cfg": 5.0,
            "sampler_name": "uni_pc",
            "scheduler": "simple",
            "denoise": 1.0
        }
    },
    "12": {
        "class_type": "VAEDecode",
        "inputs": {
            "samples": ["11", 0],
            "vae": ["5", 0]
        }
    },
    "13": {
        "class_type": "VHS_VideoCombine",
        "inputs": {
            "images": ["12", 0],
            "audio": ["2", 0],
            "frame_rate": 16.0,
            "loop_count": 0,
            "filename_prefix": "wan22_s2v_pass1",
            "format": "video/h264-mp4",
            "pingpong": False,
            "save_output": True
        }
    }
}

payload = json.dumps({"prompt": graph}).encode("utf-8")
req = urllib.request.Request(f"{server}/prompt", data=payload, headers={"Content-Type": "application/json"})
try:
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        print("Successfully queued Wan2.2 S2V Prompt:", res)
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code, e.read().decode())
