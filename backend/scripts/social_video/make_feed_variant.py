import sys
import numpy as np
from PIL import Image

src_path = sys.argv[1]
dst_path = sys.argv[2]

img = Image.open(src_path).convert('RGB')
arr = np.array(img)
h, w, _ = arr.shape
bg = arr[2, 2].astype(int)
bg_tuple = tuple(int(c) for c in bg)

def col_diffs(x):
    col = arr[:, x].astype(int)
    return np.abs(col - bg).sum(axis=1)

# Box bottom: scan several central columns, find last row (in a generous window)
# where fill differs from background.
box_bottom_candidates = []
for x in [150, 300, 500, 700, 900]:
    diffs = col_diffs(x)
    seg = [y for y in range(int(h*0.25), int(h*0.85)) if diffs[y] > 3]
    if seg:
        box_bottom_candidates.append(max(seg))
box_bottom = max(box_bottom_candidates)

# Footer top: full-row scan near the bottom of the image.
footer_top = None
for y in range(h - 1, int(h*0.85), -1):
    row = arr[y].astype(int)
    diffs = np.abs(row - bg).sum(axis=1)
    if (diffs > 3).sum() == 0 and footer_top is None:
        continue
footer_rows = []
for y in range(int(h*0.85), h):
    row = arr[y].astype(int)
    diffs = np.abs(row - bg).sum(axis=1)
    if (diffs > 3).any():
        footer_rows.append(y)
footer_top = min(footer_rows) if footer_rows else h - 60

top_cut = min(box_bottom + 2, h)
footer_cut = max(footer_top - 3, top_cut)

top_part = arr[0:top_cut]
footer_part = arr[footer_cut:h]

gap = 30
gap_part = np.tile(np.array(bg_tuple, dtype=np.uint8), (gap, w, 1))

composed = np.concatenate([top_part, gap_part, footer_part], axis=0)
comp_h, comp_w, _ = composed.shape
print(f"box_bottom={box_bottom} footer_top={footer_top} top_cut={top_cut} footer_cut={footer_cut} composed={comp_w}x{comp_h}")

MAX_H = 1350
TARGET_W = 1080

comp_img = Image.fromarray(composed, 'RGB')

if comp_h > MAX_H:
    scale = MAX_H / comp_h
    new_w = max(1, round(comp_w * scale))
    new_h = MAX_H
    resized = comp_img.resize((new_w, new_h), Image.LANCZOS)
    canvas = Image.new('RGB', (TARGET_W, MAX_H), bg_tuple)
    x_off = (TARGET_W - new_w) // 2
    canvas.paste(resized, (x_off, 0))
    final_img = canvas
else:
    final_img = comp_img

final_img.save(dst_path)
print(f"saved {dst_path} size={final_img.size}")
