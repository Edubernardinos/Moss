from pathlib import Path
p = Path("renderer/app.css")
css = p.read_text(encoding="utf-8").replace("\r\n", "\n")
old = ".welcome-btn {\n  min-width: 132px;\n  height: 50px;\n  padding: 0 28px;"
new = ".welcome-btn {\n  width: 160px;\n  min-width: 160px;\n  height: 50px;\n  padding: 0 20px;"
assert old in css
css = css.replace(old, new, 1)
css = css.replace(".welcome-btn.mod-sync { display: inline-flex; align-items: center; justify-content: center; gap: 9px; min-width: 156px; }",
                  ".welcome-btn.mod-sync { display: inline-flex; align-items: center; justify-content: center; gap: 9px; }", 1)
old2 = "#welcome .welcome-btn {\n  background: transparent !important;\n  border: 1px solid #4c523f !important;\n  color: #efe9d8 !important;\n  font-family: inherit !important;\n  font-size: 14px !important;\n  border-radius: 8px !important;\n  box-shadow: none !important;\n}"
new2 = "#welcome .welcome-btn {\n  width: 160px !important;\n  min-width: 160px !important;\n  padding: 0 20px !important;\n  background: transparent !important;\n  border: 1px solid #4c523f !important;\n  color: #efe9d8 !important;\n  font-family: inherit !important;\n  font-size: 14px !important;\n  border-radius: 8px !important;\n  box-shadow: none !important;\n}"
assert old2 in css
css = css.replace(old2, new2, 1)
p.write_text(css, encoding="utf-8")
print("ok")
