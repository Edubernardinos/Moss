from pathlib import Path
p = Path(r"C:\Users\eduardo\Desktop\temp\estudo-app\renderer\app.css")
css = p.read_text(encoding="utf-8")
rep = [
("  height: 47px;\n  z-index: 60;", "  height: 47px;\n  z-index: 80;"),
(".welcome-row-icon svg { width: 30px; height: 30px; stroke: currentColor !important; }",
 ".welcome-row-icon svg { width: 30px; height: 30px; stroke: currentColor !important; stroke-width: 1.9 !important; }"),
("  color: #d3e4ab;\n  background: rgba(255, 255, 255, 0.05);", "  color: #dcebb8;\n  background: rgba(255, 255, 255, 0.05);"),
]
for a, b in rep:
    if a not in css:
        raise SystemExit("nao achei: " + a[:70])
    css = css.replace(a, b, 1)
p.write_text(css, encoding="utf-8")
print("ok")
