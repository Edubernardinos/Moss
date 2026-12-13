(()=>{const s=[...document.querySelectorAll("style")].map(x=>x.textContent).join("
"); const i=s.indexOf("tab-header-container"); return i>=0 ? s.slice(i-200,i+400) : "not found";})()