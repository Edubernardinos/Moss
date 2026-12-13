from pathlib import Path
p = Path(r"C:\Users\eduardo\Desktop\temp\estudo-app\renderer\app.css")
css = p.read_text(encoding="utf-8")
rep = [
("  width: min(780px, 100%);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  padding-top: 26px;",
 "  width: min(980px, 92%);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  padding-top: 34px;"),
(".welcome-hero { display: flex; flex-direction: column; align-items: center; text-align: center; margin-bottom: 34px; }",
 ".welcome-hero { display: flex; flex-direction: column; align-items: center; text-align: center; margin-bottom: 44px; }"),
("  width: 92px;\n  height: 92px;\n  border-radius: 18px;",
 "  width: 112px;\n  height: 112px;\n  border-radius: 22px;"),
(".welcome-mark svg { width: 58px; height: 58px; }",
 ".welcome-mark svg { width: 66px; height: 66px; }"),
("  margin: 20px 0 12px;\n  font-family: Georgia, 'Times New Roman', serif;\n  font-size: 54px;",
 "  margin: 24px 0 14px;\n  font-family: Georgia, 'Times New Roman', serif;\n  font-size: 62px;"),
(".welcome-subtitle { margin: 0; font-size: 17px; line-height: 1.6; color: #b9b6a5; }",
 ".welcome-subtitle { margin: 0; font-size: 19px; line-height: 1.6; color: #b9b6a5; }"),
("  gap: 22px;\n  padding: 15px 22px;",
 "  gap: 24px;\n  padding: 17px 24px;"),
("  width: 56px;\n  height: 56px;\n  flex: 0 0 auto;\n  border-radius: 13px;",
 "  width: 62px;\n  height: 62px;\n  flex: 0 0 auto;\n  border-radius: 14px;"),
(".welcome-row-icon svg { width: 26px; height: 26px; }",
 ".welcome-row-icon svg { width: 28px; height: 28px; stroke: currentColor !important; }"),
(".welcome-row-title { margin-bottom: 3px; font-size: 18px;",
 ".welcome-row-title { margin-bottom: 4px; font-size: 19px;"),
(".welcome-row-sub { font-size: 13.5px; color: #98998b; }",
 ".welcome-row-sub { font-size: 14px; color: #a3a496; }"),
("  min-width: 98px;\n  height: 41px;\n  padding: 0 22px;",
 "  min-width: 108px;\n  height: 46px;\n  padding: 0 26px;"),
(".welcome-btn.mod-sync svg { width: 17px; height: 17px; }",
 ".welcome-btn.mod-sync svg { width: 18px; height: 18px; stroke: currentColor !important; }"),
(".welcome-lang-row { display: flex; align-items: center; gap: 22px; padding: 13px 22px 12px; }",
 ".welcome-lang-row { display: flex; align-items: center; gap: 24px; padding: 14px 24px 13px; }"),
(".welcome-lang-icon { width: 56px; flex: 0 0 auto; display: grid; place-items: center; color: #c9c9bb; }",
 ".welcome-lang-icon { width: 62px; flex: 0 0 auto; display: grid; place-items: center; color: #c9c9bb; }"),
(".welcome-lang-icon svg { width: 24px; height: 24px; }",
 ".welcome-lang-icon svg { width: 26px; height: 26px; stroke: currentColor !important; }"),
("  height: 42px;\n  appearance: none;",
 "  height: 46px;\n  appearance: none;"),
("  width: 18px;\n  height: 18px;\n  color: #b9b6a5;",
 "  width: 18px;\n  height: 18px;\n  color: #b9b6a5;\n  stroke: currentColor !important;"),
("  background: rgba(26, 29, 22, 0.8);\n  border: 1px solid rgba(255, 255, 255, 0.08);\n  border-radius: 16px;",
 "  background: rgba(26, 29, 22, 0.86);\n  border: 1px solid rgba(255, 255, 255, 0.09);\n  border-radius: 18px;"),
("#welcome .welcome-panel { background: rgba(26, 29, 22, 0.8) !important; border-color: rgba(255, 255, 255, 0.08) !important; }",
 "#welcome .welcome-panel { background: rgba(26, 29, 22, 0.86) !important; border-color: rgba(255, 255, 255, 0.09) !important; }"),
]
for a, b in rep:
    if a not in css:
        raise SystemExit("nao achei: " + a[:60])
    css = css.replace(a, b, 1)
p.write_text(css, encoding="utf-8")
print("ok")
