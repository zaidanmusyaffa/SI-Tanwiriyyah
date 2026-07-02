const fs = require('fs');
let content = fs.readFileSync('src/components/Keuangan.tsx', 'utf8');

content = content.replace(/<table className="w-full text-sm text-left border-collapse">/g, '<table className="w-full text-sm text-left border-separate [border-spacing:0_0.75rem]">');
content = content.replace(/<thead className="text-xs text-slate-500\/70 uppercase bg-slate-50\/30 backdrop-blur-sm">/g, '<thead className="text-xs text-slate-500/70 uppercase bg-transparent">');

const targetTr = '<tr key={t.id} className="hover:bg-blue-50/40 transition-all duration-300 hover:shadow-[0_2px_10px_-3px_rgba(59,130,246,0.1)] group cursor-default">';
const newTr = '<tr key={t.id} className="bg-white/60 backdrop-blur-sm shadow-sm ring-1 ring-slate-100/80 hover:ring-[#1E3A8A]/20 transition-all duration-300 hover:shadow-md hover:shadow-[#1E3A8A]/10 hover:-translate-y-0.5 rounded-xl group cursor-default">';
content = content.replace(targetTr, newTr);

content = content.replace('<td className="px-6 py-4 text-slate-500">{new Date(t.createdAt?.toMillis', '<td className="px-6 py-4 text-slate-500 rounded-l-xl">{new Date(t.createdAt?.toMillis');

content = content.replace(
  /<td className=\{`px-6 py-4 font-semibold text-right \$\{t\.type === 'pemasukan' \? 'text-blue-600' : 'text-red-500'\}`\}/g,
  '<td className={`px-6 py-4 font-semibold text-right rounded-r-xl ${t.type === \\\'pemasukan\\\' ? \\\'text-blue-600\\\' : \\\'text-red-500\\\'}`}'
);

fs.writeFileSync('src/components/Keuangan.tsx', content);
