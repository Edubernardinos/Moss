from collections import deque
from pathlib import Path
from PIL import Image, ImageFilter

root = Path(r"C:\Users\eduardo\Desktop\temp\estudo-app")
im = Image.open(root / "icon.png").convert("RGBA")
w, h = im.size
px = im.load()

# fundo branco conectado as bordas
bg = [[False] * w for _ in range(h)]
q = deque()
for x in range(w):
    for y in (0, h - 1):
        r, g, b, a = px[x, y]
        if min(r, g, b) >= 240:
            bg[y][x] = True
            q.append((x, y))
for y in range(h):
    for x in (0, w - 1):
        r, g, b, a = px[x, y]
        if min(r, g, b) >= 240 and not bg[y][x]:
            bg[y][x] = True
            q.append((x, y))
while q:
    x, y = q.popleft()
    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
        if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx]:
            r, g, b, a = px[nx, ny]
            if min(r, g, b) >= 240:
                bg[ny][nx] = True
                q.append((nx, ny))

for y in range(h):
    for x in range(w):
        if bg[y][x]:
            px[x, y] = (0, 0, 0, 0)

# suaviza so o contorno
alpha = im.getchannel("A").filter(ImageFilter.GaussianBlur(0.6))
im.putalpha(alpha)

im.thumbnail((512, 512), Image.LANCZOS)
out = root / "renderer" / "welcome-icon.png"
im.save(out)
print("ok", im.size)

# preview sobre o fundo escuro
prev = Image.new("RGBA", (im.width + 80, im.height + 80), (26, 29, 22, 255))
prev.alpha_composite(im, (40, 40))
prev.convert("RGB").save(root / "tmp" / "welcome_icon_prev.png")
