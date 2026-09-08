#!/usr/bin/env python3
import json
import os
import subprocess

def get_audio_duration(file_path):
    cmd = ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file_path]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    return float(res.stdout.strip())

def sec_to_frame(sec, fps=60):
    return int(round(sec * fps))

speed_factor = 1.35
align_path = "/Users/peterridilla/Documents/fun/kanshu/videos/engine/public/jiayou_voice_single_pass_alignment.json"
audio_path = "/Users/peterridilla/Documents/fun/kanshu/videos/engine/public/jiayou_voice_single_pass_fast.mp3"
out_dir = "/Users/peterridilla/Documents/fun/kanshu/videos/content/15_etymology_jiayou"
out_path = os.path.join(out_dir, "config.json")
os.makedirs(out_dir, exist_ok=True)

with open(align_path, 'r') as f:
    align = json.load(f)

chars = align.get('characters', [])
starts = align.get('character_start_times_seconds', [])
ends = align.get('character_end_times_seconds', [])

raw_words = []
current_chars = []
w_start = None
w_end = None

for c, s, e in zip(chars, starts, ends):
    if c in [' ', '\n', '\t']:
        if current_chars:
            w_str = ''.join(current_chars).strip()
            if w_str:
                raw_words.append({"word": w_str, "start": w_start, "end": w_end})
            current_chars = []
            w_start = None
            w_end = None
    else:
        if w_start is None:
            w_start = s
        w_end = e
        current_chars.append(c)

if current_chars:
    w_str = ''.join(current_chars).strip()
    if w_str:
        raw_words.append({"word": w_str, "start": w_start, "end": w_end})

words_alignment = [
    {
        "word": w["word"],
        "start": round(w["start"] / speed_factor, 3),
        "end": round(w["end"] / speed_factor, 3)
    }
    for w in raw_words
]

audio_dur = get_audio_duration(audio_path)
total_frames = sec_to_frame(audio_dur)

# Scene 1 ends at word 35 ("Let's" -> start: 12.79s -> frame 767)
s1_end_frame = sec_to_frame(words_alignment[35]['start'])

# In Scene 1:
# Word 14 "ADD" (5.30s -> frame 318)
add_oil_start = sec_to_frame(words_alignment[14]['start'])
add_oil_end = sec_to_frame(words_alignment[17]['end'])

# Scholars lamp mention: word 28-29 (10.59s - 11.32s)
lamp_mention_start = sec_to_frame(words_alignment[28]['start'])
lamp_mention_end = sec_to_frame(words_alignment[29]['end'])

# Scene 2 ends at word 69 ("Now" -> start: 24.64s -> frame 1478)
s2_end_frame = sec_to_frame(words_alignment[69]['start'])

# In Scene 2:
# 力 (muscle): word 41 ("On the left" 15.03s -> frame 902) to word 50 ("On the right" 17.74s -> frame 1064)
li_start = s1_end_frame
li_end = sec_to_frame(words_alignment[50]['start'])

# 口 (mouth): word 50 ("On the right" 17.74s) to word 59 ("Together" 20.39s -> frame 1224)
kou_start = li_end
kou_end = sec_to_frame(words_alignment[59]['start'])

# 加 (whole): frame 1224 to s2_end_frame
whole_jia_start = kou_end
whole_jia_end = s2_end_frame

# Scene 3 ends at word 104 ("Put" -> start: 36.45s -> frame 2187)
s3_end_frame = sec_to_frame(words_alignment[104]['start'])

# In Scene 3:
# 氵 (water): word 74 ("On the left" 26.66s -> frame 1599) to word 82 ("On the right" 29.14s -> frame 1748)
shui_start = s2_end_frame
shui_end = sec_to_frame(words_alignment[82]['start'])

# 由 (oil press): word 82 ("On the right" 29.14s) to word 92 ("Together" 32.07s -> frame 1924)
you_start = shui_end
you_end = sec_to_frame(words_alignment[92]['start'])

