const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src/pages/MITRE/components');
const files = fs.readdirSync(dir);

files.forEach(file => {
  if (file.endsWith('.tsx')) {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    content = content.replace(/\.\.\/\.\.\/\.\.\/\.\.\//g, '../../../');
    fs.writeFileSync(filePath, content);
  }
});

const indexFile = path.join(__dirname, 'src/pages/MITRE/index.tsx');
let indexContent = fs.readFileSync(indexFile, 'utf8');
indexContent = indexContent.replace('import type { MITREData } from "./types";', '');
fs.writeFileSync(indexFile, indexContent);
console.log("Imports fixed");
