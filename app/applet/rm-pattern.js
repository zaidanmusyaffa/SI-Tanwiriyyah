const fs = require('fs');
['src/components/LoadingScreen.tsx', 'src/components/Layout.tsx', 'src/components/Login.tsx'].forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/backgroundImage:\s*`url\(\"[^\"]+\"\)`,\n?\s*backgroundSize:\s*\"[^\"]+\",?\n?/g, '');
  fs.writeFileSync(file, content);
});
