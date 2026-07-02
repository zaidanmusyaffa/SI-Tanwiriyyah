const fs = require('fs');
const file = 'src/components/Login.tsx';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(/emerald/g, 'blue');
content = content.replace(/Foundation App/g, 'App Management');
fs.writeFileSync(file, content);
console.log('Replaced successfully');
