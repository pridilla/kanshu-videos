#!/Users/peterridilla/Documents/fun/kanshu/videos/scripts/gcp_cloud_gpu/.venv/bin/python
import asyncio
import json
import os
import subprocess
import sys
import time
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent.parent
sys.path.insert(0, str(SCRIPT_DIR))

from cloud_render_orchestrator import (
    ComfyUIClient,
    CostLedger,
    GCPManager,
    load_config,
    log_error,
    log_info,
    log_success,
    log_warn,
)

ASSETS_DIR = PROJECT_ROOT / "content/07_cyberpunk_chengyu/assets/curated_cyberpunk_9_16"
RENDERS_DIR = PROJECT_ROOT / "content/07_cyberpunk_chengyu/renders_h3"
RENDERS_DIR.mkdir(parents=True, exist_ok=True)
WORKFLOW_TEMPLATE = SCRIPT_DIR / "workflows/cyberpunk_h3_l4_pure_i2v.json"

CUTS = [
    {
        "id": 1,
        "name": "Mong Kok 2049 Neon Canyon",
        "image": ASSETS_DIR / "01_mongkok_2049_canyon.jpg",
        "output": RENDERS_DIR / "h3_cut1_mongkok.mp4",
        "prompt": (
            "subject_definitions:\n"
            "<Subject 1> is the central street below, filled with wet reflective asphalt, walking pedestrians with umbrellas, and illuminated storefront stalls in <Picture 1>.\n"
            "<Subject 2> is the towering vertical canyon of high-rise apartment blocks flanked by glowing commercial LED billboards and neon signs in <Picture 1>.\n\n"
            "summary:\n"
            "[reference generation + kinetic FPV descent] A bustling cyberpunk city street at midnight in heavy drizzle. Beneath <Subject 2>, rain slicks the pavement of <Subject 1>, reflecting vibrant magenta and electric cyan light from the towering LED billboards. Pedestrians walk briskly along the sidewalks. The illuminated signs cast shimmering, undulating reflections across wet asphalt and shop awnings. The camera executes a smooth, high-altitude cinematic crane descent diving straight down through <Subject 2> toward the street level of <Subject 1>.\n\n"
            "retention_analysis:\n"
            "<Picture 1> (dense vertical apartment canyon, multi-tier neon billboards, wet street perspective, dark midnight blue sky, high-contrast cyan and magenta lighting): fully_preserved.\n\n"
            "style_and_motion:\n"
            "- Visual Style: Photorealistic 35mm anamorphic night cinematography, sharp textures, rich contrast with deep crushed blacks.\n"
            "- Physical Dynamics: Shimmering rain ripples on the pavement, drifting rain mist, glowing neon light flares reacting to camera movement.\n"
            "- Camera Movement: Cinematic downward FPV crane descent plunging steadily into the neon corridor, perfectly stable.\n\n"
            "overall_soundscape:\n"
            "Distant urban roar, rain patter on metal awnings, ambient city hum.\n\n"
            "non_diegetic_music:\n"
            "None."
        )
    },
    {
        "id": 2,
        "name": "Chongqing Qiansimen Purple Bridge",
        "image": ASSETS_DIR / "02_qiansimen_purple_bridge.jpg",
        "output": RENDERS_DIR / "h3_cut2_qiansimen.mp4",
        "prompt": (
            "subject_definitions:\n"
            "<Subject 1> is the soaring red-and-purple illuminated cable-stayed suspension bridge tower and multi-lane highway deck filled with vehicle traffic in <Picture 1>.\n"
            "<Subject 2> is the dark waters of the Jialing River below and the distant neon-lit skyscrapers of Chongqing on the far bank in <Picture 1>.\n\n"
            "summary:\n"
            "[reference generation + forward velocity push] A dramatic night view of the mega suspension bridge in Chongqing. White headlights and red taillights from hundreds of cars stream steadily across <Subject 1>, creating fluid light streaks over the bridge deck. Below the bridge, subtle dark river currents in <Subject 2> ripple with reflected neon hues. The purple architectural floodlights wash the suspension cables in an electric glow. The camera performs a fast, cinematic forward push-in tracking smoothly along the centerline toward the bridge tower of <Subject 1>.\n\n"
            "retention_analysis:\n"
            "<Picture 1> (triangular suspension bridge tower, purple and red cable lighting, vehicle traffic deck, dark river backdrop, distant high-rises): fully_preserved.\n\n"
            "style_and_motion:\n"
            "- Visual Style: Crisp 8k architectural night photography, deep blacks, high dynamic range highlights.\n"
            "- Physical Dynamics: Continuous forward motion of vehicle headlights and taillights, subtle water surface waves.\n"
            "- Camera Movement: Fast, steady forward dolly tracking shot rushing down the highway axis.\n\n"
            "overall_soundscape:\n"
            "Highway traffic hum, low-frequency bridge cable vibration, distant river wind.\n\n"
            "non_diegetic_music:\n"
            "None."
        )
    },
    {
        "id": 3,
        "name": "Shanghai Yan'an Electric Blue Highway",
        "image": ASSETS_DIR / "03_yanan_electric_blue_highway.jpg",
        "output": RENDERS_DIR / "h3_cut3_yanan.mp4",
        "prompt": (
            "subject_definitions:\n"
            "<Subject 1> is the illuminated underside of the elevated highway bridge glowing in intense neon cyan and cobalt blue in <Picture 1>.\n"
            "<Subject 2> is the dense stream of taxis and vehicles below moving along the multi-lane city thoroughfare in <Picture 1>.\n\n"
            "summary:\n"
            "[reference generation + tunnel warp dolly] A mesmerizing cyberpunk traffic corridor beneath Shanghai's elevated highway. The vibrant neon blue underpass ceiling of <Subject 1> casts an intense electric aura over the roadway. Vehicles in <Subject 2> stream at high velocity beneath the concrete pillars, their headlamps and taillamps blurring into red and white light ribbons against the asphalt. The camera executes a fast forward tracking motion directly down the traffic corridor beneath <Subject 1>.\n\n"
            "retention_analysis:\n"
            "<Picture 1> (electric blue illuminated bridge soffit, white concrete support pillars, traffic lanes, high-contrast cyan light wash): fully_preserved.\n\n"
            "style_and_motion:\n"
            "- Visual Style: Cyberpunk neon night photography, cinematic long-exposure light trails, deep shadows.\n"
            "- Physical Dynamics: Continuous high-speed streaming of car headlights and taillights, neon reflection shimmer on car windshields.\n"
            "- Camera Movement: Rapid, low-angle forward dolly push straight along the lane markings.\n\n"
            "overall_soundscape:\n"
            "Electric motor whines, rushing vehicle whooshes, ambient highway resonance.\n\n"
            "non_diegetic_music:\n"
            "None."
        )
    },
    {
        "id": 4,
        "name": "Blue Pulse Curved Flyover Orbit",
        "image": ASSETS_DIR / "04_blue_pulse_bridge_curves.jpg",
        "output": RENDERS_DIR / "h3_cut4_blue_pulse.mp4",
        "prompt": (
            "subject_definitions:\n"
            "<Subject 1> is the multi-level curving futuristic pedestrian flyover ramp glowing with electric blue neon strip lighting in <Picture 1>.\n"
            "<Subject 2> is the street-level intersection beneath with long-exposure red and white traffic light trails in <Picture 1>.\n\n"
            "summary:\n"
            "[reference generation + orbital curve tracking] An ultra-futuristic transit intersection at night. The sweeping curved architectural canopy of <Subject 1> pulses with continuous neon cyan illumination. At the street level in <Subject 2>, streams of rapid vehicle light trails streak across the intersection in long exposure ribbons. Pedestrians walk along the ground level. The camera performs a smooth, sweeping orbital pan curving dynamically to trace the arc of <Subject 1>.\n\n"
            "retention_analysis:\n"
            "<Picture 1> (sweeping blue neon pedestrian spiral ramp, glowing under-arch, red and blue traffic streaks on asphalt): fully_preserved.\n\n"
            "style_and_motion:\n"
            "- Visual Style: Futuristic architectural photography, saturated neon blues and reds, crisp geometric curves.\n"
            "- Physical Dynamics: Fluid movement of vehicular light streaks, soft glow bloom from neon LED tubes.\n"
            "- Camera Movement: Sweeping diagonal crane pan orbiting the structural curve of the flyover ramp.\n\n"
            "overall_soundscape:\n"
            "Subtle electric transformer buzz, distant night traffic hum.\n\n"
            "non_diegetic_music:\n"
            "None."
        )
    },
    {
        "id": 5,
        "name": "Rooftop Vertigo Skyscraper Abyss",
        "image": ASSETS_DIR / "05_rooftop_vertigo_skyline.jpg",
        "output": RENDERS_DIR / "h3_cut5_rooftop.mp4",
        "prompt": (
            "subject_definitions:\n"
            "<Subject 1> is the rooftop ledge and corner in the foreground overlooking the urban drop in <Picture 1>.\n"
            "<Subject 2> is the dense, dizzying abyss of illuminated skyscraper facades, neon signs, and vertical towers plunging down into the city floor in <Picture 1>.\n\n"
            "summary:\n"
            "[reference generation + vertigo tilt plunge] A vertigo-inducing rooftop viewpoint looking straight down into a neon-drenched metropolis. Far below <Subject 1>, commercial neon signs, glowing windows, and rooftop air-conditioning units across <Subject 2> flicker with intense urban energy. Tiny vehicles crawl like microchips along the deep streets far below. A light mist drifts through the skyscraper canyon. The camera executes a slow, chilling tilt-down forward plunge from <Subject 1> gazing directly into the depth of <Subject 2>.\n\n"
            "retention_analysis:\n"
            "<Picture 1> (rooftop edge perspective, towering vertical density of illuminated windows, Coca-Cola and Chinese commercial signs, deep black night sky): fully_preserved.\n\n"
            "style_and_motion:\n"
            "- Visual Style: Gritty 35mm urban night photography, high micro-contrast, atmospheric depth.\n"
            "- Physical Dynamics: Drifting atmospheric smog and mist between towers, subtle blinking of aviation beacons on distant spires.\n"
            "- Camera Movement: Dramatic vertigo tilt-down and slow forward plunge over the building threshold.\n\n"
            "overall_soundscape:\n"
            "High-altitude wind shear, distant city rumble echoing up from the street canyon.\n\n"
            "non_diegetic_music:\n"
            "None."
        )
    }
]

