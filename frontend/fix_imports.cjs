const fs = require('fs');
const path = require('path');
const dir = 'src/pages/ThreatIntel/components';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));
for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace(/\.\.\/\.\.\/\.\.\/\.\.\/components/g, '../../../components');
  content = content.replace(/\.\.\/\.\.\/\.\.\/\.\.\/lib/g, '../../../lib');
  fs.writeFileSync(filePath, content);
}

const indexFile = 'src/pages/ThreatIntel/index.tsx';
let indexContent = fs.readFileSync(indexFile, 'utf8');
indexContent = indexContent.replace(
  /import \{ useThreatIntelData \} from "\.\/hooks\/useThreatIntelData";/,
  'import { useThreatIntelData } from "../../hooks/query";'
);
fs.writeFileSync(indexFile, indexContent);
