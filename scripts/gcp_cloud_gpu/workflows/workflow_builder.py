#!/usr/bin/env python3
"""
Workflow Builder for ComfyUI Omni-Modal Video Generation.
Injects reference image, driving video, and audio track filenames and parameters
into the target ComfyUI API prompt JSON payload.
"""

import json
import os
from typing import Any, Dict, Optional


def build_omni_modal_prompt(
    template_path: str,
    image_filename: str,
    video_filename: str,
    audio_filename: Optional[str] = None,
    fps: int = 30,
    crf: int = 18,
    output_prefix: str = "Kanshu_OmniModal_Master",
    relative_motion: bool = True,
    flag_stitching: bool = True,
    flag_eye_retargeting: bool = True,
    flag_lip_retargeting: bool = True,
) -> Dict[str, Any]:
    """
    Loads workflow template and replaces placeholders with actual uploaded asset filenames.
    """
    if not os.path.exists(template_path):
        raise FileNotFoundError(f"Template not found at: {template_path}")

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

        # 3. Audio loader
        elif class_type in ("VHS_LoadAudio", "LoadAudio", "VHS_LoadAudioUpload"):
            if audio_filename:
                if "audio_file" in inputs:
                    inputs["audio_file"] = audio_filename
                else:
                    inputs["audio"] = audio_filename


        # 4. Omni-modal processor (LivePortrait / MiniMax)
        elif class_type in ("LivePortraitProcess", "OmniModalProcess", "MiniMaxH3Process"):
            inputs["stitching"] = flag_stitching
            inputs["relative_motion_mode"] = "relative" if relative_motion else "off"


        # 5. Output Video Combine
        elif class_type in ("VHS_VideoCombine", "SaveAnimatedWEBP", "SaveVideo"):
            if fps is not None:
                inputs["frame_rate"] = fps
            inputs["crf"] = crf
            inputs["filename_prefix"] = output_prefix
            if not audio_filename and "audio" in inputs:
                del inputs["audio"]

    return prompt_graph


if __name__ == "__main__":
    import sys
    base_dir = os.path.dirname(os.path.abspath(__file__))
    tmpl = os.path.join(base_dir, "omni_modal_h3_template.json")
    res = build_omni_modal_prompt(
        template_path=tmpl,
        image_filename="test_char.png",
        video_filename="test_motion.mp4",
        audio_filename="test_voice.wav",
    )
    print(json.dumps(res, indent=2))
