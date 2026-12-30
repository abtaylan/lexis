#!/bin/bash
# Kapak + ses -> sessiz-gorsel video. Kullanim: bash render.sh   (covers/<slug>.png gerekir)
cd "$(dirname "$0")"; mkdir -p out
python3 - <<'P'
import json,subprocess,os
for pl in json.load(open('playlists.json',encoding='utf-8')):
    cv=f"covers/{pl['slug']}.png"
    if not os.path.exists(cv): print('kapak yok:',pl['slug']); continue
    for s in pl['songs']:
        o=f"out/{s['id']}.mp4"
        if os.path.exists(o): continue
        a=f"../{s['folder']}/audio.mp3"
        dur=subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",a]).decode().strip()
        subprocess.run(["ffmpeg","-y","-loop","1","-framerate","2","-i",cv,"-i",f"../{s['folder']}/audio.mp3","-vf","scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,format=yuv420p","-c:v","libx264","-tune","stillimage","-preset","veryfast","-crf","28","-c:a","aac","-b:a","192k","-t",dur,o],check=True,capture_output=True)
        print('ok',o)
P
