from pathlib import Path
p = Path(r"C:\Users\eduardo\Desktop\temp\estudo-app\renderer\app.css")
css = p.read_text(encoding="utf-8")
rep = [
("  border: 1px solid rgba(176, 196, 132, 0.5);", "  border: 1px solid rgba(176, 196, 132, 0.62);"),
(".welcome-hero { display: flex; flex-direction: column; align-items: center; text-align: center; margin-bottom: 44px; }",
 ".welcome-hero { display: flex; flex-direction: column; align-items: center; text-align: center; margin-bottom: 48px; }"),
("  background: rgba(26, 29, 22, 0.86);\n  border: 1px solid rgba(255, 255, 255, 0.09);",
 "  background: rgba(40, 43, 35, 0.82);\n  border: 1px solid rgba(255, 255, 255, 0.1);"),
("  gap: 26px;\n  padding: 21px 26px;\n  border-bottom: 1px solid rgba(255, 255, 255, 0.065);",
 "  gap: 26px;\n  padding: 23px 26px;\n  border-bottom: 1px solid rgba(255, 255, 255, 0.08);"),
("  color: #cfe0a8;\n  background: rgba(255, 255, 255, 0.028);\n  border: 1px solid rgba(255, 255, 255, 0.055);",
 "  color: #d3e4ab;\n  background: rgba(255, 255, 255, 0.05);\n  border: 1px solid rgba(255, 255, 255, 0.07);"),
(".welcome-lang-row { display: flex; align-items: center; gap: 26px; padding: 14px 26px 13px; }",
 ".welcome-lang-row { display: flex; align-items: center; gap: 26px; padding: 17px 26px 15px; }"),
("#welcome .welcome-panel { background: rgba(26, 29, 22, 0.86) !important; border-color: rgba(255, 255, 255, 0.09) !important; }",
 "#welcome .welcome-panel { background: rgba(40, 43, 35, 0.82) !important; border-color: rgba(255, 255, 255, 0.1) !important; }"),
]
for a, b in rep:
    if a not in css:
        raise SystemExit("nao achei: " + a[:70])
    css = css.replace(a, b, 1)
p.write_text(css, encoding="utf-8")
print("ok")
