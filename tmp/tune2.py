from pathlib import Path
p = Path(r"C:\Users\eduardo\Desktop\temp\estudo-app\renderer\app.css")
css = p.read_text(encoding="utf-8")
rep = [
("  overflow: auto;\n  font-family: var(--font-interface);\n}\n.welcome-inner {\n  width: min(980px, 92%);",
 "  overflow: auto;\n  font-family: 'Segoe UI', 'Inter', system-ui, sans-serif;\n}\n.welcome-inner {\n  width: min(1040px, 92%);"),
("  width: 112px;\n  height: 112px;\n  border-radius: 22px;",
 "  width: 120px;\n  height: 120px;\n  border-radius: 24px;"),
(".welcome-mark svg { width: 66px; height: 66px; }", ".welcome-mark svg { width: 72px; height: 72px; }"),
("  font-size: 62px;\n  font-weight: 500;", "  font-size: 64px;\n  font-weight: 500;"),
("  gap: 24px;\n  padding: 17px 24px;", "  gap: 26px;\n  padding: 21px 26px;"),
("  width: 62px;\n  height: 62px;\n  flex: 0 0 auto;\n  border-radius: 14px;", "  width: 66px;\n  height: 66px;\n  flex: 0 0 auto;\n  border-radius: 15px;"),
(".welcome-row-icon svg { width: 28px; height: 28px; stroke: currentColor !important; }", ".welcome-row-icon svg { width: 30px; height: 30px; stroke: currentColor !important; }"),
(".welcome-row-title { margin-bottom: 4px; font-size: 19px;", ".welcome-row-title { margin-bottom: 4px; font-size: 20px;"),
(".welcome-row-sub { font-size: 14px; color: #a3a496; }", ".welcome-row-sub { font-size: 14.5px; color: #a3a496; }"),
("  min-width: 108px;\n  height: 46px;\n  padding: 0 26px;", "  min-width: 132px;\n  height: 50px;\n  padding: 0 28px;"),
(".welcome-btn.mod-sync { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-width: 132px; }", ".welcome-btn.mod-sync { display: inline-flex; align-items: center; justify-content: center; gap: 9px; min-width: 156px; }"),
(".welcome-lang-row { display: flex; align-items: center; gap: 24px; padding: 14px 24px 13px; }", ".welcome-lang-row { display: flex; align-items: center; gap: 26px; padding: 14px 26px 13px; }"),
(".welcome-lang-icon { width: 62px; flex: 0 0 auto;", ".welcome-lang-icon { width: 66px; flex: 0 0 auto;"),
("  height: 46px;\n  appearance: none;", "  height: 50px;\n  appearance: none;"),
]
for a, b in rep:
    if a not in css:
        raise SystemExit("nao achei: " + a[:70])
    css = css.replace(a, b, 1)
p.write_text(css, encoding="utf-8")
print("ok")
