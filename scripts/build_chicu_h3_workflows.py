#!/usr/bin/env python3
import json
import os
import copy

TEMPLATE_PATH = "scripts/gcp_cloud_gpu/workflows/minimax_h3_prompt_manual_template.json"
OUT_DIR = "scripts/gcp_cloud_gpu/workflows/chicu"
os.makedirs(OUT_DIR, exist_ok=True)

with open(TEMPLATE_PATH, "r", encoding="utf-8") as f:
    base_template = json.load(f)

# Cut definitions for H3:
# Length in frames at 24fps = round(duration * 24)
cuts = [
    {
        "id": "cut1",
        "name": "chicu_cut1_maya",
        "image": "content/chicu_dialogue/keyframes/cut1_maya_keyframe.jpg",
        "audio": "content/chicu_dialogue/audio_32k/cut1_32k.wav",
        "frames": 117,  # 4.89s * 24
        "prompt": """subject_definitions:
<Subject 1> is the young woman in <Picture 1> with brown hair in high messy ponytail, wearing the cream cable-knit cardigan and pink-striped top (Maya).
<Audio 1> provides the voiceover speech and vocal phonemes.

summary:
[reference generation + urgent question hook] In the traditional warm teahouse from <Picture 1>, <Subject 1> (Maya) holds the dark Chinese vinegar bottle firmly in front of her chest below her chin, looking urgently into the camera with wide, shocked questioning eyes, speaking directly in perfect 1:1 synchronization with <Audio 1>.

retention_analysis:
<Picture 1> (Maya's face, high messy ponytail, hair strands, cream cable cardigan, pink striped shirt, Chinese dark vinegar bottle held in both hands, wooden tabletop, teahouse background with shelves and lanterns): fully_preserved.
<Audio 1> (Maya voiceover speech, phonemes, urgent high-energy inflection): fully_copy.

style_and_motion:
- Art Style: High-end 2D Japanese/Chinese anime cel animation, crisp clean ink contours, cel-shading.
- Lip Sync: <Subject 1> mouth opens and articulates speech accurately in 1:1 sync with <Audio 1>, delivering "佳佳！他要是出轨了！我真的必须喝醋吗？！".
- Motion: Urgent subtle forward head lean, natural eye blinks, expressive eyebrows, holding the bottle steadily in front of her chest.

overall_soundscape:
Clean room tone ambience under clear dialogue.

non_diegetic_music:
None."""
    },
    {
        "id": "cut2",
        "name": "chicu_cut2_jia",
        "image": "content/chicu_dialogue/keyframes/cut2_jia_keyframe.jpg",
        "audio": "content/chicu_dialogue/audio_32k/cut2_32k.wav",
        "frames": 60,  # 2.48s * 24
        "prompt": """subject_definitions:
<Subject 1> is the young woman in <Picture 1> with sleek chin-length black bob haircut, wearing the sage-green ribbed knit sweater (Jia).
<Audio 1> provides the voiceover speech and vocal phonemes.

summary:
[reference generation + deadpan scoff reaction] In the traditional teahouse from <Picture 1>, <Subject 1> (Jia) sits across the table, leaning forward slightly with her hands resting near her ceramic teacup, looking at the viewer with an amused, incredulous smirk, speaking in 1:1 sync with <Audio 1>.

retention_analysis:
<Picture 1> (Jia's face, sleek black bob, almond eyes, sage green sweater, ceramic teacup, wooden table, bamboo garden sliding door background): fully_preserved.
<Audio 1> (Jia voiceover speech, scoffing cadence): fully_copy.

style_and_motion:
- Art Style: High-end 2D Japanese/Chinese anime cel animation, crisp clean ink contours, cel-shading.
- Lip Sync: <Subject 1> mouth opens and articulates speech accurately in 1:1 sync with <Audio 1>, delivering "哈？！你在说什么胡话呀！".
- Motion: Playful eyebrow raise, slight head tilt with confident teasing smile, subtle natural breathing.

overall_soundscape:
Clean room tone ambience under clear dialogue.

non_diegetic_music:
None."""
    },
    {
        "id": "cut3",
        "name": "chicu_cut3_twoshot",
        "image": "content/chicu_dialogue/keyframes/cut3_twoshot_keyframe.jpg",
        "audio": "content/chicu_dialogue/audio_32k/cut3_32k.wav",
        "frames": 140,  # 5.84s * 24
        "prompt": """subject_definitions:
<Subject 1> is the young woman on the left with sleek black bob haircut, wearing the sage green sweater (Jia).
<Subject 2> is the young woman on the right with brown high messy ponytail, wearing the cream cardigan (Maya).
<Audio 1> provides the voiceover speech of <Subject 1> (Jia).

summary:
[two-shot dialogue sequence] In the teahouse from <Picture 1>, <Subject 1> (Jia on left) leans forward playfully gesturing with her index finger raised, explaining the lore directly to <Subject 2> (Maya on right). <Subject 2> (Maya) listens attentively with sheepish head nods.

retention_analysis:
<Picture 1> (two-shot composition, Jia on left, Maya on right, dark vinegar bottle in center, teacup, wooden table, bamboo garden on left, bookshelf on right, hanging lanterns): fully_preserved.
<Audio 1> (Jia voiceover speech, fast rhythmic explanation): fully_copy.

style_and_motion:
- Art Style: High-end 2D Japanese/Chinese anime cel animation, crisp clean ink contours, cel-shading.
- Speaker Focus: Only <Subject 1> (Jia on the left) speaks. Her mouth opens and moves in snappy 1:1 sync with <Audio 1>, delivering "“吃醋”是指嫉妒！唐朝宰相夫人的典故！可不是让你真喝！".
- Listener Motion: <Subject 2> (Maya on the right) does NOT speak; her mouth remains closed in a sheepish pout as she listens and blinks with gentle head nods.
- Action: <Subject 1> gestures playfully with her raised index finger and warm smiling eye contact.

overall_soundscape:
Clean room tone ambience under clear dialogue.

non_diegetic_music:
None."""
    },
    {
        "id": "cut4",
        "name": "chicu_cut4_maya",
        "image": "content/chicu_dialogue/keyframes/cut4_maya_keyframe.jpg",
        "audio": "content/chicu_dialogue/audio_32k/cut4_32k.wav",
        "frames": 123,  # 5.12s * 24
        "prompt": """subject_definitions:
<Subject 1> is the young woman in <Picture 1> with brown hair in high messy ponytail, wearing the cream cable-knit cardigan and pink-striped top (Maya).
<Audio 1> provides the voiceover speech and vocal phonemes.

summary:
[reference generation + sudden shock spotting] In the teahouse from <Picture 1>, <Subject 1> (Maya) sits in 3/4 profile looking across the room in sudden comedic shock, eyes wide, cheeks flushed red, articulating her startled exclamation in 1:1 sync with <Audio 1>.

retention_analysis:
<Picture 1> (Maya 3/4 profile, high ponytail, flushed cheeks, cream cardigan, wooden table, teahouse interior and garden door): fully_preserved.
<Audio 1> (Maya voiceover speech, high-pitched shock inflection): fully_copy.

style_and_motion:
- Art Style: High-end 2D Japanese/Chinese anime cel animation, crisp clean ink contours, cel-shading.
- Lip Sync: <Subject 1> mouth opens and articulates speech accurately in 1:1 sync with <Audio 1>, delivering "咦？！他！他居然在跟别的女生聊天？！".
- Motion: Startled eye dilation, sudden slight head recoil, dynamic anime blush, natural breathing.

overall_soundscape:
Clean room tone ambience under clear dialogue.

non_diegetic_music:
None."""
    },
    {
        "id": "cut5",
        "name": "chicu_cut5_maya",
        "image": "content/chicu_dialogue/keyframes/cut5_maya_keyframe.jpg",
        "audio": "content/chicu_dialogue/audio_32k/cut5_32k.wav",
        "frames": 128,  # 5.36s * 24
        "prompt": """subject_definitions:
<Subject 1> is the young woman in <Picture 1> with brown hair in high messy ponytail, wearing the cream cable cardigan (Maya).
<Subject 2> is the character whose hands in sage green sweater sleeves reach in from the bottom foreground (Jia).
<Audio 1> provides the voiceover speech of <Subject 1> (Maya).

summary:
[reference generation + heroic battle cry climax] In the teahouse from <Picture 1>, <Subject 1> (Maya) holds the dark vinegar bottle firmly in front of her chest, shouting her heroic battle cry with fiery anime determination. In the foreground, <Subject 2>'s hands reach frantically across the table trying to stop her.

retention_analysis:
<Picture 1> (Maya frontal view, fierce determined expression, flushed cheeks, cream cardigan, dark vinegar bottle in both hands, Jia's hands in sage green sleeves in foreground, teahouse background): fully_preserved.
<Audio 1> (Maya voiceover speech, energetic battle cry delivery): fully_copy.

style_and_motion:
- Art Style: High-end 2D Japanese/Chinese anime cel animation, crisp clean ink contours, cel-shading.
- Lip Sync: <Subject 1> (Maya) mouth opens wide and articulates speech heroically in 1:1 sync with <Audio 1>, delivering "吨、吨、吨！我今天就要把这瓶醋全吃了！".
- Motion: Intense determined gaze, slight assertive forward lean, holding the bottle firmly upright while shouting.

overall_soundscape:
Clean room tone ambience under clear dialogue.

non_diegetic_music:
None."""
    }
]

for c in cuts:
    wf = copy.deepcopy(base_template)
    # Node 20 is MiniMaxH3ReferenceToVideo
    if "20" in wf and "inputs" in wf["20"]:
        wf["20"]["inputs"]["prompt"] = c["prompt"]
        wf["20"]["inputs"]["length"] = c["frames"]
        wf["20"]["inputs"]["width"] = 720
        wf["20"]["inputs"]["height"] = 1280
    
    out_path = os.path.join(OUT_DIR, f"{c['id']}_workflow.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(wf, f, indent=2, ensure_ascii=False)
    print(f"Generated workflow: {out_path} (length={c['frames']} frames)")

print("All 5 H3 workflow JSONs successfully created!")