# 油 (whole): frame 1924 to s3_end_frame
whole_you_start = you_end
whole_you_end = s3_end_frame

# Scene 4: frame 2187 to total_frames (2557)
# Highlight switch at word 115 ("fuel" 40.89s -> frame 2454)
s4_highlight_switch = sec_to_frame(words_alignment[115]['start'])

config = {
    "character": "加油",
    "pinyin": "jiā yóu",
    "tone": 1,
    "meaning": "Go For It! / Add Oil!",
    "oracleBoneSymbol": "💪🔥",
    "radicals": [
        {
            "radical": "加 (jiā)",
            "pinyin": "jiā",
            "meaning": "Flexing muscle (力) + shouting mouth (口)",
            "role": "semantic"
        },
        {
            "radical": "油 (yóu)",
            "pinyin": "yóu",
            "meaning": "Flowing water (氵) + oil press container (由)",
            "role": "semantic"
        }
    ],
    "story": "In ancient China, night watchmen would pour oil into late-night scholars' lamps so their fire wouldn't die. 加 means shouting encouragement to add muscle strength, while 油 fuels the flame!",
    "exampleSentence": {
        "cn": "明天考试，大家加油！",
        "pinyin": "Míngtiān kǎoshì, dàjiā jiāyóu!",
        "en": "Tomorrow is the exam, everyone go for it!",
        "highlightWord": "加油"
    },
    "audioSrc": "jiayou_voice_single_pass_fast.mp3",
    "bgmAudioSrc": "chinese_lofi_bgm.mp3",
    "wordsAlignment": words_alignment,
    "screenTimestamps": {
        "screen1EndSec": words_alignment[35]['start'],
        "screen1EndFrame": s1_end_frame,
        "screen2EndSec": words_alignment[69]['start'],
        "screen2EndFrame": s2_end_frame,
        "screen3EndSec": words_alignment[104]['start'],
        "screen3EndFrame": s3_end_frame,
        "lessonTotalSec": audio_dur,
        "lessonTotalFrames": total_frames
    },
    "animationTimestamps": {
        "screen1": {
            "startFrame": 0,
            "endFrame": s1_end_frame,
            "clothMention": { "startFrame": add_oil_start, "endFrame": add_oil_end },
            "wallMention": { "startFrame": add_oil_start + 20, "endFrame": add_oil_end },
            "altarMention": { "startFrame": lamp_mention_start, "endFrame": lamp_mention_end },
            "muscleMention": { "startFrame": lamp_mention_start + 20, "endFrame": lamp_mention_end }
        },
        "screen2": {
            "startFrame": s1_end_frame,
            "endFrame": s2_end_frame,
            "topBang": { "startFrame": s1_end_frame, "endFrame": li_end },
            "bottomJin": { "startFrame": li_end, "endFrame": kou_end },
            "wholeBang": { "startFrame": kou_end, "endFrame": s2_end_frame }
        },
        "screen3": {
            "startFrame": s2_end_frame,
            "endFrame": s3_end_frame,
            "wholeZhuIntro": { "startFrame": s2_end_frame, "endFrame": shui_start },
            "leftQie": { "startFrame": s2_end_frame, "endFrame": you_start },
            "rightLi": { "startFrame": you_start, "endFrame": whole_you_start },
            "wholeZhuOutro": { "startFrame": whole_you_start, "endFrame": s3_end_frame }
        },
        "screen4": {
            "startFrame": s3_end_frame,
            "endFrame": total_frames,
            "bangHighlightEndFrame": s4_highlight_switch
        }
    },
    "lessonDurationInFrames": total_frames,
    "outroDurationInFrames": 0
}

with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(config, f, indent=2, ensure_ascii=False)

print(f"✅ Generated {out_path} with {len(words_alignment)} aligned words and {total_frames} frames ({audio_dur:.2f}s).")
