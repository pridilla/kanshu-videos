#!/usr/bin/env python3
import base64
import json
import os
import subprocess
import sys
import urllib.request
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = PROJECT_ROOT / "content" / "hot_water_dialogue"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
ENGINE_DIR = PROJECT_ROOT / "engine" / "public" / "hot_water"
ENGINE_DIR.mkdir(parents=True, exist_ok=True)
ART_DIR = Path("/Users/peterridilla/.gemini/antigravity/brain/47a83b38-bbb1-495e-990e-c74a246ccdd7")

env_path = os.path.expanduser('~/.env')
api_key = None
if os.path.exists(env_path):
    with open(env_path, 'r') as f:
        for line in f:
            if line.startswith('ELEVENLABS_API_KEY='):
                api_key = line.split('=', 1)[1].strip().strip('\"\'')
                break

if not api_key:
    api_key = os.environ.get('ELEVENLABS_API_KEY')

if not api_key:
    print("❌ Error: ELEVENLABS_API_KEY not found in ~/.env or environment")
    sys.exit(1)

# Voice Archetypes
VOICE_MAYA = "MBGgaJPW6debJHBqQsSJ"  # AImee
VOICE_JIA = "GSFvrPXzdN7bQvY4mEAd"   # Yuna

LINES = [
    {
        "id": "cut1_maya",
        "cut_num": 1,
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "prompt_text": "[sick anime girl, sharp sneeze, distressed feverish whimper, clutching head] 阿嚏！头好疼，我是不是感冒了？",
        "display_text": "阿嚏！头好疼，我是不是感冒了？",
        "english": "Achoo! My head hurts... did I catch a cold?",
        "stability": 0.25,
        "similarity_boost": 0.75,
        "style": 0.80,
        "speed": 1.0,
        "max_duration": 3.44
    },
    {
        "id": "cut2_jia",
        "cut_num": 2,
        "speaker": "Jia",
        "voice_id": VOICE_JIA,
        "prompt_text": "[loud commanding anime delivery, projecting voice with urgent dramatic authority] 快！趁热喝！多喝热水！",
        "display_text": "快！趁热喝！多喝热水！",
        "english": "Quick! Drink it while it's hot! Drink more hot water!",
        "stability": 0.35,
        "similarity_boost": 0.75,
        "style": 0.75,
        "speed": 1.0,
        "max_duration": 4.00,
        "add_sfx_mug_slam": True
    },
    {
        "id": "cut3_maya",
        "cut_num": 3,
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "prompt_text": "[bewildered anime girl, comedic disbelief shrug, high head voice, skeptical confusion] 可是，这里面连药都没有，就是开水啊！",
        "display_text": "可是，这里面连药都没有，就是开水啊！",
        "english": "Wait... there's not even medicine in this, it's just boiling water!",
        "stability": 0.30,
        "similarity_boost": 0.75,
        "style": 0.75,
        "speed": 0.95,
        "max_duration": 3.99
    },
    {
        "id": "cut4_jia",
        "cut_num": 4,
        "speaker": "Jia",
        "voice_id": VOICE_JIA,
        "prompt_text": "[sharp high head voice, rhythmic rapid-fire anime lecture, witty passionate breakdown] 头疼喝热水，胃疼喝热水，就算你失恋了，也必须喝热水！",
        "display_text": "头疼喝热水，胃疼喝热水，就算你失恋了，也必须喝热水！",
        "english": "Headache? Hot water. Stomach ache? Hot water. Even if you get dumped, DRINK HOT WATER!",
        "stability": 0.28,
        "similarity_boost": 0.75,
        "style": 0.80,
        "speed": 1.05,
        "max_duration": 6.00
    },
    {
        "id": "cut5_maya",
        "cut_num": 5,
        "speaker": "Maya",
        "voice_id": VOICE_MAYA,
        "prompt_text": "[deadpan anime delivery, flat skeptical tone, raised-eyebrow comedic realization] 所以，热水是魔法药水吗？",
        "display_text": "所以，热水是魔法药水吗？",
        "english": "So... hot water is a magic potion?",
        "stability": 0.35,
        "similarity_boost": 0.75,
        "style": 0.65,
        "speed": 0.95,
        "max_duration": 4.00
    }
]

