from pathlib import Path
p = Path("renderer/app.css")
css = p.read_text(encoding="utf-8").replace("\r\n", "\n")
old = ".welcome-mark svg { width: 72px; height: 72px; }"
new = ".welcome-mark img { width: 92px; height: 92px; object-fit: contain; display: block; }"
assert old in css
css = css.replace(old, new, 1)
p.write_text(css, encoding="utf-8")
print("ok")
