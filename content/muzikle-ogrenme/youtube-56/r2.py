import json,subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor
jobs=[]
for pl in json.load(open('playlists.json',encoding='utf-8')):
    for s in pl['songs']:
        jobs.append((pl['slug'],s))
def run(j):
    slug,s=j; o=f"out/{s['id']}.mp4"; a=f"../{s['folder']}/audio.mp3"
    dur=subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",a]).decode().strip()
    if os.path.exists(o):
        try:
            v=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",o]).decode())
            if abs(v-float(dur))<2: return
        except Exception: pass
    subprocess.run(["ffmpeg","-y","-loop","1","-framerate","2","-i",f"covers/{slug}.png","-i",a,"-vf","scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,format=yuv420p","-c:v","libx264","-tune","stillimage","-preset","veryfast","-crf","28","-c:a","aac","-b:a","192k","-t",dur,o],check=True,capture_output=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(run,jobs))
