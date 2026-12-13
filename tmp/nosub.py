from pathlib import Path
p = Path("renderer/index.html")
s = p.read_text(encoding="utf-8").replace("\r\n", "\n")
for t in ["Comece algo novo do zero.", "Acesse uma nota do seu cofre.", "Sincronize suas notas entre dispositivos."]:
    line = '            <div class="welcome-row-sub">' + t + '</div>\n'
    assert line in s, t
    s = s.replace(line, "", 1)
p.write_text(s, encoding="utf-8")

c = Path("renderer/app.css")
css = c.read_text(encoding="utf-8").replace("\r\n", "\n")
old = ".welcome-row-title { margin-bottom: 4px; font-size: 20px; font-weight: 500; color: #f0ecdd; }\n.welcome-row-sub { font-size: 14.5px; color: #a3a496; }"
assert old in css
css = css.replace(old, ".welcome-row-title { font-size: 20px; font-weight: 500; color: #f0ecdd; }", 1)
c.write_text(css, encoding="utf-8")
print("ok")
