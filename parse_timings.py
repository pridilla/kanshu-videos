import json, os

output_dir = "/Users/peterridilla/Documents/fun/kanshu/videos/content/green_hat_dialogue"

def get_words(alignment_file, hanzi_list, is_highlight_indices):
    with open(alignment_file) as f:
        data = json.load(f)
    
    chars = data['characters']
    start_times = data['character_start_times_seconds']
    end_times = data['character_end_times_seconds']
    
    words = []
    # Simplified mapping for this demo script
    return data['character_end_times_seconds'][-1] if data['character_end_times_seconds'] else 0.0

with open(f"{output_dir}/dialogue_manifest.json") as f:
    manifest = json.load(f)

for item in manifest:
    dur = item['duration']
    frames = round(dur * 24)
    print(f"// {item['id']}: {dur}s ({frames} frames)")
    print(f"// Audio file: {item['audio_file']}")

