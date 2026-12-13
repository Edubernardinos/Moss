from pathlib import Path
p = Path(r"C:\Users\eduardo\Desktop\temp\estudo-app\renderer\app.css")
css = p.read_text(encoding="utf-8")
rep = [
("  width: 26px;\n  height: 26px;\n  pointer-events: auto;\n  display: grid;\n  place-items: center;\n  cursor: pointer;\n  color: #3b3320;\n  border-radius: 6px !important;",
 "  width: 30px;\n  height: 27px;\n  pointer-events: auto;\n  display: grid;\n  place-items: center;\n  cursor: pointer;\n  color: #3b3320;\n  border-radius: 6px !important;"),
("  transition: transform 0.15s cubic-bezier(0.2, 0.9, 0.3, 1.3), filter 0.15s,", "  transition: transform 0.18s cubic-bezier(0.2, 0.9, 0.3, 1.3), filter 0.18s,"),
(".titlebar-button:hover { filter: brightness(1.12); transform: translateY(-2px) scale(1.06);",
 ".titlebar-button:hover { filter: brightness(1.12); transform: translateY(-2px) scale(1.1);"),
(".titlebar-button:active { filter: brightness(0.88); transform: translateY(1px) scale(0.9);",
 ".titlebar-button:active { filter: brightness(0.88); transform: translateY(1px) scale(0.92);"),
("  width: 12px;\n  height: 12px;\n  transition: transform 0.18s cubic-bezier(0.2, 0.9, 0.3, 1.3);",
 "  width: 13px;\n  height: 13px;\n  transition: transform 0.18s cubic-bezier(0.2, 0.9, 0.3, 1.3);"),
("body.welcome-open .titlebar-button {\n  width: 34px;\n  height: 30px;",
 "body.welcome-open .titlebar-button {\n  width: 36px;\n  height: 31px;"),
("body.welcome-open .titlebar-button:hover {\n  background: rgba(255, 255, 255, 0.09) !important;\n  transform: none;\n  filter: none;\n}",
 "body.welcome-open .titlebar-button:hover {\n  background: rgba(255, 255, 255, 0.09) !important;\n  transform: translateY(-2px) scale(1.1);\n  filter: none;\n}"),
("body.welcome-open .titlebar-button:active { transform: scale(0.92); filter: none; }",
 "body.welcome-open .titlebar-button:active { transform: translateY(1px) scale(0.92); filter: none; }"),
]
for a, b in rep:
    if a not in css:
        raise SystemExit("nao achei: " + a[:70])
    css = css.replace(a, b, 1)
p.write_text(css, encoding="utf-8")
print("ok")
