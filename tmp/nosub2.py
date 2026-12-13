from pathlib import Path
p = Path("renderer/index.html")
s = p.read_text(encoding="utf-8").replace("\r\n", "\n")
old = '        <p class="welcome-subtitle">Organize suas ideias, conecte seus estudos e<br>construa seu conhecimento.</p>\n'
assert old in s
s = s.replace(old, "", 1)
p.write_text(s, encoding="utf-8")

c = Path("renderer/app.css")
css = c.read_text(encoding="utf-8").replace("\r\n", "\n")
old2 = ".welcome-subtitle { margin: 0; font-size: 19px; line-height: 1.6; color: #b9b6a5; }\n"
assert old2 in css
css = css.replace(old2, "", 1)
css = css.replace("  margin: 24px 0 14px;\n  font-family: Georgia, 'Times New Roman', serif;", "  margin: 24px 0 0;\n  font-family: Georgia, 'Times New Roman', serif;", 1)
c.write_text(css, encoding="utf-8")
print("ok")
