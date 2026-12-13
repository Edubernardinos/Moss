(()=>{const el=document.getElementById("theme-slot");const t=el.textContent;const i=t.indexOf("nav-folder-title"); let out=""; let pos=0; while((pos=t.indexOf("nav-folder-title",pos))!==-1){ out+=t.slice(pos, pos+250)+"
---
"; pos+=15; if(out.length>4000) break;} return out;})()