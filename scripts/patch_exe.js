/* aplica o icone build/icon.ico no Moss.exe gerado (o electron-builder nao
   consegue rodar o rcedit nesta maquina por falta de privilegio de symlink) */
const fs = require('fs');
const path = require('path');
const { NtExecutable, NtExecutableResource, Resource, Data } = require('resedit');

const exePath = path.join(__dirname, '..', 'dist', 'win-unpacked', 'Moss.exe');
const icoPath = path.join(__dirname, '..', 'build', 'icon.ico');

if (!fs.existsSync(exePath)) {
  console.error('Moss.exe nao encontrado em ' + exePath);
  process.exit(1);
}

const exe = NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
const res = NtExecutableResource.from(exe);
const iconFile = Data.IconFile.from(fs.readFileSync(icoPath));
const icons = iconFile.icons.map((i) => i.data);

Resource.IconGroupEntry.replaceIconsForResource(
  res.entries,
  1,
  1033,
  icons
);
res.outputResource(exe);
fs.writeFileSync(exePath, Buffer.from(exe.generate()));
console.log('icone aplicado em ' + exePath);
