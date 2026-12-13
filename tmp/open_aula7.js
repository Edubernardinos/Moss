(async () => {
  try {
    const f = app.vault.getAbstractFileByPath('Aulas/Aula 7.md') || app.vault.getFiles().find(x=>x.name==='Aula 7.md');
    if (f) { await app.workspace.getLeaf(false).openFile(f); return 'opened ' + f.path; }
    return 'not found';
  } catch (e) { return 'err ' + e.message; }
})()