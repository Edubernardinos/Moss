from pathlib import Path
p = Path("renderer/app.css")
css = p.read_text(encoding="utf-8").replace("\r\n", "\n")
old = ".holo-chip.off { opacity: 0.4; }"
new = """.holo-chip.off { opacity: 0.4; }
.holo-chip.mod-tag { padding-right: 4px; }
.holo-chip-x {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  font-size: 11px;
  line-height: 1;
  color: #6b6b5b;
  opacity: 0.7;
}
.holo-chip-x:hover { background: rgba(139, 69, 67, 0.18); color: #8b4543; opacity: 1; }"""
assert old in css
css = css.replace(old, new, 1)
css = css.replace(".holo-filters-head {\n  flex: 0 0 auto;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 5px;\n}", ".holo-filters-head {\n  flex: 0 0 auto;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: flex-start;\n  padding-top: 1px;\n  gap: 5px;\n}", 1)
p.write_text(css, encoding="utf-8")
print("ok")