def build_cut_graph(template_path: Path, image_name: str, prompt_text: str, output_prefix: str, frame_count: int = 36):
    with open(template_path, "r", encoding="utf-8") as f:
        graph = json.load(f)

    # Node 10: LoadImage
    if "10" in graph:
        graph["10"]["inputs"]["image"] = image_name

    # Node 4: Sigma Shift (12.0 for pure I2V dynamic motion)
    if "4" in graph:
        graph["4"]["inputs"]["shift_video"] = 12.0

    # Node 20: MiniMaxH3ReferenceToVideo
    if "20" in graph:
        graph["20"]["inputs"]["prompt"] = prompt_text
        graph["20"]["inputs"]["width"] = 480
        graph["20"]["inputs"]["height"] = 864
        graph["20"]["inputs"]["length"] = frame_count

    # Node 50: VHS_VideoCombine
    if "50" in graph:
        graph["50"]["inputs"]["filename_prefix"] = output_prefix
        graph["50"]["inputs"]["frame_rate"] = 24
        graph["50"]["inputs"]["crf"] = 18

    return graph

def main():
    total_start = time.time()
    config = load_config(str(SCRIPT_DIR / "config.yaml"))
    gcp = GCPManager(config)
    ledger = CostLedger(config)

    log_info("==================================================")
    log_info("🎬 Batch MiniMax H3 Cyberpunk Video Renderer (5 Cuts)")
    log_info(f"Target: A100 GPU ({config['gcp']['instance_name']}) in {config['gcp']['zone']}")
    log_info("==================================================")

    # Pre-flight budget check
    ledger.check_budget_or_abort(estimated_next_cost_usd=0.35)

    try:
        log_info("Booting GCP Spot VM instance...")
        if not gcp.start_instance():
            log_error("Could not boot Spot instance. Check quotas or GCP console.")
            sys.exit(1)

        log_info("Opening encrypted SSH port forwarding tunnel (8188:8188)...")
        gcp.open_ssh_tunnel(local_port=8188, remote_port=8188)

        client = ComfyUIClient(base_url="http://127.0.0.1:8188")
        if not client.wait_for_health(max_retries=60, interval=2.0):
            raise RuntimeError("ComfyUI server did not respond on localhost:8188.")

        completed_videos = []
        for i, cut in enumerate(CUTS, 1):
            log_info(f"\n--- [{i}/5] Rendering: {cut['name']} ---")
            img_path = str(cut["image"].resolve())
            if not os.path.exists(img_path):
                log_error(f"Image missing: {img_path}")
                continue

            log_info(f"Uploading image {cut['image'].name} to ComfyUI...")
            uploaded_name = client.upload_file(img_path)

            prefix = f"Cyberpunk_Cut{cut['id']}_H3"
            prompt_graph = build_cut_graph(
                template_path=WORKFLOW_TEMPLATE,
                image_name=uploaded_name,
                prompt_text=cut["prompt"],
                output_prefix=prefix,
                frame_count=36
            )

            log_info(f"Dispatched prompt graph to MiniMax H3 (36 frames / 1.5s @ 24fps)...")
            raw_mp4 = asyncio.run(client.execute_and_stream(prompt_graph, str(cut["output"].resolve())))
            log_success(f"✔ Completed {cut['name']} -> {raw_mp4}")
            completed_videos.append(raw_mp4)

        log_success(f"\n🎉 All {len(completed_videos)}/5 Cyberpunk H3 videos rendered successfully!")

    except Exception as e:
        log_error(f"Render pipeline failed: {str(e)}")
        raise
    finally:
        # Zero-waste shutdown
        log_info("Powering down Spot VM to guarantee zero-waste compute costs...")
        gcp.stop_instance()
        total_duration = time.time() - total_start
        # Record approximate cost (~$0.95/hr for A100 spot = ~$0.00026/sec)
        cost_usd = (total_duration / 3600.0) * 0.95
        ledger.record_render(
            cost_usd=cost_usd,
            duration_seconds=total_duration,
            output_file=str(RENDERS_DIR / "h3_batch_5cuts.mp4"),
            spot_vm=config["gcp"]["instance_name"]
        )

if __name__ == "__main__":
    main()
