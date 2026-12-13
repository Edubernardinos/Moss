from pathlib import Path
p = Path("renderer/sphere.js")
s = p.read_text(encoding="utf-8").replace("\r\n", "\n")
s = s.replace("    onTagMenu: null,\n    hover: null,", "    onTagMenu: null,\n    onTagDelete: null,\n    hover: null,", 1)
s = s.replace("      state.onTagMenu = opts.onTagMenu;\n      state.chipsEl = opts.chips;", "      state.onTagMenu = opts.onTagMenu;\n      state.onTagDelete = opts.onTagDelete;\n      state.chipsEl = opts.chips;", 1)
s = s.replace("    state.onTagMenu = opts.onTagMenu;\n    state.chipsEl = opts.chips;", "    state.onTagMenu = opts.onTagMenu;\n    state.onTagDelete = opts.onTagDelete;\n    state.chipsEl = opts.chips;", 1)
p.write_text(s, encoding="utf-8")
print("ok")
