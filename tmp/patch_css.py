import re
from pathlib import Path

root = Path(r"C:\Users\eduardo\Desktop\temp\estudo-app")
css = (root / "renderer" / "app.css").read_text(encoding="utf-8")
new = (root / "tmp" / "welcome.css").read_text(encoding="utf-8")

start = css.index("/* ---------- tela inicial ---------- */")
end = css.index("/* cabeçalho dos filtros e botão de nova tag */")
css = css[:start] + new + "\n" + css[end:]
(root / "renderer" / "app.css").write_text(css, encoding="utf-8")
print("ok")