def generate_line(item):
    line_id = item["id"]
    speaker = item["speaker"]
    voice_id = item["voice_id"]
    prompt_text = item["prompt_text"]
    
    print(f"🎙 Generating {line_id} ({speaker})...")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"
    payload = {
        "text": prompt_text,
        "model_id": "eleven_v3",
        "voice_settings": {
            "stability": item["stability"],
            "similarity_boost": item["similarity_boost"],
            "style": item["style"],
            "speed": item["speed"]
        }
    }
    
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json"
        },
        method='POST'
    )
    
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        
    audio_base64 = data.get("audio_base64")
    alignment = data.get("alignment")
    
    raw_mp3 = OUTPUT_DIR / f"{line_id}_raw.mp3"
    alignment_json = OUTPUT_DIR / f"{line_id}_alignment.json"
    
    if audio_base64:
        with open(raw_mp3, "wb") as f:
            f.write(base64.b64decode(audio_base64))
            
    if alignment:
        with open(alignment_json, "w", encoding="utf-8") as f:
            json.dump(alignment, f, ensure_ascii=False, indent=2)
            
    # Probe duration
    probe = subprocess.run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(raw_mp3)
    ], capture_output=True, text=True, check=True)
    dur = float(probe.stdout.strip())
    print(f"   Raw duration: {dur:.2f}s")
    
    final_audio = OUTPUT_DIR / f"{line_id}.mp3"
    max_dur = item["max_duration"]
    
    # If adding mug slam SFX for Cut 2
    if item.get("add_sfx_mug_slam"):
        print("   Adding ceramic mug table slam SFX...")
        slam_sfx = PROJECT_ROOT / "engine/public/sfx/sfx_tap_ceramic.mp3"
        table_sfx = PROJECT_ROOT / "content/moyu_dialogue/sfx_table_slap.mp3"
        
        # Mix dialogue with table slam impact at t=0.1s
        subprocess.run([
            "ffmpeg", "-y",
            "-i", str(raw_mp3),
            "-i", str(table_sfx),
            "-filter_complex", "[1:a]adelay=100|100,volume=1.3[slam];[0:a][slam]amix=inputs=2:duration=first:dropout_transition=0[out]",
            "-map", "[out]",
            "-c:a", "libmp3lame", "-q:a", "2",
            str(final_audio)
        ], check=True)
    else:
        # Standard copy
        subprocess.run(["cp", "-f", str(raw_mp3), str(final_audio)], check=True)
        
    # Check if tempo adjustment is needed to fit max_duration
    probe2 = subprocess.run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(final_audio)
    ], capture_output=True, text=True, check=True)
    dur2 = float(probe2.stdout.strip())
    
    if dur2 > max_dur:
        tempo = dur2 / (max_dur - 0.15)
        print(f"   Speeding up slightly ({dur2:.2f}s -> {max_dur - 0.15:.2f}s, tempo={tempo:.2f}) to fit cut container...")
        tmp_mp3 = OUTPUT_DIR / f"{line_id}_adjusted.mp3"
        subprocess.run([
            "ffmpeg", "-y",
            "-i", str(final_audio),
            "-filter:a", f"atempo={tempo:.3f}",
            str(tmp_mp3)
        ], check=True)
        subprocess.run(["mv", "-f", str(tmp_mp3), str(final_audio)], check=True)
        
    print(f"✔ Completed {final_audio.name}")
    return final_audio

def main():
    print("🚀 Generating fresh dialogue audio tracks for all 5 scenes...")
    for item in LINES:
        generate_line(item)
        
    print("\n🎬 Muxing newly generated audio tracks with locked video cuts...")
    cuts = [
        (1, "cut1_maya.mp3", "raw_veo31_fast_cut1.mp4", "veo31_fast_cut1_stepped_12fps.mp4", "cut1_video.mp4"),
        (2, "cut2_jia.mp3", "raw_veo31_fast_cut2.mp4", "veo31_fast_cut2_stepped_12fps.mp4", "cut2_video.mp4"),
        (3, "cut3_maya.mp3", "raw_veo31_fast_cut3.mp4", "veo31_fast_cut3_stepped_12fps.mp4", "cut3_video.mp4"),
        (4, "cut4_jia.mp3", "raw_veo31_fast_cut4.mp4", "veo31_fast_cut4_stepped_12fps.mp4", "cut4_video.mp4"),
        (5, "cut5_maya.mp3", "raw_veo31_fast_cut5.mp4", "veo31_fast_cut5_stepped_12fps.mp4", "cut5_video.mp4"),
    ]
    
    for cut_num, audio_name, raw_name, stepped_name, final_name in cuts:
        audio_path = OUTPUT_DIR / audio_name
        stepped_video = OUTPUT_DIR / "renders" / stepped_name
        final_video = OUTPUT_DIR / "renders" / f"cut{cut_num}_master_final.mp4"
        engine_video = ENGINE_DIR / final_name
        
        # Mux audio with stepped video
        subprocess.run([
            "ffmpeg", "-y",
            "-i", str(stepped_video),
            "-i", str(audio_path),
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "192k",
            "-shortest",
            str(final_video)
        ], check=True)
        
        # Copy to engine and artifacts
        subprocess.run(["cp", "-f", str(final_video), str(engine_video)], check=True)
        subprocess.run(["cp", "-f", str(final_video), str(ART_DIR / f"cut{cut_num}_master_final.mp4")], check=False)
        subprocess.run(["cp", "-f", str(audio_path), str(ART_DIR / f"cut{cut_num}_dialogue.mp3")], check=False)
        print(f"✔ Muxed and updated Cut {cut_num} -> {final_video.name}")
        
    print("\n🎞 Re-assembling full continuous episode master...")
    master_out = OUTPUT_DIR / "renders" / "hot_water_episode_master.mp4"
    subprocess.run([
        "ffmpeg", "-y",
        "-i", str(ENGINE_DIR / "cut1_video.mp4"),
        "-i", str(ENGINE_DIR / "cut2_video.mp4"),
        "-i", str(ENGINE_DIR / "cut3_video.mp4"),
        "-i", str(ENGINE_DIR / "cut4_video.mp4"),
        "-i", str(ENGINE_DIR / "cut5_video.mp4"),
        "-filter_complex", "[0:v][0:a][1:v][1:a][2:v][2:a][3:v][3:a][4:v][4:a]concat=n=5:v=1:a=1[v][a]",
        "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "24",
        "-c:a", "aac", "-ar", "48000", "-b:a", "192k",
        str(master_out)
    ], check=True)
    subprocess.run(["cp", "-f", str(master_out), str(ART_DIR / "hot_water_episode_master.mp4")], check=False)
    print(f"🎉 Episode master successfully re-assembled: {master_out}")

if __name__ == "__main__":
    main()
