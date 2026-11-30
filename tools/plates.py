"""Build theme 'plates' from a reference mockup.

A plate is a horizontal slice of a mockup screen. Anything that shows live data
(scores, names, bar fills, the status bar) is removed with inpainting so the app can
draw the real values back on top at the same position.

Usage: python3 tools/plates.py tools/specs/<theme>.json
"""
import json, sys, os
import numpy as np, cv2
from PIL import Image, ImageFilter

spec = json.load(open(sys.argv[1]))
src = Image.open(spec['source']).convert('RGB')
out_dir = spec['out']; os.makedirs(out_dir, exist_ok=True)
manifest = {}

def mask_for(arr, box, mode, pad=2):
    x0, y0, x1, y1 = box
    m = np.zeros(arr.shape[:2], np.uint8)
    reg = arr[y0:y1, x0:x1].astype(int)
    lum = reg.mean(axis=2)
    if mode == 'box':
        sub = np.ones(lum.shape, bool)
    elif mode == 'dark':
        sub = lum < (np.median(lum) - 38)
    elif mode == 'light':
        sub = lum > (np.median(lum) + 38)
    elif mode == 'red':   # reddish/brown strokes (bar fills)
        r, g, b = reg[..., 0], reg[..., 1], reg[..., 2]
        sub = (r - g > 38) & (r - b > 38) & (lum < 175)
    elif mode == 'bright_red':  # vivid red strokes (gauge needles) without dark-red faces
        r, g, b = reg[..., 0], reg[..., 1], reg[..., 2]
        sub = (r > 165) & (r - g > 85) & (r - b > 70)
    elif mode == 'color':  # strongly saturated (e.g. orange fills)
        mx, mn = reg.max(axis=2), reg.min(axis=2)
        sub = (mx - mn) > 70
    else:
        raise ValueError(mode)
    m[y0:y1, x0:x1] = sub.astype(np.uint8) * 255
    if pad:
        m = cv2.dilate(m, np.ones((pad * 2 + 1, pad * 2 + 1), np.uint8))
        clip = np.zeros_like(m); clip[y0:y1, x0:x1] = 1; m = m * clip
    return m

def apply_ring(m, ring):
    """ring = [cx, cy, r0, r1] or [cx, cy, r0, r1, a0, a1] (degrees clockwise from 12 o'clock; may wrap)."""
    cx, cy, r0, r1 = ring[:4]
    yy, xx = np.mgrid[0:m.shape[0], 0:m.shape[1]]
    d = np.hypot(xx - cx, yy - cy)
    keep = (d >= r0) & (d <= r1)
    if len(ring) == 6:
        a0, a1 = ring[4], ring[5]
        th = (np.degrees(np.arctan2(xx - cx, -(yy - cy))) + 360) % 360
        keep &= ((th >= a0) | (th <= a1)) if a0 > a1 else ((th >= a0) & (th <= a1))
    return m * keep

for screen in spec['screens']:
    sx0, sy0, sx1, sy1 = screen['box']
    scr = np.asarray(src.crop((sx0, sy0, sx1, sy1)))[:, :, ::-1].copy()  # BGR
    for plate in screen['plates']:
        name = plate['name']; y0, y1 = plate['y']
        x0, x1 = plate.get('x', [0, scr.shape[1]])
        img = scr.copy()
        total = np.zeros(img.shape[:2], np.uint8)
        for e in plate.get('erase', []):
            if 'poly' in e:
                mk = np.zeros(img.shape[:2], np.uint8)
                cv2.fillPoly(mk, [np.array(e['poly'], np.int32)], 255)
                total |= mk
                continue
            mk = mask_for(img[:, :, ::-1], e['box'], e['mode'], e.get('pad', 2))
            if 'ring' in e: mk = apply_ring(mk, e['ring']).astype(np.uint8)
            total |= mk
        if total.any():
            img = cv2.inpaint(img, total, e.get('radius', 6) if plate.get('erase') else 6, cv2.INPAINT_TELEA)
        for c in plate.get('clone', []):   # copy a clean texture patch over a region
            (x0c, y0c, x1c, y1c), (sx, sy) = c['box'], c['from']
            img[y0c:y1c, x0c:x1c] = img[sy:sy + (y1c - y0c), sx:sx + (x1c - x0c)]
        crop = img[y0:y1, x0:x1]
        out_img = Image.fromarray(crop[:, :, ::-1])
        # Always ship at >=2x with a sharpening pass: the browser's own stretch is softer.
        k = plate.get('upscale', 2)
        out_img = out_img.resize((out_img.width * k, out_img.height * k), Image.LANCZOS)
        out_img = out_img.filter(ImageFilter.UnsharpMask(radius=1.2 * k / 2, percent=85 if k >= 3 else 60, threshold=2))
        out_img.save(f"{out_dir}/{name}.webp", quality=plate.get('q', 88))
        manifest[name] = {'w': int(x1 - x0), 'h': int(y1 - y0)}
        print(name, manifest[name])

json.dump(manifest, open(f"{out_dir}/manifest.json", 'w'), indent=1)
