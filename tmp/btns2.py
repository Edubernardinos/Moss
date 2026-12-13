import re
from pathlib import Path
p = Path(r"C:\Users\eduardo\Desktop\temp\estudo-app\renderer\app.css")
css = p.read_text(encoding="utf-8").replace("\r\n", "\n")
start = css.index(".titlebar-button {")
end = css.index(".titlebar-button.mod-maximize:hover svg { transform: scale(1.12); }") + len(".titlebar-button.mod-maximize:hover svg { transform: scale(1.12); }")
new = """.titlebar-button {
  width: 30px;
  height: 27px;
  pointer-events: auto;
  display: grid;
  place-items: center;
  cursor: pointer;
  color: #3b3320;
  border-radius: 6px !important;
  background: oklch(0.85 0.0254414 89.1397) !important;
  border: 1px solid oklch(0.2 0.0289114 129.601) !important;
  box-shadow:
    oklch(0.2 0.0381738 145.115 / 0.7) 2.12px 2.12px 0 0 inset,
    oklch(0.8 0.0381738 145.115 / 0.3) -2.12px -2.12px 0 0 inset !important;
  transition:
    transform 0.18s cubic-bezier(0.2, 0.9, 0.3, 1.3),
    filter 0.18s ease,
    box-shadow 0.18s ease,
    background 0.18s ease;
  will-change: transform, filter;
}
.titlebar-button:hover {
  filter: brightness(1.12);
  transform: translateY(-2px) scale(1.1);
  box-shadow:
    oklch(0.2 0.0381738 145.115 / 0.5) 3px 3px 0 0 inset,
    oklch(0.9 0.0381738 145.115 / 0.5) -3px -3px 0 0 inset !important;
}
.titlebar-button:active {
  filter: brightness(0.88);
  transform: translateY(1px) scale(0.92);
  box-shadow:
    oklch(0.2 0.0381738 145.115 / 0.9) 1px 1px 0 0 inset,
    oklch(0.8 0.0381738 145.115 / 0.2) -1px -1px 0 0 inset !important;
}
.titlebar-button.mod-close { color: #c05621; }
.titlebar-button.mod-close:hover { filter: brightness(1.15); }
.titlebar-button svg {
  pointer-events: none;
  width: 13px;
  height: 13px;
  transition: transform 0.18s cubic-bezier(0.2, 0.9, 0.3, 1.3);
}
.titlebar-button.mod-close:hover svg { transform: rotate(180deg) scale(1.08); }
.titlebar-button.mod-minimize:hover svg { transform: translateY(1.5px); }
.titlebar-button.mod-maximize:hover svg { transform: scale(1.12); }"""
css = css[:start] + new + css[end:]
css = css.replace("body.welcome-open .titlebar-button {\n  width: 34px;\n  height: 30px;", "body.welcome-open .titlebar-button {\n  width: 36px;\n  height: 31px;")
css = css.replace("body.welcome-open .titlebar-button:hover {\n  background: rgba(255, 255, 255, 0.09) !important;\n  transform: none;\n  filter: none;\n}", "body.welcome-open .titlebar-button:hover {\n  background: rgba(255, 255, 255, 0.09) !important;\n  transform: translateY(-2px) scale(1.1);\n  filter: none;\n}")
css = css.replace("body.welcome-open .titlebar-button:active { transform: scale(0.92); filter: none; }", "body.welcome-open .titlebar-button:active { transform: translateY(1px) scale(0.92); filter: none; }")
p.write_text(css, encoding="utf-8")
print("ok")
