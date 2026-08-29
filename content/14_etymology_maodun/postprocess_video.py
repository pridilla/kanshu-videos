import cv2
import numpy as np
import os
import ssl
ssl._create_default_https_context = ssl._create_unverified_context
import torch
from gfpgan import GFPGANer
from tqdm import tqdm
import subprocess

def enhance_video(input_video_path, audio_path, output_video_path, blend_weight=0.35):
    device = torch.device('mps' if torch.backends.mps.is_available() else 'cpu')
    print(f"Loading GFPGAN model on device: {device}...")
    
    # Initialize GFPGAN (v1.4 clean arch)
    restorer = GFPGANer(
        model_path='https://github.com/TencentARC/GFPGAN/releases/download/v1.3.0/GFPGANv1.4.pth',
        upscale=1,
        arch='clean',
        channel_multiplier=2,
        bg_upsampler=None,
        device=device
    )

    cap = cv2.VideoCapture(input_video_path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    temp_raw_enhanced = "content/14_etymology_maodun/raw/temp_gfpgan_enhanced.mp4"
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    out = cv2.VideoWriter(temp_raw_enhanced, fourcc, fps, (width, height))

    print(f"Processing {total_frames} frames with GFPGAN (blend weight={blend_weight})...")
    pbar = tqdm(total=total_frames, desc="Face Restoration")

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        # GFPGAN restore
        try:
            _, _, restored_face = restorer.enhance(frame, has_aligned=False, only_center_face=True, paste_back=True)
            # Alpha blend low weight restoration (0.35) to prevent plastic look while restoring pores/teeth
            blended = cv2.addWeighted(restored_face, blend_weight, frame, 1.0 - blend_weight, 0)
            out.write(blended)
        except Exception as e:
            out.write(frame)
            
        pbar.update(1)

    cap.release()
    out.release()
    pbar.close()

    print("Applying subtle camera sensor grain, micro-contrast grading, and muxing audio...")
    # FFmpeg filter: subtle unsharp + organic camera sensor grain (breaks plastic sheen)
    ffmpeg_cmd = [
        "ffmpeg", "-y",
        "-i", temp_raw_enhanced,
        "-i", audio_path,
        "-vf", "unsharp=5:5:0.4:5:5:0.0,noise=c0s=4:c1s=4:c2s=4:allf=t+u",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "128k",
        "-shortest",
        output_video_path
    ]
    subprocess.run(ffmpeg_cmd, check=True)
    if os.path.exists(temp_raw_enhanced):
        os.remove(temp_raw_enhanced)
    print(f"Enhanced video saved successfully to: {output_video_path}")

if __name__ == "__main__":
    in_video = "content/14_etymology_maodun/liveportrait_hook_2_dynamic_with_voice.mp4"
    audio = "content/14_etymology_maodun/raw/converted_host_voice_2.mp3"
    out_video = "content/14_etymology_maodun/liveportrait_hook_2_enhanced_film_graded.mp4"
    enhance_video(in_video, audio, out_video, blend_weight=0.35)
