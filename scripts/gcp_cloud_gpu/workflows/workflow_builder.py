#!/usr/bin/env python3
"""
Workflow Builder for ComfyUI Omni-Modal Video Generation.
Injects reference image, driving video, audio track filenames, and dynamically
calculated parameters (frame count, dimensions, fps, steps) into the target
ComfyUI API prompt JSON payload.
"""

import json
import os
import subprocess
from typing import Any, Dict, Optional


def probe_media_duration_seconds(file_path: str) -> Optional[float]:
    """Probes media duration in seconds using ffprobe."""
    if not file_path or not os.path.exists(file_path):
        return None
    try:
        cmd = [
            "ffprobe", "-v", "quiet",
            "-show_entries", "format=duration",
            "-of", "csv=p=0",
            file_path
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, check=True)
        dur = float(res.stdout.strip())
        return dur
    except Exception:
        return None


def build_omni_modal_prompt(
    template_path: str,
    image_filename: str,
    video_filename: Optional[str] = None,
    audio_filename: Optional[str] = None,
    local_video_path: Optional[str] = None,
    local_audio_path: Optional[str] = None,
    fps: int = 24,
    crf: int = 18,
    steps: Optional[int] = None,
    width: Optional[int] = None,
    height: Optional[int] = None,
    frame_count: Optional[int] = None,
    output_prefix: str = "Kanshu_OmniModal_Master",
    relative_motion: bool = True,
    flag_stitching: bool = True,
) -> Dict[str, Any]:
    """
    Loads workflow template and replaces placeholders with actual uploaded asset filenames
    and dynamically calibrated frame count / dimensions.
    """
    if not os.path.exists(template_path):
        raise FileNotFoundError(f"Template not found at: {template_path}")

    # Target FPS (default to 24 for H3 diffusion video)
    target_fps = fps if fps is not None else 24

    # Determine dynamic frame count from media duration if not explicitly passed
    if frame_count is None:
        duration = None
        if local_audio_path:
            duration = probe_media_duration_seconds(local_audio_path)
        if duration is None and local_video_path:
            duration = probe_media_duration_seconds(local_video_path)
        
        if duration is not None:
            # Round to nearest frame at target fps
            frame_count = max(1, round(duration * target_fps))

    with open(template_path, "r", encoding="utf-8") as f:
        prompt_graph = json.load(f)

    # Locate and configure nodes
    for node_id, node_data in prompt_graph.items():
        class_type = node_data.get("class_type", "")
        inputs = node_data.get("inputs", {})

        # 1. Image loader
        if class_type == "LoadImage":
            inputs["image"] = image_filename

        # 2. Driving video loader
        elif class_type in ("VHS_LoadVideo", "LoadVideo", "VHS_LoadVideoPath"):
            if video_filename:
                inputs["video"] = video_filename
            if fps is not None and "force_rate" in inputs:
                inputs["force_rate"] = fps
            if frame_count is not None and "frame_load_cap" in inputs:
                inputs["frame_load_cap"] = frame_count

        # 3. Audio loader
        elif class_type in ("VHS_LoadAudio", "LoadAudio", "VHS_LoadAudioUpload"):
            if audio_filename:
                if "audio_file" in inputs:
                    inputs["audio_file"] = audio_filename
                else:
                    inputs["audio"] = audio_filename

        # 4. MiniMax H3 Reference Conditioning
        elif class_type == "MiniMaxH3ReferenceToVideo":
            if frame_count is not None:
                inputs["length"] = frame_count
            if width is not None:
                inputs["width"] = width
            if height is not None:
                inputs["height"] = height

        # 5. KSampler / Denoising Steps
        elif "KSampler" in class_type or class_type in ("KSampler", "KSamplerAdvanced"):
            if steps is not None:
                inputs["steps"] = steps

        # 6. LivePortrait / Omni-modal processor
        elif class_type in ("LivePortraitProcess", "OmniModalProcess", "MiniMaxH3Process"):
            inputs["stitching"] = flag_stitching
            inputs["relative_motion_mode"] = "relative" if relative_motion else "off"

        # 7. Output Video Combine
        elif class_type in ("VHS_VideoCombine", "SaveAnimatedWEBP", "SaveVideo"):
            if fps is not None:
                inputs["frame_rate"] = fps
            inputs["crf"] = crf
            inputs["filename_prefix"] = output_prefix
            if not audio_filename and "audio" in inputs:
                del inputs["audio"]

    return prompt_graph


if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    tmpl = os.path.join(base_dir, "minimax_h3_prompt_manual_template.json")
    res = build_omni_modal_prompt(
        template_path=tmpl,
        image_filename="test_char.png",
        video_filename="test_motion.mp4",
        audio_filename="test_voice.wav",
        frame_count=145,
        steps=20,
    )
    print("Node 20 length:", res["20"]["inputs"].get("length"))
    print("Node 11 frame_load_cap:", res["11"]["inputs"].get("frame_load_cap"))
    print("Node 30 steps:", res["30"]["inputs"].get("steps"))
