var DEFS = ['BC – Borra de Cimento','CC – Cimentícia Não Colada','CD – Cimentícia Descamando','CF – Cimentícia Fora Posição','EM – Espessura Maior','EP – Engoliu Placa','FD – Falha Desmoldante','FE – Falha no Enchimento','FT – Falha no Traço','PA – Painel Amassado','PQ – Painel Quebrado','PT – Perfil Torto','QE – Quebra por Empilhadeira','TR – Trincado','PC – Placa Soltando Camadas','PP – Placa Presa na Bateria','PR – Perfil Rotacionado','PS – Perfil Solto'];
var LET = 'ABCDEFGHIJKLMNO';
var TC = ['#8fbdf0','#86d6a6','#c3a6f0','#f5c35c','#f29cc2','#7fd3da'];
var TBC = ['#1d5fa0','#1f7a48','#6a3fb0','#9a5f00','#a8336a','#127a85'];
// Fornecedores: lista usada enquanto o tipo não tiver nenhum cadastro em Admin › Fornecedores
// insumo do traço -> campo do fornecedor no traço
var INS_FORN = {cim:'fornCim', eps:'fornEps', sp:'fornSp', inc:'fornInc', fib:'fornFib'};
var FORN_TIPOS = [['cim','Cimento'],['eps','EPS'],['sp','Superplastificante'],['inc','Incorporador de ar'],['fib','Fibra'],['pla','Placa cimentícia']];
var FORN_PADRAO = {cim:['CSN','Nacional','Votorantim','Inter'], eps:['New Pop','King'], pla:['Infibra','Decorlit'], sp:[], inc:[], fib:[]};
function fornNomes(s, tipo){ var cad = (s.forns || []).filter(function(f){ return f.tipo === tipo; }); if (!cad.length) return FORN_PADRAO[tipo] || [];
  return cad.filter(function(f){ return f.ativo !== false && !f.excluido; }).map(function(f){ return f.nome; }).sort(function(x, y){ return x.localeCompare(y, 'pt-BR'); }); }
// quantos lançamentos usam o nome (traços para insumos; baterias para placa)
function fornUso(s, tipo, nome){ if (tipo === 'pla') return (s.ciclos || []).filter(function(c){ return c.forn === nome; }).length;
  var k = INS_FORN[tipo]; return (s.tracos || []).filter(function(t){ return t[k] === nome; }).length; }
// grava a lista padrão do tipo como cadastro (para poder editar/excluir um item dela)
function fornSemear(n, tipo){ n.forns = n.forns || []; if (n.forns.some(function(f){ return f.tipo === tipo; })) return;
  (FORN_PADRAO[tipo] || []).forEach(function(p, i){ n.forns.push({id:'f' + Date.now().toString(36) + i + Math.random().toString(36).slice(2, 5), tipo:tipo, nome:p, ativo:true, criado:hoje()}); }); }
function fornOpts(s, tipo, atual){ var l = fornNomes(s, tipo).slice(); if (atual && atual !== 'N/A' && l.indexOf(atual) < 0) l.unshift(atual); return [{v:'', l:'Selecione…'}].concat(l.map(function(x){ return {v:x, l:x}; })); }
var DIMS = [{k:'comp',l:'Comprimento',spec:'2994–3006',min:2994,max:3006},{k:'larg',l:'Largura',spec:'597,8–622,2',min:597.8,max:622.2},{k:'lin',l:'Linearidade',spec:'0–3',min:0,max:3},{k:'esp',l:'Espessura',spec:'88,5–91,5',min:88.5,max:91.5},{k:'esq',l:'Esquadro',spec:'0–3',min:0,max:3}];
var INS = [{k:'cim',l:'Cimento',u:'kg'},{k:'eps',l:'EPS',u:'kg'},{k:'agua',l:'Água',u:'L'},{k:'sp',l:'Superplastificante',u:'L'},{k:'inc',l:'Incorporador de ar',u:'L'},{k:'fib',l:'Fibra',u:'kg'}];
var DISPC = {'Refugo':['#fbe0e0','#c24141','#8f1f1f'],'Retrabalho':['#fdf0c2','#c99a06','#5c4000'],'Uso no estado':['#dbe8fb','#2f6fb3','#163e6e']};
var STEPS = {montagem:['Em montagem'], injecao:['Pronta p/ injeção','Em injeção'], vd:['Em cura','Em inspeção V/D','Etiquetas pendentes'], final:['Aguardando final']};
var CHIP = {'Em montagem':['#f2f5f9','#33475e'],'Pronta p/ injeção':['#e2edf9','#1d5fa0'],'Em injeção':['#e2edf9','#1d5fa0'],'Em cura':['#fbefd6','#7a5200'],'Em inspeção V/D':['#fbefd6','#7a5200'],'Etiquetas pendentes':['#dcf1ee','#1d6b60'],'Aguardando final':['#efe6fa','#5e3a99'],'Concluída':['#dff3e7','#1f6b43'],'Exportada':['#e6e9ed','#3d4a59']};
var USER = 'qualidade.t1';
var FAB_LOTE = '3'; // código da fábrica no lote do painel (FAB é o nome usado na exportação)
var SKUS = [{"id":"PNL000001","d":"3000X610X90MM SP","t":"SP","e":90},{"id":"PNL000002","d":"3000X610X90MM 2P","t":"2P","e":90},{"id":"PNL000003","d":"3000X610X90MM 2P ELETRICO 1T","t":"2P","e":90},{"id":"PNL000004","d":"3000X610X90MM 2P ELETRICO 3T","t":"2P","e":90},{"id":"PNL000005","d":"3000X610X120MM SP","t":"SP","e":120},{"id":"PNL000006","d":"3000X610X120MM 2P","t":"2P","e":120},{"id":"PNL000007","d":"3000X610X120MM 2P ELETRICO 1T","t":"2P","e":120},{"id":"PNL000008","d":"3000X610X120MM 2P ELETRICO 3T","t":"2P","e":120},{"id":"PNL000009","d":"3000X610X75MM 2P","t":"2P","e":75},{"id":"PNL000010","d":"3000X610X95MM 2P","t":"2P","e":95},{"id":"PNL000011","d":"3000X280X90MM SP TIPO L","t":"SPL","e":90},{"id":"PNL000012","d":"3000X280X90MM 2P TIPO L","t":"2PL","e":90},{"id":"PNL000013","d":"3000X280X120MM SP TIPO L","t":"SPL","e":120},{"id":"PNL000014","d":"3000X280X120MM 2P TIPO L","t":"2PL","e":120},{"id":"PNL000015","d":"2500X610X90MM SP","t":"SP","e":90},{"id":"PNL000016","d":"2500X610X90MM 2P","t":"2P","e":90},{"id":"PNL000017","d":"2500X610X120MM SP","t":"SP","e":120},{"id":"PNL000018","d":"2500X610X120MM 2P","t":"2P","e":120},{"id":"PNL000019","d":"2500X610X75MM 2P","t":"2P","e":75},{"id":"PNL000020","d":"1500X610X90MM 2P","t":"2P","e":90},{"id":"PNL000021","d":"1000X610X90MM SP","t":"SP","e":90},{"id":"PNL000022","d":"1000X610X90MM 2P","t":"2P","e":90},{"id":"PNL000023","d":"1000X610X120MM SP","t":"SP","e":120},{"id":"PNL000024","d":"1000X610X120MM 2P","t":"2P","e":120},{"id":"PNL000025","d":"1500X610X90MM SP","t":"SP","e":90},{"id":"PNL000026","d":"1930X280X90MM 2P TIPO L","t":"2PL","e":90},{"id":"PNL000027","d":"1500X610X75MM 2P","t":"2P","e":75},{"id":"PNL000028","d":"3000X280X90MM 2P TIPO T","t":"2P","e":90},{"id":"PNL000029","d":"500X610X90MM SP","t":"SP","e":90},{"id":"PNL000030","d":"500X610X90MM 2P","t":"2P","e":90},{"id":"PNL000031","d":"1500X610X120MM SP","t":"SP","e":120},{"id":"PNL000032","d":"2000X610X75MM 2P","t":"2P","e":75},{"id":"PNL000033","d":"1000X610X75MM 2P","t":"2P","e":75},{"id":"PNL000034","d":"2000X610X90MM SP","t":"SP","e":90},{"id":"PNL000035","d":"2600X610X75MM 2P","t":"2P","e":75},{"id":"PNL000036","d":"2600X610X90MM 2P","t":"2P","e":90},{"id":"PNL000037","d":"2600X610X120MM 2P","t":"2P","e":120},{"id":"PNL000038","d":"2600X610X120MM SP","t":"SP","e":120},{"id":"PNL000039","d":"2600X610X90MM SP","t":"SP","e":90},{"id":"PNL000041","d":"3000X610X90MM SP - RFG","t":"SP","e":90},{"id":"PNL000042","d":"3000X610X90MM 2P - RFG","t":"2P","e":90},{"id":"PNL000043","d":"1000X610X90MM 2P ELETRICO 3T","t":"2P","e":90},{"id":"PNL000047","d":"2500X280X90MM 2P TIPO L","t":"2PL","e":90},{"id":"PNL000048","d":"1100X610X90MM 2P ELETRICO 3T","t":"2P","e":90},{"id":"PNL000049","d":"2000X610X90MM 2P","t":"2P","e":90},{"id":"PNL000050","d":"1500X610X90MM 2P ELETRICO 3T","t":"2P","e":90},{"id":"PNL000051","d":"900X610X90MM 2P","t":"2P","e":90},{"id":"PNL000052","d":"700X610X90MM 2P","t":"2P","e":90},{"id":"PNL000053","d":"1800X610X90MM 2P","t":"2P","e":90},{"id":"PNL000054","d":"1500X610X90MM SP - RFG","t":"SP","e":90},{"id":"PNL000055","d":"1500X610X90MM 2P - RFG","t":"2P","e":90},{"id":"PNL000056","d":"2100X610X90MM 2P","t":"2P","e":90},{"id":"PNL000057","d":"2100X610X90MM SP","t":"SP","e":90}];
function qrMatrix(text){
  // QR versão 3, correção M, modo byte (até 42 caracteres)
  var N = 29, DC = 44, EC = 26, bytes = [];
  var u = unescape(encodeURIComponent(text)); for (var i = 0; i < u.length && i < 42; i++) bytes.push(u.charCodeAt(i));
  var bits = [], put = function(v, n){ for (var k = n - 1; k >= 0; k--) bits.push((v >> k) & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach(function(b){ put(b, 8); });
  for (var t = 0; t < 4 && bits.length < DC * 8; t++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  var data = []; for (i = 0; i < bits.length; i += 8) { var b = 0; for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; data.push(b); }
  for (var pd = 0; data.length < DC; pd++) data.push(pd % 2 ? 0x11 : 0xEC);
  var EXP = [], LOG = []; for (i = 0, b = 1; i < 255; i++) { EXP[i] = b; LOG[b] = i; b <<= 1; if (b & 256) b ^= 0x11d; }
  var mul = function(a, c){ return a && c ? EXP[(LOG[a] + LOG[c]) % 255] : 0; };
  var gen = [1]; for (i = 0; i < EC; i++) { var ng = []; for (k = 0; k <= gen.length; k++) ng[k] = (gen[k] || 0) ^ mul(gen[k - 1] || 0, EXP[i]); gen = ng; }
  var rem = data.slice(); for (i = 0; i < EC; i++) rem.push(0);
  for (i = 0; i < DC; i++) { var f = rem[i]; if (f) for (k = 0; k < gen.length; k++) rem[i + k] ^= mul(gen[k], f); }
  var cw = data.concat(rem.slice(DC));
  var m = [], fx = []; for (i = 0; i < N; i++) { m.push(new Array(N).fill(0)); fx.push(new Array(N).fill(false)); }
  var set = function(r, c, v){ m[r][c] = v ? 1 : 0; fx[r][c] = true; };
  var finder = function(r, c){ for (var y = -1; y <= 7; y++) for (var x = -1; x <= 7; x++) { var rr = r + y, cc = c + x; if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue; var on = y >= 0 && y <= 6 && x >= 0 && x <= 6 && (y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4)); set(rr, cc, on); } };
  finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
  for (i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (var y = -2; y <= 2; y++) for (var x = -2; x <= 2; x++) set(22 + y, 22 + x, Math.max(Math.abs(y), Math.abs(x)) !== 1);
  set(N - 8, 8, 1);
  for (i = 0; i < 9; i++) { if (!fx[8][i]) set(8, i, 0); if (!fx[i][8]) set(i, 8, 0); }
  for (i = 0; i < 8; i++) { set(8, N - 1 - i, 0); set(N - 1 - i, 8, fx[N - 1 - i][8] ? m[N - 1 - i][8] : 0); }
  set(N - 8, 8, 1);
  var bi = 0, total = cw.length * 8, up = true;
  for (var col = N - 1; col > 0; col -= 2) { if (col === 6) col--; for (var s = 0; s < N; s++) { var r = up ? N - 1 - s : s; for (var j = 0; j < 2; j++) { var c = col - j; if (fx[r][c]) continue; var bit = bi < total ? (cw[bi >> 3] >> (7 - (bi & 7))) & 1 : 0; bi++; if ((r + c) % 2 === 0) bit ^= 1; m[r][c] = bit; } } up = !up; }
  var fmt = 0 << 3 | 0, v = fmt << 10; for (i = 14; i >= 10; i--) if ((v >> i) & 1) v ^= 0x537 << (i - 10); var fb = ((fmt << 10) | v) ^ 0x5412;
  var fbit = function(k){ return (fb >> k) & 1; };
  for (i = 0; i <= 5; i++) m[8][i] = fbit(14 - i); m[8][7] = fbit(8); m[8][8] = fbit(7); m[7][8] = fbit(6);
  for (i = 9; i < 15; i++) m[14 - i][8] = fbit(14 - i);
  for (i = 0; i < 8; i++) m[N - 1 - i][8] = fbit(14 - i);
  for (i = 8; i < 15; i++) m[8][N - 15 + i] = fbit(14 - i);
  m[N - 8][8] = 1;
  return m;
}
function qrSrc(text){
  var m = qrMatrix(text), N = m.length, d = '';
  for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { if (!m[r][c]) continue; var w = 1; while (c + w < N && m[r][c + w]) w++; d += 'M' + (c + 4) + ' ' + (r + 4) + 'h' + w + 'v1h-' + w + 'z'; c += w - 1; }
  var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + (N + 8) + ' ' + (N + 8) + "' shape-rendering='crispEdges'><rect width='100%' height='100%' fill='#fff'/><path d='" + d + "' fill='#000'/></svg>";
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
function skuF(id){ return SKUS.find(function(k){ return k.id === id; }) || null; }
// Tabela de preços de venda (Tabela Unificada abr/2026, preço de tabela em R$/m², sem desconto)
var PRECO = {'3000x610x90 2P':275,'3000x610x90 SP':180,'3000x610x75 2P':259,'3000x610x120 2P':317,'3000x610x120 SP':207,'3000x610x95 2P':317,'3000x610x90 2P EL1T':305,'3000x610x90 2P EL3T':355,'3000x610x75 2P EL1T':289,'3000x610x75 2P EL3T':339,'3000x610x120 2P EL1T':347,'3000x610x120 2P EL3T':397,'3000x280x90 2P':358,'3000x280x90 SP':234,'3000x280x75 2P':337,'3000x280x120 2P':413,'3000x280x120 SP':270,'2500x610x90 2P':305,'2500x610x90 SP':210,'2500x610x75 2P':289,'2500x610x120 2P':347,'2500x610x120 SP':237};
var SKUI = {};
function skuInfo(id){ if (SKUI[id] !== undefined) return SKUI[id]; var k = skuF(id), r = null;
  if (k) { var m = /(\d+)X(\d+)X(\d+)MM/.exec(k.d), Lg = +m[1], W = +m[2], E = +m[3], t = k.t.indexOf('2P') === 0 ? '2P' : 'SP', el = /ELETRICO (\dT)/.exec(k.d), base = (Lg === 2500 ? 2500 : 3000) + 'x' + W + 'x' + E + ' ' + t, key = base + (el ? ' EL' + el[1] : '');
    r = {area:Lg * W / 1e6, preco:PRECO[key] || PRECO[base] || null, ref:PRECO[key] ? key : base}; }
  SKUI[id] = r; return r; }
function brl(x){ if (x === null || isNaN(x)) return '—'; var a = Math.abs(x), sg = x < 0 ? '-' : ''; if (a >= 1e6) return sg + 'R$ ' + (a / 1e6).toFixed(2).replace('.', ',') + ' mi'; if (a >= 1e4) return sg + 'R$ ' + (a / 1e3).toFixed(1).replace('.', ',') + ' mil'; return sg + 'R$ ' + Math.round(a).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function milhar(t){ return String(t === undefined || t === null ? '' : t).replace(/(^|[\s(])(\d{4,})(?![\dA-Za-z])/g, function(m, a, b){ return a + b.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }); }
function m2(x){ return milhar((Math.round(x * 10) / 10).toFixed(1).replace('.', ',')) + ' m²'; }
function espN(esp){ return parseInt(esp, 10); }
function palKinds(tipo){ return tipo === 'Híbrido' ? ['2P','SP','2P','SP'] : (tipo === '100% 2P' ? ['2P','2P','2P','2P'] : ['SP','SP','SP','SP']); }
function skuOpts(tipo, esp, p){ var e = espN(esp), base = palKinds(tipo)[p]; return SKUS.filter(function(k){ return k.e === e && (tipo === 'Híbrido' || k.t.indexOf(base) === 0); }); }
function skuDef(tipo, esp){ var e = espN(esp); return palKinds(tipo).map(function(b){ var a = SKUS.filter(function(k){ return k.e === e && k.t === b; }); var f = a.find(function(k){ return k.d.indexOf('3000X610') === 0; }) || a[0]; return f ? f.id : ''; }); }
function palKind(c, p){ var k = skuF((c.sku || [])[p]); return k ? k.t : palKinds(c.tipo)[p]; }
function modelo(t){ return t === 'Híbrido' ? 'Híbrida' : t; }
function nProd(c){ var u = {}; (c.sku || []).forEach(function(x){ if (x) u[x] = 1; }); return Math.max(1, Object.keys(u).length); }
function lote(c, p){ var d = (c.injD || c.data).split('/'); return FAB_LOTE + '-B' + pad(c.num) + '-' + d[0] + '.' + d[1] + '.' + d[2].slice(2) + '-T' + (c.injT || c.turno) + ' P' + (p + 1) + ' - ' + palKind(c, p); }
function injetado(x){ return !!(x.mont && x.traco); }
// Tela Painéis: produção (painéis injetados) por bateria e SKU, pela data da injeção, com os traços usados
function telaPaineis(s, self){
  var tById = {}, rows = [], uniq = function(a){ return a.filter(function(x, i){ return a.indexOf(x) === i; }); };
  s.tracos.forEach(function(t){ tById[t.id] = t; });
  s.ciclos.forEach(function(c){ var g = {};
    c.pos.forEach(function(x){ if (!injetado(x)) return; var id = (c.sku || [])[x.p - 1] || '', r = g[id];
      if (!r) { var k = skuF(id), inf = skuInfo(id); r = g[id] = {c:c, d:c.injD || c.data, t:'' + (c.injT || c.turno), b:c.num, id:id, desc:k ? k.d : 'SKU não informado', area:inf ? inf.area : 0, q:0, ok:0, ref:0, ou:0, pe:0, tr:{}, ord:[]}; rows.push(r); }
      r.q++; if (x.res === 'ok') r.ok++; else if (x.res !== 'rep') r.pe++; else if ((x.disp || 'Refugo') === 'Refugo') r.ref++; else r.ou++;
      if (!r.tr[x.traco]) { r.tr[x.traco] = 0; r.ord.push(x.traco); } r.tr[x.traco]++; }); });
  var dias = uniq(rows.map(function(r){ return r.d; })).sort(function(a, b){ return dnum(b) - dnum(a); }), F = s.fp;
  var data = F.data === null ? (dias[0] || '') : F.data; // abre no último dia com produção
  var l = rows.filter(function(r){ return (!data || r.d === data) && (!F.turno || r.t === F.turno) && (!F.bat || '' + r.b === F.bat) && (!F.sku || r.id === F.sku); })
    .sort(function(a, b){ return dnum(b.d) - dnum(a.d) || a.t - b.t || a.b - b.b || (a.c.enchIni || '' < b.c.enchIni || '' ? -1 : 1); });
  var tot = {}, soma = 0, area = 0; l.forEach(function(r){ var o = tot[r.id] || (tot[r.id] = {id:r.id, desc:r.desc, area:r.area, cs:[], q:0, ok:0, ref:0, ou:0, pe:0}); ['q', 'ok', 'ref', 'ou', 'pe'].forEach(function(k){ o[k] += r[k]; }); o.cs.push(r.c.id); soma += r.q; area += r.q * r.area; });
  var set = function(k){ return function(e){ var val = e.target.value; self.up(function(n){ n.fp[k] = val; }); }; };
  var nb = uniq(l.map(function(r){ return r.c.id; })).length;
  return {data:data, turno:F.turno, bat:F.bat, sku:F.sku, set_data:set('data'), set_turno:set('turno'), set_bat:set('bat'), set_sku:set('sku'), limpar:function(){ self.up(function(n){ n.fp = {data:null, turno:'', bat:'', sku:''}; }); },
    dias:dias.map(function(d){ return {v:d, l:d}; }), bats:uniq(rows.map(function(r){ return r.b; })).sort(function(a, b){ return a - b; }).map(function(b){ return {v:'' + b, l:'Bateria ' + pad(b)}; }),
    skus:uniq(rows.map(function(r){ return r.id; })).filter(Boolean).sort().map(function(k){ return {v:k, l:k + ' · ' + (skuF(k) || {d:''}).d}; }),
    tem:!!l.length, vazio:!l.length, total:milhar(soma) + ' painéis · ' + nb + ' bateria(s) · ' + m2(area),
    res:Object.keys(tot).sort().map(function(k){ var o = tot[k]; return {sku:o.id || '—', desc:o.desc, nb:uniq(o.cs).length, q:milhar(o.q), ok:milhar(o.ok), ref:milhar(o.ref), ou:milhar(o.ou), pe:milhar(o.pe), m2:m2(o.q * o.area).replace(' m²', '')}; }),
    rows:l.map(function(r){ return {data:r.d, turno:'T' + r.t, bat:pad(r.b), sku:r.id || '—', desc:r.desc, q:r.q, ok:r.ok, ref:r.ref, ou:r.ou, pe:r.pe,
      trs:r.ord.map(function(id){ var t = tById[id]; return {l:(t ? 'Traço ' + pad(t.n) + (t.data !== r.d ? ' de ' + t.data.slice(0, 5) : '') : 'Traço sincronizando') + ' (' + r.tr[id] + ')', open:function(){ if (t) self.up(function(n){ n.modal = 'traco'; n.mTid = t.id; }); }}; })}; })};
}
// Tela Insumos: consumo dos traços (quantidade + ajuste), pela data do traço. O traço que encheu mais de uma bateria ou SKU é rateado pelos painéis.
function telaInsumos(s, self){
  var uniq = function(a){ return a.filter(function(x, i){ return a.indexOf(x) === i; }); }, n0 = function(x){ var q = num(String(x === undefined || x === null ? '' : x).replace('\u2212', '-').replace(/\s/g, '')); return isNaN(q) ? 0 : q; };
  var fmt = function(x){ return (Math.round(x * 100) / 100 || 0).toLocaleString('pt-BR', {maximumFractionDigits:2}); };
  var uso = {}, tot = {}; // uso[traço] = painéis por bateria e SKU
  s.ciclos.forEach(function(c){ c.pos.forEach(function(x){ if (!injetado(x)) return; var id = (c.sku || [])[x.p - 1] || '', u = uso[x.traco] || (uso[x.traco] = {}), k = c.id + '|' + id; (u[k] || (u[k] = {c:c, id:id, n:0})).n++; tot[x.traco] = (tot[x.traco] || 0) + 1; }); });
  var P = []; s.tracos.forEach(function(t){ var u = uso[t.id], b = {t:t, d:t.data, tu:'' + t.turno};
    if (!u) { P.push(Object.assign({c:null, b:'', id:'', n:0, fr:1}, b)); return; }
    Object.keys(u).forEach(function(k){ P.push(Object.assign({c:u[k].c, b:'' + u[k].c.num, id:u[k].id, n:u[k].n, fr:u[k].n / tot[t.id]}, b)); }); });
  var dias = uniq(P.map(function(r){ return r.d; })).sort(function(a, b){ return dnum(b) - dnum(a); }), F = s.fi, data = F.data === null ? (dias[0] || '') : F.data; // abre no último dia com traço
  var l = P.filter(function(r){ return (!data || r.d === data) && (!F.turno || r.tu === F.turno) && (!F.bat || r.b === F.bat) && (!F.sku || r.id === F.sku); });
  var ts = uniq(l.map(function(r){ return r.t; })), np = l.reduce(function(a, r){ return a + r.n; }, 0), g = {}, ord = [];
  l.forEach(function(r){ var k = r.d + '|' + r.tu + '|' + (r.c ? r.c.id : '') + '|' + r.id, o = g[k]; if (!o) { o = g[k] = {r:r, n:0, ts:0, v:{}}; ord.push(o); } o.n += r.n; o.ts++; INS.forEach(function(i){ o.v[i.k] = (o.v[i.k] || 0) + (n0((r.t.ins || {})[i.k]) + n0((r.t.aj || {})[i.k])) * r.fr; }); });
  ord.sort(function(a, b){ a = a.r; b = b.r; return dnum(b.d) - dnum(a.d) || a.tu - b.tu || (a.b || 99) - (b.b || 99) || (a.id < b.id ? -1 : 1); });
  var set = function(k){ return function(e){ var val = e.target.value; self.up(function(n){ n.fi[k] = val; }); }; };
  return {data:data, turno:F.turno, bat:F.bat, sku:F.sku, set_data:set('data'), set_turno:set('turno'), set_bat:set('bat'), set_sku:set('sku'), limpar:function(){ self.up(function(n){ n.fi = {data:null, turno:'', bat:'', sku:''}; }); },
    dias:dias.map(function(d){ return {v:d, l:d}; }), bats:uniq(P.map(function(r){ return r.b; })).filter(Boolean).sort(function(a, b){ return a - b; }).map(function(b){ return {v:b, l:'Bateria ' + pad(b)}; }),
    skus:uniq(P.map(function(r){ return r.id; })).filter(Boolean).sort().map(function(k){ return {v:k, l:k + ' · ' + (skuF(k) || {d:''}).d}; }),
    tem:!!l.length, vazio:!l.length, total:ts.length + ' traço(s) · ' + milhar(np) + ' painéis',
    res:INS.map(function(i){ var q = 0, a = 0; l.forEach(function(r){ q += n0((r.t.ins || {})[i.k]) * r.fr; a += n0((r.t.aj || {})[i.k]) * r.fr; }); var f = ts.filter(function(t){ return isNaN(num((t.ins || {})[i.k])); }).length;
      return {l:i.l, u:i.u, q:fmt(q), a:(a > 0 ? '+' : '') + fmt(a), t:fmt(q + a), mp:np ? ((q + a) / np).toLocaleString('pt-BR', {maximumFractionDigits:3}) : '—', f:f, stF:'text-align:right;' + (f ? 'color:#8a5a00;font-weight:700;background:#fff4d6' : '')}; }),
    rows:ord.map(function(o){ var r = o.r, k = skuF(r.id), w = {data:r.d, turno:'T' + r.tu, bat:r.c ? pad(r.b) : '—', sku:r.c ? r.id || '—' : 'Sem bateria', desc:r.c ? (k ? k.d : 'SKU não informado') : 'traço não aplicado', n:o.n, nt:o.ts}; INS.forEach(function(i){ w[i.k] = fmt(o.v[i.k]); }); return w; })};
}
// Tela Insumos › Kg por painel: divide o peso padrão dos traços do dia entre todos os painéis injetados, para lançar no SAP no dia seguinte.
// Cada painel vale um fator (90 mm SP inteiro = 1): espessura x rendimento do 2P x área. Kg por painel arredondado para baixo, 4 casas.
var KG_TRACO = 1480.5, KG_ESP = {75:40 / 44, 90:1, 95:1, 120:40 / 32}, KG_REND = {SP:15.89, '2P':17.08}, KG_MIN = 3, KG_TIPOS = ['90 SP','90 2P','120 2P','120 SP','75 2P','75 SP'];
// O ajuste do rendimento e o lançamento de cada dia ficam na tabela fornecedores (tipo 'kgdia', id kg-AAAA-MM-DD), que ignora tipos que não conhece.
function kgId(d){ return 'kg-' + d.split('/').reverse().join('-'); }
function kgDia(s, d){ return (s.forns || []).find(function(f){ return f.id === kgId(d); }) || null; }
function kgCalc(s, d){
  var trs = s.tracos.filter(function(t){ return t.data === d; }), T = {}, uso = {}, lin = {}, n = 0, nsp = 0, semF = false, ult = trs.reduce(function(m, t){ return Math.max(m, t.n); }, 0);
  trs.forEach(function(t){ T[t.id] = t; });
  s.ciclos.forEach(function(c){ var doDia = (c.injD || c.data) === d; c.pos.forEach(function(x){ if (!injetado(x) || !(doDia || T[x.traco])) return;
    var k = skuF((c.sku || [])[x.p - 1]), e = k ? k.e : espN(c.esp), tp = palKind(c, x.p - 1).indexOf('SP') === 0 ? 'SP' : '2P', tam = k ? k.d.split('X').slice(0, 2).join('X') : '3000X610';
    if (T[x.traco]) { var u = uso[x.traco] || (uso[x.traco] = {q:0, k:''}), ch = e + tp + tam; u.q++; u.k = !u.k || u.k === ch ? ch : 'misto'; }
    if (!doDia) return; var key = e + ' ' + tp + (tam === '3000X610' ? '' : ' · ' + tam), l = lin[key];
    if (!l) { var dm = tam.split('X'); l = lin[key] = {k:key, e:e, tp:tp, q:0, f:(KG_ESP[e] || 1) * (dm[0] * dm[1] / 1830000 || 1)}; }
    l.q++; n++; if (tp === 'SP') nsp++; }); });
  // rendimento do dia: traços que encheram só um tipo de 90 mm inteiro, sem os de teste e sem o último do dia (pode ter sobrado)
  var R = {SP:[], '2P':[]}; trs.forEach(function(t){ var u = uso[t.id]; if (!u || t.teste || t.n === ult) return; if (u.k === '90SP3000X610') R.SP.push(u.q); if (u.k === '902P3000X610') R['2P'].push(u.q); });
  var med = function(a){ return Math.round(a.reduce(function(x, y){ return x + y; }, 0) / a.length * 100) / 100; }, doDia = R.SP.length >= KG_MIN && R['2P'].length >= KG_MIN;
  var auto = doDia ? {sp:med(R.SP), p2:med(R['2P'])} : {sp:KG_REND.SP, p2:KG_REND['2P']}, reg = kgDia(s, d), man = reg && reg.sp > 0 && reg.p2 > 0, rend = man ? {sp:reg.sp, p2:reg.p2} : auto;
  var kg = trs.length * KG_TRACO, ks = Object.keys(lin).filter(function(k){ return KG_TIPOS.indexOf(k) < 0; }).sort(), fat = function(l){ return l.f * (l.tp === '2P' ? rend.sp / rend.p2 : 1); };
  var eq = Object.keys(lin).reduce(function(a, k){ return a + lin[k].q * fat(lin[k]); }, 0);
  var L = KG_TIPOS.concat(ks).map(function(k){ var l = lin[k], u = l && kg ? Math.floor(kg / eq * fat(l) * 1e4 + 1e-6) / 1e4 : 0; return {k:k, q:l ? l.q : 0, u:u, t:l ? Math.round(l.q * u * 100) / 100 : 0}; });
  var n0 = function(x){ var q = num(String(x === undefined || x === null ? '' : x).replace('\u2212', '-').replace(/\s/g, '')); return isNaN(q) ? 0 : q; };
  var ins = INS.map(function(i){ var q = 0, f = 0; trs.forEach(function(t){ q += n0((t.ins || {})[i.k]) + n0((t.aj || {})[i.k]); if (isNaN(num((t.ins || {})[i.k]))) f++; }); var dv = i.k === 'fib' ? nsp : n; return {k:i.k, q:Math.round(q * 1000) / 1000, m:dv ? Math.round(q / dv * 1000) / 1000 : 0, f:f}; });
  return {tr:trs.length, kg:kg, n:n, sp:rend.sp, p2:rend.p2, org:man ? 'man' : doDia ? 'dia' : 'med', nR:[R.SP.length, R['2P'].length], lin:L, ins:ins, te:trs.filter(function(t){ return t.teste; }).length, sem95:!!lin['95 2P'] || !!lin['95 SP']};
}
function telaKg(s, self){
  var F = s.fk || {}, h = dnum(hoje()), vis = {}, fx = function(x, c){ return (x || 0).toLocaleString('pt-BR', {minimumFractionDigits:c, maximumFractionDigits:c}); }, mil = function(x, c){ var a = fx(x, c).replace(/\./g, '').split(','); return a[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (a[1] ? ',' + a[1] : ''); };
  s.ciclos.forEach(function(c){ if (c.pos.some(injetado)) vis[c.injD || c.data] = 1; }); s.tracos.forEach(function(t){ vis[t.data] = 1; });
  var dias = Object.keys(vis).sort(function(a, b){ return dnum(b) - dnum(a); }), d = F.data || dias.find(function(x){ return dnum(x) < h; }) || dias[0] || ''; // abre no último dia já encerrado
  if (!d) return {tem:false, vazio:true, dias:[]};
  var at = kgCalc(s, d), reg = kgDia(s, d), sap = reg && reg.sap || null, r = sap || at, dig = !sap && F.sp !== undefined && F.sp !== null, meu = function(){ return s.user && ((s.users || []).find(function(u){ return u.login === s.user; }) || {}).nome || s.user || ''; };
  var grava = function(n, fn){ n.forns = n.forns || []; var o = n.forns.find(function(f){ return f.id === kgId(d); }); if (!o) { o = {id:kgId(d), tipo:'kgdia', data:d}; n.forns.push(o); } fn(o); };
  var acc = function(n, t, onde){ n.acc.push({d:hoje(), h:hhmm(), u:n.user || '', onde:onde, t:t}); };
  var campo = function(k){ return function(e){ var val = e.target.value; self.up(function(n){ var g = n.fk; if (g.sp === undefined || g.sp === null) { g.sp = fx(at.sp, 2); g.p2 = fx(at.p2, 2); } g[k] = val; }); }; };
  var vs = num(F.sp), v2 = num(F.p2), bom = vs >= 5 && vs <= 60 && v2 >= 5 && v2 <= 60, limpa = function(n){ n.fk.sp = null; n.fk.p2 = null; };
  var mudou = sap && JSON.stringify([sap.tr, sap.lin]) !== JSON.stringify([at.tr, at.lin]), av = [];
  if (mudou) av.push('Os traços ou painéis deste dia mudaram depois do lançamento. Aqui continuam os números lançados; para recalcular, toque em Reabrir.');
  if (!sap && at.tr && at.n / at.tr > 20) av.push('Confira os traços deste dia: ' + at.tr + ' traço(s) para ' + milhar(at.n) + ' painéis é pouco.');
  if (!sap && !at.tr && at.n) av.push('Este dia tem painéis injetados, mas nenhum traço lançado.');
  if (!sap && at.sem95) av.push('O 95 mm ainda não tem fator definido e usa o mesmo do 90 mm.');
  if (dnum(d) >= h) av.push('Dia em andamento: os números ainda vão mudar.');
  return {tem:true, vazio:false, data:d, dias:dias.map(function(x){ var g = kgDia(s, x); return {v:x, l:x + (g && g.sap ? ' · lançado' : '')}; }), set_data:function(e){ var val = e.target.value; self.up(function(n){ n.fk = {data:val}; }); },
    sp:dig ? F.sp : fx(r.sp, 2), p2:dig ? F.p2 : fx(r.p2, 2), set_sp:campo('sp'), set_p2:campo('p2'), trava:!!sap,
    org:r.org === 'man' ? 'Ajustado neste dia' : r.org === 'dia' ? 'Calculado do dia: ' + r.nR[0] + ' traços SP e ' + r.nR[1] + ' de 2P' : 'Média de dezembro: o dia tem menos de ' + KG_MIN + ' traços de SP ou de 2P',
    dig:dig, ruim:!bom, salvar:function(){ if (!bom) return; self.up(function(n){ grava(n, function(o){ o.sp = vs; o.p2 = v2; o.por = meu(); }); limpa(n); acc(n, 'Ajustou o rendimento de ' + d + ': SP ' + fx(vs, 2) + ' e 2P ' + fx(v2, 2) + ' painéis por traço', 'Insumos'); }, 'Rendimento de ' + d + ' salvo.'); }, cancelar:function(){ self.up(limpa); },
    volta:!sap && !dig && at.org === 'man', voltar:function(){ self.up(function(n){ grava(n, function(o){ o.sp = null; o.p2 = null; }); acc(n, 'Voltou o rendimento de ' + d + ' para o calculado', 'Insumos'); }, 'Rendimento calculado de novo.'); },
    podeL:!sap && !dig, naoL:dnum(d) >= h || !at.kg || !at.n, lancar:function(){ self.up(function(n){ var c = kgCalc(n, d); grava(n, function(o){ o.sap = Object.assign({em:hoje(), hora:hhmm(), por:meu()}, c); }); acc(n, 'Marcou ' + d + ' como lançado no SAP: ' + mil(c.kg, 1) + ' kg de traço em ' + c.n + ' painéis', 'Insumos'); }, d + ' marcado como lançado no SAP.'); },
    sap:!!sap, sapTx:sap ? 'Lançado no SAP em ' + sap.em.slice(0, 5) + ' às ' + sap.hora + ' por ' + sap.por : '', reabrir:function(){ self.up(function(n){ grava(n, function(o){ o.sap = null; }); acc(n, 'Reabriu o dia ' + d + ' lançado no SAP', 'Insumos'); }, d + ' reaberto.'); },
    av:av.join(' '), temAv:!!av.length, kg:mil(r.kg, 1) + ' kg', trs:r.tr + ' traço(s) × ' + mil(KG_TRACO, 1) + (r.te ? ' (' + r.te + ' de teste)' : ''), n:mil(r.n, 0), soma:mil(r.lin.reduce(function(a, l){ return a + l.t; }, 0), 2),
    lin:r.lin.map(function(l){ return {k:l.k, q:mil(l.q, 0), u:l.q ? fx(l.u, 4) : '—', t:l.q ? mil(l.t, 2) : '0', st:'border-top:1px solid #e6eaef' + (l.q ? '' : ';color:#6b7b8f')}; }),
    ins:r.ins.map(function(o){ var i = INS.find(function(q){ return q.k === o.k; }), sem = r.tr && o.f === r.tr; return {l:i.l + (o.k === 'fib' ? ' (média por SP)' : ''), q:sem ? '—' : mil(o.q, 2) + ' ' + i.u, m:sem || !o.m ? '—' : mil(o.m, 3) + ' ' + i.u, f:o.f, stF:'text-align:right;' + (o.f ? 'color:#8a5a00;font-weight:700;background:#fff4d6' : '')}; })};
}
function temLote(c){ return ['Etiquetas pendentes','Aguardando final','Concluída','Exportada'].indexOf(c.status) >= 0; }
var CAP = {75:11, 90:10, 95:10, 120:8};
function capOf(esp){ return CAP[espN(esp)] || 10; }
function dec(x){ return String(x).replace('.', ','); }
function dimsFor(esp){ var e = espN(esp) || 90; return DIMS.map(function(d){ return d.k === 'esp' ? {k:'esp', l:'Espessura', spec:dec(e - 1.5) + '–' + dec(e + 1.5), min:e - 1.5, max:e + 1.5} : d; }); }
function palInj(c, p){ return c.pos.some(function(x){ return x.p === p + 1 && x.traco; }); }
function firstInj(c){ for (var p = 0; p < 4; p++) if (palInj(c, p)) return p; return 0; }
function loteB(c, p, n){ var d = (c.injD || c.data).split('/'); return FAB_LOTE + '-B' + pad(c.num) + '-' + d[0] + '.' + d[1] + '.' + d[2].slice(2) + '-T' + (c.injT || c.turno) + ' P' + (p + 1) + '.' + n + ' - ' + palKind(c, p); }
function etqView(c, p){ var k = skuF(c.sku[p]), code = lote(c, p);
  var items = c.pos.filter(function(x){ return x.p === p + 1 && x.mont && x.traco; }).map(function(x){ var cd = loteB(c, p, x.n), r = x.res === 'ok' ? 'Aprovado' : (x.res === 'rep' ? (x.disp || 'Reprovado') : 'Pendente');
    var cc = r === 'Aprovado' ? ['#dff3e7','#1f6b43'] : (DISPC[r] ? [DISPC[r][0], DISPC[r][2]] : ['#f2f5f9','#33475e']);
    return {code:cd, qr:qrSrc(cd), alt:'QR Code ' + cd, res:r, chip:'align-self:flex-start;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:600;background:' + cc[0] + ';color:' + cc[1]}; });
  return {pal:'Palete ' + (p + 1), code:code, qr:qrSrc(code), alt:'QR Code do lote ' + code, sku:k ? k.id + ' · ' + k.d : '', n:items.length, items:items}; }
function lerLote(txt){ var m = /^\s*(\d)-B(\d{1,2})-(\d\d)\.(\d\d)\.(\d\d)-T(\d)\s*P(\d)/i.exec(txt || ''); return m ? {fab:m[1], num:Number(m[2]), data:m[3] + '/' + m[4] + '/20' + m[5], turno:Number(m[6]), p:Number(m[7]) - 1} : null; }

var D0 = '18/12/2026', D1 = '17/12/2026';
function pad(n){ return n < 10 ? '0' + n : '' + n; }
function num(v){ return parseFloat(String(v).replace(',', '.')); }
function hhmm(){ var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function hoje(){ var d = new Date(); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
function turnoAgora(){ var d = new Date(), m = d.getHours() * 60 + d.getMinutes(); return (m >= 360 && m < 860) ? 1 : 2; }
function chip(s){ var c = CHIP[s] || ['#eee','#333']; return 'align-self:flex-start;white-space:nowrap;background:' + c[0] + ';color:' + c[1] + ';border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600'; }
function mkPos(f, per){ per = per || 10; var a = []; for (var p = 1; p <= 4; p++) for (var n = 1; n <= per; n++) { var o = {p:p, n:n, mont:true, traco:null, res:null, def:'', disp:''}; if (f) Object.assign(o, f(p, n)); a.push(o); } return a; }
function mkDims(k){ var a = []; for (var p = 0; p < 4; p++) a.push(p < k ? {comp:'3001', larg:'610,2', lin:'1', esp:'90,1', esq:'1'} : {comp:'', larg:'', lin:'', esp:'', esq:''}); return a; }
function insBase(){ return {cim:'1050', eps:'23', agua:'425', sp:'5,25', inc:'3,6', fib:'2,0'}; }
function emptyIns(){ return {cim:'', eps:'', agua:'', sp:'', inc:'', fib:''}; }
function tr(id, n, data, turno, dens, flow, hora){ return {id:id, n:n, data:data, turno:turno, dens:dens, flow:flow, hora:hora, user:'injecao.t' + turno, densEps:'12,5', tempo:'3', fornEps:'New Pop', fornCim:'CSN', expEps:'2ª expansão', tAgua:'27', tTraco:'40', tMist:'38', ins:insBase(), aj:emptyIns()}; }
function out(t){ return t.dens < 430 || t.dens > 600 || t.flow < 33 || t.flow > 40; }
function dimOut(d, v){ var x = num(v); return !isNaN(x) && (x < d.min || x > d.max); }
function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function genHist(ciclos, tracos){
  var r = rng(42), rs = rng(99), hist = [], tid = 2000;
  var DEFW = [['CC – Cimentícia Não Colada',30],['FE – Falha no Enchimento',20],['BC – Borra de Cimento',15],['PQ – Painel Quebrado',10],['TR – Trincado',8],['EM – Espessura Maior',7],['PA – Painel Amassado',5],['FT – Falha no Traço',5]];
  var pickDef = function(){ var x = r() * 100, a = 0; for (var i = 0; i < DEFW.length; i++) { a += DEFW[i][1]; if (x < a) return DEFW[i][0]; } return DEFW[0][0]; };
  ['12/12/2026','13/12/2026','14/12/2026','15/12/2026','16/12/2026'].forEach(function(dt, di){
    [1,2].forEach(function(tu){
      var nums = [], tn = tu === 1 ? 0 : 20; while (nums.length < 4) { var k = 1 + Math.floor(r() * 15); if (nums.indexOf(k) < 0) nums.push(k); }
      nums.forEach(function(num, bi){
        var x = r(), tipo = x < .6 ? '100% 2P' : (x < .85 ? '100% SP' : 'Híbrido'), y = r(), esp = y < .08 ? '120 mm' : (y < .13 && tipo !== '100% SP' ? '75 mm' : '90 mm'), per = capOf(esp), tob = [], fpl = tipo === '100% SP' ? 'N/A' : (rs() < .35 ? '[FORNECEDOR B]' : '[FORNECEDOR A]');
        var h0 = tu === 1 ? 6 : 15, hm = function(add){ var m = h0 * 60 + bi * 50 + add; return pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60); };
        var ids = [0,1,2,3].map(function(p){ tn++; var dens = Math.round(468 + (r() - .5) * 70 + (r() < .06 ? 150 : 0) - (r() < .04 ? 60 : 0)), flow = Math.round((36.5 + (r() - .5) * 7) * 10) / 10; var t = tr(tid++, tn, dt, tu, dens, flow, hm(30 + p * 8)); t.densEps = (11.6 + di * .25 + r() * 1.2).toFixed(1).replace('.', ','); t.tTraco = '' + (36 + Math.floor(r() * 8)); t.fornEps = rs() < .55 ? 'New Pop' : 'King'; var zc = rs(); t.fornCim = zc < .4 ? 'CSN' : (zc < .7 ? 'Votorantim' : (zc < .9 ? 'Nacional' : 'Inter')); tob.push(t); hist.push(t); return t.id; });
        var ni = r() < .1 ? 3 : -1;
        var pos = mkPos(function(p, n){ var z = r(); if (z < .012) return {mont:false, nm: z < .005 ? 'Falha de montagem' : 'Manutenção'}; if (p - 1 === ni && n > per - 3) return {traco:null}; var tq = tob[p - 1], fk = (tq.fornCim === 'Inter' ? 1.8 : (tq.fornCim === 'Nacional' ? 1.25 : 1)) * (tq.fornEps === 'King' ? 1.3 : 1) * (fpl === '[FORNECEDOR B]' ? 1.45 : 1), edge = ((n === 1 || n === per) ? 2.2 : 1) * fk, q = r(), o = {traco:ids[p - 1], res:'ok'};
          if (q < .018 * edge) { o.res = 'rep'; o.disp = 'Refugo'; o.def = pickDef(); } else if (q < .05 * edge) { o.res = 'rep'; o.disp = 'Retrabalho'; o.def = pickDef(); } else if (q < .06 * edge) { o.res = 'rep'; o.disp = 'Uso no estado'; o.def = pickDef(); } return o; }, per);
        var um = 'montagem.t' + tu, ui = 'injecao.t' + tu, uq = 'qualidade.t' + tu;
        ciclos.unshift({id:'h' + di + tu + bi, num:num, conj:LET.charAt(num - 1), tipo:tipo, esp:esp, sku:skuDef(tipo, esp), data:dt, turno:tu, placa: tipo === '100% SP' ? 'N/A' : '6 mm', forn:fpl, status:'Exportada', montH:hm(0), enchIni:hm(30), fim:hm(62), desmH:hm(560), temp:'' + (50 + Math.floor(r() * 14)), pos:pos, dims:mkDims(4),
          log:[{h:hm(0), u:um, t:'Bateria criada (' + modelo(tipo) + ', ' + esp + ')'},{h:hm(20), u:um, t:'Montagem finalizada'},{h:hm(62), u:ui, t:'Enchimento finalizado'},{h:hm(560), u:uq, t:'Desmolde registrado'},{h:hm(600), u:uq, t:'Inspeção V/D finalizada'},{h:hm(640), u:'qualidade.final', t:'Bateria concluída'},{h:hm(660), u:'admin', t:'Exportada para a BD_Operacional'}]});
      });
    });
  });
  tracos.unshift.apply(tracos, hist);
}
function dnum(d){ var a = d.split('/'); return Number(a[2] + a[1] + a[0]); }
function pct(a, b){ return b ? (Math.round(a / b * 1000) / 10).toFixed(1).replace('.', ',') + '%' : '—'; }
function initState(){
  var tracos = [
    tr(101,1,D1,1,455,36,'06:10'),tr(102,2,D1,1,462,37,'06:18'),tr(103,3,D1,1,448,35,'06:26'),tr(104,4,D1,1,470,38,'06:34'),
    tr(105,1,D1,2,603,32,'16:40'),tr(106,2,D1,2,459,36,'16:48'),tr(107,3,D1,2,461,37,'16:56'),tr(108,4,D1,2,457,36,'17:04'),
    tr(1,1,D0,1,458,37,'05:50'),tr(2,2,D0,1,462,36,'05:58'),tr(3,3,D0,1,455,37,'06:06'),tr(4,4,D0,1,471,38,'06:14'),tr(5,5,D0,1,458,37,'06:22'),tr(6,6,D0,1,462,36,'06:30'),tr(7,7,D0,1,455,37,'06:38'),tr(8,8,D0,1,471,38,'06:46'),tr(9,9,D0,1,612,34,'06:54'),tr(10,10,D0,1,452,36,'07:02'),tr(11,11,D0,1,460,36,'07:10'),tr(12,12,D0,1,457,37,'07:40'),tr(13,13,D0,1,463,39,'07:48')];
  tracos[16].aj.agua = '+10';
  var L = function(a){ return a.map(function(x){ return {h:x[0], u:x[1] || USER, t:x[2]}; }); };
  var base = function(o){ var c = Object.assign({data:D0, turno:1, placa:'6 mm', forn:'[FORNECEDOR A]', montH:'', enchIni:'', fim:'', desmH:'', temp:'', dims:mkDims(0), log:[]}, o); if (!c.sku) c.sku = skuDef(c.tipo, c.esp); return c; };
  var ok = function(arr){ return function(p,n){ return {traco:arr[p-1], res:'ok'}; }; };
  var ciclos = [
    base({id:'x4', num:4, conj:'D', tipo:'100% 2P', esp:'90 mm', data:D1, turno:1, status:'Exportada', montH:'05:40', enchIni:'06:10', fim:'06:40', desmH:'14:50', temp:'55', pos:mkPos(function(p,n){ var o = {traco:[101,102,103,104][p-1], res:'ok'}; if (p===2 && n===6) { o.res='rep'; o.def='CC – Cimentícia Não Colada'; o.disp='Retrabalho'; } return o; }), dims:mkDims(4), log:L([['05:30','montagem.t1','Bateria criada'],['06:40','injecao.t1','Enchimento finalizado'],['14:50','qualidade.t1','Desmolde a 55 °C'],['15:40','qualidade.final','Bateria concluída'],['16:00','admin','Exportada para a BD_Operacional']])}),
    base({id:'x6', num:6, conj:'F', tipo:'Híbrido', esp:'90 mm', data:D1, turno:2, status:'Exportada', montH:'16:10', enchIni:'16:40', fim:'17:10', desmH:'01:20', temp:'61', pos:mkPos(function(p,n){ var o = {traco:[105,106,107,108][p-1], res:'ok'}; if (p===1 && n<=3) { o.res='rep'; o.def='FE – Falha no Enchimento'; o.disp='Refugo'; } return o; }), dims:mkDims(4), log:L([['16:00','montagem.t2','Bateria criada'],['17:10','injecao.t2','Enchimento finalizado'],['01:20','qualidade.t2','Desmolde a 61 °C'],['02:00','qualidade.final','Bateria concluída'],['02:10','admin','Exportada para a BD_Operacional']])}),
    base({id:'b9', num:9, conj:'I', tipo:'100% 2P', esp:'75 mm', status:'Em montagem', montH:'07:55', pos:mkPos(function(p,n){ return p===4 && n===11 ? {mont:false, nm:'Manutenção'} : {mont:true}; }, 11), log:L([['07:55','montagem.t1','Bateria criada (100% 2P, 75 mm, conjunto I)']])}),
    base({id:'b11', num:11, conj:'K', tipo:'100% SP', esp:'120 mm', placa:'N/A', forn:'N/A', status:'Pronta p/ injeção', montH:'07:20', pos:mkPos(null, 8), log:L([['07:05','montagem.t1','Bateria criada (100% SP, 120 mm, conjunto K)'],['07:20','montagem.t1','Montagem finalizada: 32 montados']])}),
    base({id:'b7', num:7, conj:'G', tipo:'Híbrido', esp:'90 mm', status:'Em injeção', montH:'06:50', enchIni:'07:38', pos:mkPos(function(p,n){ return {traco: p===1 ? 12 : (p===2 && n<=5 ? 13 : null)}; }), log:L([['06:30','montagem.t1','Bateria criada (Híbrido, conjunto G)'],['06:50','montagem.t1','Montagem finalizada: 40 montados'],['07:40','injecao.t1','Traço 12 aplicado em 10 berço(s)'],['07:48','injecao.t1','Traço 13 aplicado em 5 berço(s)']])}),
    base({id:'b3', num:3, conj:'C', tipo:'100% 2P', esp:'90 mm', status:'Em cura', montH:'05:50', enchIni:'06:20', fim:'06:52', pos:mkPos(function(p){ return {traco:4+p}; }), log:L([['05:30','montagem.t1','Bateria criada (100% 2P, conjunto C)'],['05:50','montagem.t1','Montagem finalizada: 40 montados'],['06:22','injecao.t1','Traços 5 a 8 aplicados'],['06:52','injecao.t1','Enchimento finalizado']])}),
    base({id:'b5', num:5, conj:'E', tipo:'Híbrido', esp:'90 mm', sku:['PNL000002','PNL000001','PNL000004','PNL000001'], forn:'[FORNECEDOR B]', status:'Em inspeção V/D', montH:'06:10', enchIni:'06:46', fim:'07:14', desmH:'15:20', temp:'58', pos:mkPos(function(p,n){ var o = {traco:[8,9,10,null][p-1], res: p <= 2 ? 'ok' : null}; if (p===2 && (n===4 || n===5)) { o.res = 'rep'; o.def = 'FE – Falha no Enchimento'; o.disp = 'Refugo'; } if (p===1 && n===7) { o.res = 'rep'; o.def = 'BC – Borra de Cimento'; o.disp = 'Retrabalho'; } return o; }), dims:mkDims(3), log:L([['05:55','montagem.t1','Bateria criada (Híbrido, conjunto E)'],['06:10','montagem.t1','Montagem finalizada: 40 montados'],['06:46','injecao.t1','Traço 8 (da Bateria 03) aplicado em 10 berço(s)'],['07:14','injecao.t1','Enchimento finalizado'],['15:20',USER,'Desmolde registrado a 58 °C']])}),
    base({id:'b2', num:2, conj:'B', tipo:'100% 2P', esp:'90 mm', status:'Concluída', montH:'05:20', enchIni:'05:48', fim:'06:16', desmH:'14:40', temp:'52', pos:mkPos(function(p,n){ var o = {traco:p, res:'ok'}; if (p===1 && n===2) { o.res='rep'; o.def='FE – Falha no Enchimento'; o.disp='Refugo'; } if (p===3 && n===7) { o.res='rep'; o.def='PQ – Painel Quebrado'; o.disp='Retrabalho'; } if (p===4 && n===9) { o.res='rep'; o.def='BC – Borra de Cimento'; o.disp='Uso no estado'; } return o; }), dims:mkDims(4), log:L([['05:05','montagem.t1','Bateria criada (100% 2P, conjunto B)'],['05:20','montagem.t1','Montagem finalizada: 40 montados'],['05:50','injecao.t1','Traços 1 a 4 aplicados'],['06:16','injecao.t1','Enchimento finalizado'],['14:40',USER,'Desmolde registrado a 52 °C'],['15:05',USER,'Inspeção V/D finalizada: 37 aprovados, 3 reprovados'],['15:30','qualidade.final','P4-09 mudou de Retrabalho para Uso no estado'],['15:32','qualidade.final','Bateria concluída']])})
  ];
  var DB = null;
  var users = [['admin','Eduardo','Administrador','18/12 16:20'],['montagem.t1','Montagem · turno 1','Montagem','18/12 05:02'],['montagem.t2','Montagem · turno 2','Montagem','17/12 15:58'],['injecao.t1','Injeção · turno 1','Injeção','18/12 05:40'],['injecao.t2','Injeção · turno 2','Injeção','17/12 16:30'],['qualidade.t1','Qualidade · turno 1','Qualidade','18/12 14:35'],['qualidade.t2','Qualidade · turno 2','Qualidade','18/12 00:55'],['qualidade.final','Inspeção final','Inspeção Final','18/12 15:25']].map(function(u){ return {login:u[0], nome:u[1], perfil:u[2], ultimo:u[3], ativo:true}; });
  var acc = [{d:D0, h:'05:02', u:'montagem.t1', onde:'Acesso', t:'Entrou na Produção'},{d:D0, h:'05:40', u:'injecao.t1', onde:'Acesso', t:'Entrou na Produção'},{d:D0, h:'14:35', u:'qualidade.t1', onde:'Acesso', t:'Entrou na Produção'},{d:D0, h:'16:20', u:'admin', onde:'Acesso', t:'Entrou no Admin'}];
  return {mode:'home', user:'', lg:{user:'', pass:''}, lgArea:'prod', expTab:'exped', lgErr:'', users:DB ? DB.users : [], acc:DB ? DB.acc : [], su:{nome:'', login:'', pass:'', pass2:''}, suErr:'', impMsg:'', expMsg:'', admTab:'geral', df:{per:'7', ini:'', fim:'', tur:'', bat:'', esp:'', mod:'', kind:'', pal:'', disp:'', def:'', fCim:'', fEps:'', fPla:''}, dfE:{per:'mes', ini:'', fim:'', mod:'', sku:'', cli:'', sit:''}, xf:null, tPage:0, palMode:'pct', prodMode:'bat', fin:{c2P:'', cSP:'', retr:''}, nmIdx:null, nu:{nome:'', login:'', perfil:'Qualidade', pass:'', pass2:''}, nuErr:'', rf:{u:'', d:'', t:''}, rgPage:0,
    screen:'montagem', selId:null, sel:[], focus:null, draft:null, modal:null, mTid:null, fichaId:null, tab:'vis', toast:'', tempIn:'', ciclos:DB ? DB.ciclos : [], tracos:DB ? DB.tracos : [], paletes:[], forns:[], nf:{tipo:'cim', nome:''}, nfErr:'', nb:{num:'1', conj:'A', tipo:'Híbrido', esp:'90 mm', placa:'6 mm', forn:'', sku:skuDef('Híbrido', '90 mm')}, nbOpen:false, delId:null, delMot:'', etqP:0, etqF:0, page:0, fp:{data:null, turno:'', bat:'', sku:''}, fi:{data:null, turno:'', bat:'', sku:''}, fk:{data:null}, insTab:'kg', f:{data:'', turno:'', status:'', bat:'', sit:''}};
}
// Tempo de cura: do fim da injeção (enchimento) até o desmolde, em minutos. Sem desmolde, conta até agora.
var CURA_MIN = 8 * 60;
function dataHora(d, h){ if (!d || !h) return null; var a = d.split('/'), b = h.split(':'); return new Date(+a[2], +a[1] - 1, +a[0], +b[0], +b[1]).getTime(); }
function fimInj(c){ var h = c.fim || c.enchIni, t = dataHora(c.fimD || c.injD || c.data, h); if (t !== null && !c.fimD && c.fim && c.enchIni && c.fim < c.enchIni) t += 86400000; return t; }
function curaMin(c){ var a = fimInj(c), b = c.desmH ? dataHora(c.desmD, c.desmH) : (c.status === 'Em cura' ? Date.now() : null); return a === null || b === null ? null : Math.floor((b - a) / 60000); }
function hMin(m){ var s = m < 0 ? '-' : ''; m = Math.abs(m); return s + Math.floor(m / 60) + ' h ' + pad(m % 60) + ' min'; }
function curaTxt(c){ var m = curaMin(c); if (m === null) return '—'; return hMin(m) + (c.desmH ? (m < CURA_MIN ? ' (menos de 8 h)' : '') : ' até agora'); }
// Traço: sequência do dia (volta ao 1 quando muda a data)
function proxTraco(tracos){ var d = hoje(); return tracos.reduce(function(m, t){ return t.data === d ? Math.max(m, Number(t.n) || 0) : m; }, 0) + 1; }
function tLabel(t){ return 'Traço ' + pad(t.n); }
function where(s, tid){
  var r = [];
  s.ciclos.forEach(function(c){ var ps = {}; c.pos.forEach(function(x){ if (x.traco === tid) { ps[x.p] = ps[x.p] || []; ps[x.p].push(x.n); } });
    var k = Object.keys(ps); if (k.length) r.push({cid:c.id, bat:'Bateria ' + pad(c.num) + ' (' + c.data.slice(0,5) + ' T' + c.turno + ')', pos:k.map(function(p){ var a = ps[p]; return 'P' + p + ' ' + pad(Math.min.apply(null, a)) + '–' + pad(Math.max.apply(null, a)); }).join(', ')}); });
  return r;
}
// ===== Versão app: dados no aparelho, senha com hash, exportação para a BD_Operacional =====
var LS_KEY = 'lw-apontamento-v1';
function hasLS(){ try { return typeof localStorage !== 'undefined' && !!localStorage; } catch (e) { return false; } }
function loadDB(){ if (!hasLS()) return null; try { var x = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); return x && x.v === 1 ? x : null; } catch (e) { return null; } }
function dbOf(s){ return {v:1, app:'apontamento-lightwall', savedAt:new Date().toISOString(), ciclos:s.ciclos, tracos:s.tracos, users:s.users, acc:s.acc, paletes:s.paletes}; }
var SAVE_ERR = '';
function saveDB(s){ if (!hasLS()) return; try { localStorage.setItem(LS_KEY, JSON.stringify(dbOf(s))); SAVE_ERR = ''; } catch (e) { SAVE_ERR = 'Não foi possível salvar no aparelho (memória cheia?). Faça um backup e exporte os dados.'; } }
function sha256(ascii){
  function rr(v, a){ return (v >>> a) | (v << (32 - a)); }
  var mp = Math.pow, mw = mp(2, 32), result = '', words = [], i, j;
  ascii = unescape(encodeURIComponent(ascii));
  var bl = ascii.length * 8, hash = [], k = [], pc = 0, comp = {};
  for (var cand = 2; pc < 64; cand++) { if (!comp[cand]) { for (i = 0; i < 313; i += cand) comp[i] = cand; hash[pc] = (mp(cand, .5) * mw) | 0; k[pc++] = (mp(cand, 1 / 3) * mw) | 0; } }
  hash = hash.slice(0, 8);
  ascii += '\x80';
  while (ascii.length % 64 - 56) ascii += '\x00';
  for (i = 0; i < ascii.length; i++) { j = ascii.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
  words[words.length] = ((bl / mw) | 0); words[words.length] = bl;
  for (j = 0; j < words.length;) {
    var w = words.slice(j, j += 16), old = hash; hash = hash.slice(0, 8);
    for (i = 0; i < 64; i++) {
      var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
      var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i]
        + (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(t1 + t2) | 0].concat(hash); hash[4] = (hash[4] + t1) | 0;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
  }
  for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hash[i] >> (j * 8)) & 255; result += ((b < 16) ? 0 : '') + b.toString(16); }
  return result;
}
// Acesso por perfil: Administrador entra em tudo; Expedição e Faturamento só na Expedição; os demais só na Produção.
function podeEntrar(perfil, area){ if (perfil === 'Administrador') return true; return area === (perfil === 'Expedição' || perfil === 'Faturamento' ? 'exped' : 'prod'); }
function pwHash(login, pass){ return sha256('lightwall|' + String(login).toLowerCase() + '|' + String(pass)); }
var ST_RANK = ['Em montagem','Pronta p/ injeção','Em injeção','Em cura','Em inspeção V/D','Etiquetas pendentes','Aguardando final','Concluída','Exportada'];
function mergeDB(n, d){
  var r = {bat:0, batAt:0, tra:0, usr:0, acc:0};
  (d.ciclos || []).forEach(function(c){ var i = n.ciclos.findIndex(function(x){ return x.id === c.id; });
    if (i < 0) { n.ciclos.push(c); r.bat++; return; }
    var a = n.ciclos[i], ra = ST_RANK.indexOf(a.status), rb = ST_RANK.indexOf(c.status);
    if (rb > ra || (rb === ra && (c.log || []).length > (a.log || []).length)) { n.ciclos[i] = c; r.batAt++; } });
  (d.tracos || []).forEach(function(t){ if (!n.tracos.some(function(x){ return x.id === t.id; })) { n.tracos.push(t); r.tra++; } });
  (d.users || []).forEach(function(u){ if (!n.users.some(function(x){ return x.login === u.login; })) { n.users.push(u); r.usr++; } });
  var key = function(a){ return a.d + '|' + a.h + '|' + a.u + '|' + a.t; }, ks = {}; n.acc.forEach(function(a){ ks[key(a)] = 1; });
  (d.acc || []).forEach(function(a){ if (!ks[key(a)]) { n.acc.push(a); ks[key(a)] = 1; r.acc++; } });
  n.tracos.sort(function(x, y){ return (x.id > y.id) ? 1 : -1; });
  return r;
}
function download(name, data, mime){
  var blob = data instanceof Blob ? data : new Blob([data], {type:mime || 'application/octet-stream'});
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function stamp(){ var d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()); }
function dObj(br){ if (!br) return null; var a = br.split('/'); return {t:'n', v:Date.UTC(+a[2], +a[1] - 1, +a[0]) / 86400000 + 25569, z:'dd/mm/yyyy'}; }
function ymd(br){ var a = br.split('/'); return a[2] + a[1] + a[0]; }
function hObj(h){ if (!h) return null; var a = h.split(':'); return {t:'n', v:(Number(a[0]) * 60 + Number(a[1])) / 1440, z:'hh:mm'}; }
function nOrNull(x){ var v = num(x); return isNaN(v) ? null : v; }
// Linhas no layout das tabelas BD_Bateria, BD_Falha e BD_Traco (todas as colunas, na mesma ordem).
// As colunas que na BD são fórmula vêm com o valor já calculado.
var H_BAT = ['ID_BATERIA_UNICO','ID_BATERIA','DATA INJEÇÃO','TURNO INJEÇÃO','HORA INÍCIO INJEÇÃO','HORA FIM INJEÇÃO','DATA MONTAGEM','TURNO MONTAGEM','DATA DESPLACAMENTO','HORA DESPLACAMENTO','TEMPERATURA BATERIA ANTES DESPLACAR','FÁBRICA','SEQUÊNCIA','PRODUTO','ESPESSURA (mm)','TIPO PAINEL','TIPO BATERIA','ESPESSURA PLACA','QTD PRODUZIDA','NÃO INJETADO MONTAGEM','NÃO INJETADO MANUTENÇÃO','QTD APROVADA','QTD REFUGO','QTD RETRABALHO','QTD USO NO ESTADO','TAXA REFUGO %','TAXA RETRABALHO %','TAXA USO NO ESTADO %','OBSERVAÇÃO'];
var H_FAL = ['ID_FALHA','ID_BATERIA','ID_TRAÇO','DATA INJEÇÃO','TURNO','FÁBRICA','Nº PALETE','Nº PAINEL','Nº PERFIL\n(BERÇO)','PRODUTO','ESPESSURA (mm)','TIPO_PAINEL','CÓD. DEFEITO','DESCRIÇÃO DEFEITO','DISPOSIÇÃO','LOCAL_FALHA','DATA FALHA','OBSERVAÇÃO'];
var H_TRA = ['ID_TRAÇO_UNICO','ID_TRAÇO','DATA INJEÇÃO','ID_BATERIA','TURNO','FÁBRICA','Nº PALETE','Nº PAINEL INICIAL','Nº PAINEL FINAL','ESPESSURA (mm)','TIPO_PAINEL','DENSIDADE (kg/m³)','FLOW (cm)','DENSIDADE EPS','TEMPO BATIDA (min)','TEMPERATURA ÁGUA','TEMPERATURA TRAÇO','TEMPERATURA MISTURADOR','QTD PRODUZIDA','QTD REPROVADA','QTD APROVADA','TAXA REFUGO %','FORNECEDOR EPS','FORNECEDOR CIMENTO','OBSERVAÇÃO','TESTE'];
var FAB = 'SP - Rio Claro';
function prodOf(c, p){ var k = skuF((c.sku || [])[p - 1]); return k ? {nome:'PAINEL DE CONCRETO LEVE ' + k.d, e:k.e, t:k.t} : {nome:'', e:espN(c.esp), t:palKinds(c.tipo)[p - 1]}; }
function bdRows(ciclos, tracos){
  var B = [], F = [], T = [], tById = {}; tracos.forEach(function(t){ tById[t.id] = t; });
  ciclos.forEach(function(c){
    var dInj = c.injD || c.data, tInj = c.injT || c.turno, per = capOf(c.esp), grp = {}, ord = [];
    [1,2,3,4].forEach(function(p){ var pr = prodOf(c, p), k = pr.nome || ('P' + p); if (!grp[k]) { grp[k] = {pr:pr, pals:[]}; ord.push(k); } grp[k].pals.push(p); });
    ord.forEach(function(k){ var g = grp[k], xs = c.pos.filter(function(x){ return g.pals.indexOf(x.p) >= 0; });
      var prod = xs.filter(function(x){ return x.mont && x.traco; }).length, nmMont = xs.filter(function(x){ return !x.mont && x.nm === 'Falha de montagem'; }).length;
      var ref = xs.filter(function(x){ return x.res === 'rep' && x.disp === 'Refugo'; }).length, ret = xs.filter(function(x){ return x.res === 'rep' && x.disp === 'Retrabalho'; }).length, uso = xs.filter(function(x){ return x.res === 'rep' && x.disp === 'Uso no estado'; }).length;
      var cap = g.pals.length * per, tx = function(a){ return prod ? a / prod : null; };
      B.push(['B' + ymd(dInj) + pad(c.num) + pad(tInj) + g.pr.e + g.pr.t, c.num, dObj(dInj), tInj, hObj(c.enchIni), hObj(c.fim), dObj(c.data), c.turno, dObj(c.desmD || null), hObj(c.desmH), nOrNull(c.temp), FAB, null, g.pr.nome, g.pr.e, g.pr.t, c.tipo,
        c.placa && c.placa !== 'N/A' ? c.placa : null, prod, nmMont, Math.max(0, cap - prod - nmMont), prod - ref, ref, ret, uso, tx(ref), tx(ret), tx(uso), c.obs || null]); });
    c.pos.forEach(function(x){ if (x.res !== 'rep') return; var pr = prodOf(c, x.p), t = x.traco ? tById[x.traco] : null, cod = (x.def || '').slice(0, 2), loc = x.loc || 'Desplacamento';
      F.push(['F' + ymd(dInj) + pad(c.num) + pad(tInj) + x.p + x.n + cod, c.num, t ? t.n : null, dObj(dInj), tInj, FAB, x.p, x.n, c.conj || null, pr.nome, pr.e, pr.t, cod || null, (x.def || '').slice(5) || null, x.disp || null, loc, dObj(x.falD || (loc === 'Desplacamento' ? dInj : null)), null]); });
    var pairs = {}, pk = [];
    c.pos.forEach(function(x){ if (!x.mont || !x.traco) return; var k = x.traco + '|' + x.p; if (!pairs[k]) { pairs[k] = {t:x.traco, p:x.p, ns:[], rep:0}; pk.push(k); } pairs[k].ns.push(x.n); if (x.res === 'rep') pairs[k].rep++; });
    pk.forEach(function(k){ var q = pairs[k], t = tById[q.t]; if (!t) return; var pr = prodOf(c, q.p), np = q.ns.length;
      T.push(['T' + ymd(t.data) + pad(t.n), t.n, dObj(t.data), c.num, t.turno, FAB, q.p, Math.min.apply(null, q.ns), Math.max.apply(null, q.ns), pr.e, pr.t, nOrNull(t.dens), nOrNull(t.flow), nOrNull(t.densEps), nOrNull(t.tempo), nOrNull(t.tAgua), nOrNull(t.tTraco), nOrNull(t.tMist), np, q.rep, np - q.rep, np ? q.rep / np : null, t.fornEps || null, t.fornCim || null, null, t.teste ? 'Sim' : 'Não']); });
  });
  return {B:B, F:F, T:T};
}
function sheetOf(H, rows){
  var X = window.XLSX, aoa = [H].concat(rows.map(function(r){ return r.map(function(v){ return v && v.t === 'n' ? v.v : v; }); }));
  var ws = X.utils.aoa_to_sheet(aoa);
  rows.forEach(function(r, ri){ r.forEach(function(v, ci){ var ref = X.utils.encode_cell({r:ri + 1, c:ci}), cell = ws[ref]; if (!cell) return;
    if (v instanceof Date) cell.z = 'dd/mm/yyyy'; else if (v && v.t === 'n') cell.z = v.z; else if (typeof v === 'number' && /TAXA/.test(H[ci])) cell.z = '0.0%'; }); });
  ws['!cols'] = H.map(function(h){ return {wch:Math.max(10, Math.min(34, h.length + 2))}; });
  return ws;
}
function exportXlsx(ciclos, tracos, tag){
  if (!window.XLSX) return 'A biblioteca de Excel não carregou.';
  var R = bdRows(ciclos, tracos), X = window.XLSX, wb = X.utils.book_new();
  X.utils.book_append_sheet(wb, sheetOf(H_BAT, R.B), 'BATERIA');
  X.utils.book_append_sheet(wb, sheetOf(H_FAL, R.F), 'FALHAS');
  X.utils.book_append_sheet(wb, sheetOf(H_TRA, R.T), 'TRAÇO');
  var out = X.write(wb, {bookType:'xlsx', type:'array'});
  var d0 = new Date(); download('BD_apontamento_' + d0.getFullYear() + '-' + pad(d0.getMonth() + 1) + '-' + pad(d0.getDate()) + '_' + pad(d0.getHours()) + pad(d0.getMinutes()) + pad(d0.getSeconds()) + (tag === 'completo' ? '_completo' : '') + '.xlsx', out, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  return {b:R.B.length, f:R.F.length, t:R.T.length};
}

// ===== Nuvem: Supabase (PostgREST + Auth) =====
// Cada aparelho entra uma vez com a conta do aparelho (Supabase Auth). Cada pessoa entra no app com usuário + senha (tabela usuarios).
// Tabelas: baterias, tracos (id, dados jsonb, deleted, updated_at), usuarios (login, nome, perfil, ativo, ultimo, h, deleted, updated_at), registro (chave, d, h, u, onde, t).
var CLOUD_CFG = window.LW_CFG || {};
var CL = {phase:'start', msg:'', err:'', me:null, account:null, pending:0, lastSync:'', online:true, busy:false,
  semPal:false, semFrn:false, map:{bat:{}, tra:{}, usr:{}, frn:{}}, cur:{}, accSent:{}, accQ:[], ready:false, denied:false};
var TB = {bat:'baterias', tra:'tracos', usr:'usuarios', reg:'registro', pal:'paletes', frn:'fornecedores'};

function clLog(){ try { console.log.apply(console, ['[nuvem]'].concat([].slice.call(arguments))); } catch (e) {} }

var IDB = {
  db:null,
  open:function(){ var me = this; if (me.db) return Promise.resolve(me.db);
    return new Promise(function(res){ if (!window.indexedDB) { res(null); return; }
      var r = indexedDB.open('lw-apontamento-sb', 1); r.onupgradeneeded = function(){ r.result.createObjectStore('kv'); };
      r.onsuccess = function(){ me.db = r.result; res(me.db); }; r.onerror = function(){ res(null); }; }); },
  get:function(k){ return this.open().then(function(db){ if (!db) return null; return new Promise(function(res){ var t = db.transaction('kv', 'readonly').objectStore('kv').get(k); t.onsuccess = function(){ res(t.result || null); }; t.onerror = function(){ res(null); }; }); }); },
  set:function(k, v){ return this.open().then(function(db){ if (!db) return; return new Promise(function(res){ var tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = function(){ res(); }; tx.onerror = function(){ res(); }; }); }); }
};

// ---------- sessão do aparelho ----------
var SES_KEY = 'lw-sb-sessao';
function sesGet(){ try { return JSON.parse(localStorage.getItem(SES_KEY) || 'null'); } catch (e) { return null; } }
function sesSet(x){ try { if (x) localStorage.setItem(SES_KEY, JSON.stringify(x)); else localStorage.removeItem(SES_KEY); } catch (e) {} }
function authFetch(grant, body){
  return fetch(CLOUD_CFG.url + '/auth/v1/token?grant_type=' + grant, {method:'POST', headers:{apikey:CLOUD_CFG.anonKey, 'Content-Type':'application/json'}, body:JSON.stringify(body)})
    .then(function(r){ return r.json().then(function(j){ if (!r.ok) { var e = new Error(j.error_description || j.msg || j.error || ('HTTP ' + r.status)); e.status = r.status; throw e; }
      var x = {at:j.access_token, rt:j.refresh_token, exp:Date.now() + (j.expires_in || 3600) * 1000, email:(j.user && j.user.email) || ''}; sesSet(x); return x; }); });
}
var REFRESHING = null;
function getToken(){
  var x = sesGet(); if (!x) return Promise.reject(Object.assign(new Error('Aparelho desconectado.'), {status:401}));
  if (x.exp - Date.now() > 60000) return Promise.resolve(x.at);
  if (!REFRESHING) REFRESHING = authFetch('refresh_token', {refresh_token:x.rt}).then(function(n){ n.email = n.email || x.email; sesSet(n); REFRESHING = null; return n.at; },
    function(e){ REFRESHING = null; if (e.status === 400 || e.status === 401) { sesSet(null); CL.phase = 'signin'; CL.ready = false; refreshUI(); } throw e; });
  return REFRESHING;
}
function devSignIn(email, pass){
  CL.err = ''; CL.phase = 'loading'; CL.msg = 'Conectando o aparelho…'; refreshUI();
  return authFetch('password', {email:String(email || '').trim(), password:pass}).then(function(){ cloudStart(); })
    .catch(function(e){ CL.phase = 'signin'; CL.err = /invalid/i.test(e.message) ? 'E-mail ou senha da conta do aparelho incorretos. Aqui não é o seu usuário do app: use a conta do aparelho (ex.: tablets@…).' : (e.message || String(e)); refreshUI(); });
}
function signIn(){ sesSet(null); CL.ready = false; CL.phase = 'signin'; CL.err = ''; clearTimeout(POLL_T); refreshUI(); }

function api(method, path, body, prefer){
  return getToken().then(function(tk){
    var h = {apikey:CLOUD_CFG.anonKey, Authorization:'Bearer ' + tk, Accept:'application/json'};
    if (body !== undefined) h['Content-Type'] = 'application/json';
    if (prefer) h.Prefer = prefer;
    return fetch(CLOUD_CFG.url + '/rest/v1/' + path, {method:method, headers:h, body:body === undefined ? undefined : JSON.stringify(body)});
  }).then(function(r){
    if (r.status === 204) return null;
    return r.text().then(function(t){ var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
      if (!r.ok) { var err = new Error((j && (j.message || j.msg)) || ('HTTP ' + r.status)); err.status = r.status; throw err; }
      return j; });
  });
}

// ---------- conversão ----------
function usrRow(u){ return {login:u.login, nome:u.nome || '', perfil:u.perfil || '', ativo:!!u.ativo, ultimo:u.ultimo || '', h:u.h || '', deleted:false}; }
function usrFrom(r){ return {login:r.login, nome:r.nome || r.login, perfil:r.perfil || 'Qualidade', ativo:r.ativo !== false, ultimo:r.ultimo || '', h:r.h || ''}; }
function accKey(a){ return [a.d, a.h, a.u, a.onde, a.t].join('|').slice(0, 200); }

// ---------- leitura incremental (updated_at) ----------
function readTable(k){
  var cur = CL.cur[k], all = [], step = 1000;
  var col = k === 'reg' ? 'criado' : 'updated_at';
  function page(off){
    var q = TB[k] + '?select=*&order=' + col + '.asc&limit=' + step + '&offset=' + off + (cur ? '&' + col + '=gte.' + encodeURIComponent(cur) : '');
    return api('GET', q).then(function(rows){ all = all.concat(rows || []); if ((rows || []).length === step) return page(off + step); });
  }
  return page(0).then(function(){ if (all.length) CL.cur[k] = all[all.length - 1][col]; return all; });
}
function applyRemote(k, rows){
  var app = window.__app; if (!app || !rows.length) return;
  if (k === 'pal') { app.setState(function(s){ var arr = s.paletes.slice(); // paletes: gravados na hora por js/expedicao.js, sem fila local
    rows.forEach(function(r){ var i = arr.findIndex(function(o){ return o.id === r.id; }); if (r.deleted || !r.dados) { if (i >= 0) arr.splice(i, 1); return; } if (i >= 0) arr[i] = r.dados; else arr.push(r.dados); });
    return {paletes:arr}; }); return; }
  var M = CL.map[k];
  app.setState(function(s){
    if (k === 'reg') { var acc = s.acc.slice(), mud = false;
      rows.forEach(function(r){ if (CL.accSent[r.chave]) return; CL.accSent[r.chave] = 1; acc.push({d:r.d, h:r.h, u:r.u, onde:r.onde, t:r.t}); mud = true; });
      return mud ? {acc:acc} : {}; }
    var arr = k === 'bat' ? s.ciclos.slice() : k === 'tra' ? s.tracos.slice() : k === 'frn' ? (s.forns || []).slice() : s.users.slice();
    var keyOf = k === 'usr' ? function(o){ return o.login; } : function(o){ return String(o.id); };
    rows.forEach(function(r){
      var ak = k === 'usr' ? r.login : String(r.id);
      if (M[ak] && M[ak].dirty) return; // alteração local ainda não enviada: mantém a local
      if (r.deleted) { delete M[ak]; arr = arr.filter(function(o){ return keyOf(o) !== ak; }); M[ak] = {json:'__del'}; return; }
      var obj = k === 'usr' ? usrFrom(r) : r.dados; if (!obj) return;
      M[ak] = {json:JSON.stringify(obj)};
      var i = arr.findIndex(function(o){ return keyOf(o) === ak; });
      if (i >= 0) arr[i] = obj; else arr.push(obj);
    });
    var o = {};
    if (k === 'bat') o.ciclos = arr; else if (k === 'frn') o.forns = arr; else if (k === 'tra') { arr.sort(function(a, b){ return (a.id > b.id) ? 1 : -1; }); o.tracos = arr; } else o.users = arr;
    return o;
  });
}

// ---------- escrita ----------
var PUSHING = false, PUSH_AGAIN = false, PUSH_T = null;
function markDirty(s){
  var scan = function(k, arr, keyOf){ var M = CL.map[k], seen = {};
    arr.forEach(function(o){ var ak = keyOf(o), js = JSON.stringify(o); seen[ak] = 1; var m = M[ak];
      if (!m || m.json !== js) M[ak] = {json:m ? m.json : null, dirty:true, obj:o}; });
    Object.keys(M).forEach(function(ak){ if (seen[ak] || M[ak].json === '__del') return; if (M[ak].json !== null || M[ak].dirty) { M[ak].dirty = true; M[ak].del = true; M[ak].obj = null; } }); };
  scan('bat', s.ciclos || [], function(o){ return String(o.id); });
  scan('tra', s.tracos || [], function(o){ return String(o.id); });
  scan('usr', s.users || [], function(o){ return o.login; });
  if (!CL.semFrn) scan('frn', s.forns || [], function(o){ return String(o.id); });
  (s.acc || []).forEach(function(a){ var ak = accKey(a); if (!CL.accSent[ak]) { CL.accSent[ak] = 'novo'; CL.accQ.push({k:ak, a:a}); } });
}
function cloudAfterUp(s){
  if (!CL.ready) return;
  markDirty(s); countPending(); saveCache();
  clearTimeout(PUSH_T); PUSH_T = setTimeout(pushAll, 500);
}
function countPending(){ var n = CL.accQ.length; ['bat','tra','usr','frn'].forEach(function(k){ Object.keys(CL.map[k]).forEach(function(ak){ if (CL.map[k][ak].dirty) n++; }); }); CL.pending = n; }
function pushAll(){
  if (PUSHING) { PUSH_AGAIN = true; return Promise.resolve(); }
  PUSHING = true; var falhou = false, chain = Promise.resolve();
  ['tra','bat','usr','frn'].forEach(function(k){
    if (k === 'frn' && CL.semFrn) return;
    var M = CL.map[k], rows = [], keys = [];
    Object.keys(M).forEach(function(ak){ var m = M[ak]; if (!m.dirty) return; keys.push([ak, m.obj ? JSON.stringify(m.obj) : '__del']);
      if (m.del) rows.push(k === 'usr' ? {login:ak, nome:'', perfil:'', ativo:false, ultimo:'', h:'', deleted:true} : {id:ak, dados:null, deleted:true});
      else rows.push(k === 'usr' ? usrRow(m.obj) : {id:ak, dados:m.obj, deleted:false}); });
    if (!rows.length) return;
    chain = chain.then(function(){ if (falhou) return;
      return api('POST', TB[k] + '?on_conflict=' + (k === 'usr' ? 'login' : 'id'), rows, 'resolution=merge-duplicates,return=minimal').then(function(){
        keys.forEach(function(kv){ var m = M[kv[0]]; if (!m) return; var now = m.obj ? JSON.stringify(m.obj) : '__del';
          if (now === kv[1]) { m.json = kv[1]; m.dirty = false; m.del = false; m.obj = null; } });
      }).catch(function(e){ falhou = true; CL.err = e.message || String(e); clLog('falha ao gravar', k, e); }); });
  });
  var q = CL.accQ.slice();
  if (q.length) chain = chain.then(function(){ if (falhou) return;
    return api('POST', TB.reg + '?on_conflict=chave', q.map(function(x){ return {chave:x.k, d:x.a.d || '', h:x.a.h || '', u:x.a.u || '', onde:x.a.onde || '', t:x.a.t || ''}; }), 'resolution=ignore-duplicates,return=minimal').then(function(){
      q.forEach(function(x){ CL.accSent[x.k] = 1; }); CL.accQ = CL.accQ.filter(function(x){ return CL.accSent[x.k] !== 1; });
    }).catch(function(e){ falhou = true; CL.err = e.message || String(e); }); });
  return chain.then(function(){
    PUSHING = false; countPending();
    CL.online = !falhou || CL.online; if (!falhou) { CL.err = ''; CL.lastSync = hhmm(); }
    saveCache(); refreshUI();
    if (PUSH_AGAIN) { PUSH_AGAIN = false; return pushAll(); }
    if (falhou) { CL.online = false; clearTimeout(PUSH_T); PUSH_T = setTimeout(pushAll, 15000); }
  });
}

// ---------- sincronização ----------
var POLL_T = null;
function pullAll(){
  if (CL.busy) return Promise.resolve();
  CL.busy = true; var ok = true, chain = Promise.resolve();
  ['usr','tra','bat','pal','frn','reg'].forEach(function(k){ chain = chain.then(function(){ return readTable(k).then(function(rows){ if (k === 'pal') CL.semPal = false; if (k === 'frn') CL.semFrn = false; applyRemote(k, rows); }).catch(function(e){
    if (k === 'pal' && (e.status === 403 || e.status === 404)) { CL.semPal = true; return; }
    if (k === 'frn' && (e.status === 403 || e.status === 404)) { CL.semFrn = true; return; } // tabela fornecedores ainda não criada: usa a lista padrão // tabela paletes ainda não criada: o resto do app segue normal
    if (e.status === 401 || e.status === 403) CL.denied = true; ok = false; CL.err = e.message || String(e); clLog('falha ao ler', k, e); }); }); });
  return chain.then(function(){ CL.busy = false; CL.online = ok; if (ok) { CL.lastSync = hhmm(); if (!CL.pending) CL.err = ''; } saveCache(); refreshUI(); });
}
function schedulePoll(){ clearTimeout(POLL_T); POLL_T = setTimeout(function(){ (document.hidden || !CL.ready ? Promise.resolve() : pullAll()).then(function(){ if (CL.pending) pushAll(); if (CL.ready) schedulePoll(); }); }, CLOUD_CFG.pollMs || 5000); }
function refreshUI(){ var app = window.__app; if (!app) return; updateMe(); app.forceUpdate(); }
function updateMe(){ var app = window.__app; if (!app) return; var lg = app.state.user; CL.me = lg ? ((app.state.users || []).find(function(u){ return u.login === lg; }) || null) : null;
  var x = sesGet(); CL.account = x ? {username:x.email} : null; }

var CACHE_T = null;
function saveCache(){ clearTimeout(CACHE_T); CACHE_T = setTimeout(function(){ var app = window.__app; if (!app) return; var s = app.state;
  IDB.set('cache', {v:3, url:CLOUD_CFG.url, ciclos:s.ciclos, tracos:s.tracos, users:s.users, acc:s.acc.slice(-3000), paletes:s.paletes, forns:s.forns, map:CL.map, cur:CL.cur, accSent:CL.accSent, accQ:CL.accQ}); }, 400); }

function cloudStart(){
  if (!CLOUD_CFG.url || !CLOUD_CFG.anonKey) { CL.phase = 'error'; CL.err = 'O app ainda não foi configurado (falta o endereço do Supabase em config.js).'; refreshUI(); return; }
  if (!sesGet()) { CL.phase = 'signin'; refreshUI(); return; }
  CL.phase = 'loading'; CL.msg = 'Carregando dados…'; refreshUI();
  IDB.get('cache').then(function(c){
    var temCache = c && c.v === 3 && c.url === CLOUD_CFG.url;
    if (temCache) { CL.map = c.map || CL.map; CL.cur = c.cur || {}; CL.accSent = c.accSent || {}; CL.accQ = c.accQ || [];
      window.__app.setState({ciclos:c.ciclos || [], tracos:c.tracos || [], users:c.users || [], acc:c.acc || [], paletes:c.paletes || [], forns:c.forns || []}); CL.map.frn = CL.map.frn || {}; countPending(); }
    return pullAll().then(function(){
      if (CL.denied && !temCache) { CL.phase = 'noaccess'; refreshUI(); return; }
      CL.ready = true; CL.phase = 'ready';
      if (CL.pending) pushAll();
      refreshUI(); schedulePoll();
    });
  }).catch(function(e){ CL.phase = 'error'; CL.err = (e && e.message) || String(e); clLog(e); refreshUI(); });
}
window.addEventListener('online', function(){ if (CL.ready) pullAll().then(function(){ if (CL.pending) pushAll(); }); });
document.addEventListener('visibilitychange', function(){ if (!document.hidden && CL.ready) pullAll(); });

function cloudStatus(){
  if (!CL.ready) return '';
  if (CL.pending && (!CL.online || CL.err)) return 'Sem conexão · ' + CL.pending + ' alteração(ões) aguardando envio';
  if (CL.pending) return 'Enviando ' + CL.pending + ' alteração(ões)…';
  if (!CL.online) return 'Sem conexão · mostrando últimos dados salvos';
  return 'Sincronizado' + (CL.lastSync ? ' às ' + CL.lastSync : '');
}

class Component extends DCLogic {
  constructor(props){ super(props); this.state = initState(); }
  componentDidMount(){ var self = this; this._clock = setInterval(function(){ self.forceUpdate(); }, 30000); }
  componentWillUnmount(){ clearInterval(this._clock); clearTimeout(this._t); }
  up(fn, toast){ var self = this; this.setState(function(s){ var n = JSON.parse(JSON.stringify(s)); fn(n); if (toast) n.toast = toast; return n; }); cloudAfterUp(this.state); if (toast) { clearTimeout(this._t); this._t = setTimeout(function(){ self.setState({toast:''}); }, 3200); } }
  cur(n){ var st = STEPS[n.screen]; if (!st) return null; return n.ciclos.find(function(c){ return c.id === n.selId && st.indexOf(c.status) >= 0; }) || null; }
  tFind(s, id){ return s.tracos.find(function(t){ return t.id === id; }); }
  pals(c, mode, s, clickFor, skuSet){
    var self = this;
    var tix = function(id){ var i = s.tracos.findIndex(function(t){ return t.id === id; }); return i < 0 ? 0 : i % 6; };
    return [1,3,2,4].map(function(p){
      var kind = palKind(c, p - 1), sk = skuF((c.sku || [])[p - 1]);
      var cells = [];
      c.pos.forEach(function(x, i){
        if (x.p !== p) return;
        var bg = '#fff', bd = '#c3cdd9', col = '#13263f', sub = '', t = x.traco ? self.tFind(s, x.traco) : null;
        if (mode === 'res' && x.mont && !x.traco) { bg = 'repeating-linear-gradient(45deg,#f6efe2,#f6efe2 4px,#ecdfc6 4px,#ecdfc6 8px)'; bd = '#d8c7a6'; col = '#7a6a4a'; sub = 'NI'; }
        else if (!x.mont) { if (x.nm === 'Falha de montagem') { bg = 'repeating-linear-gradient(45deg,#fbeeee,#fbeeee 4px,#f3dcdc 4px,#f3dcdc 8px)'; bd = '#d9a3a3'; col = '#8f1f1f'; sub = 'MONT'; } else if (x.nm === 'Manutenção') { bg = 'repeating-linear-gradient(45deg,#fdf4e1,#fdf4e1 4px,#f6e4bd 4px,#f6e4bd 8px)'; bd = '#d6b56a'; col = '#6b4a00'; sub = 'MANUT'; } else { bg = 'repeating-linear-gradient(45deg,#eef0f3,#eef0f3 4px,#e1e5ea 4px,#e1e5ea 8px)'; bd = '#d5dbe2'; col = '#7b8796'; sub = 'NM'; } }
        else if (mode === 'traco') { if (t) { bg = TC[tix(x.traco)]; bd = TBC[tix(x.traco)]; col = '#0b1b2e'; sub = 'T' + pad(t.n); } }
        else { if (x.res === 'ok') { bg = '#dff3e7'; bd = '#3d9a68'; sub = 'OK'; } else if (x.res === 'rep') { var dc = DISPC[x.disp] || ['#fbe0e0','#c24141','#8f1f1f']; bg = dc[0]; bd = dc[1]; col = dc[2]; sub = x.def ? x.def.slice(0,2) : '?'; } else if (t) sub = 'T' + pad(t.n); }
        var bw = (mode === 'traco' && t) ? '2px' : '1px'; if (s.sel.indexOf(i) >= 0 || s.focus === i) { bw = '3px'; bd = '#0f2742'; }
        cells.push({num:pad(x.n), sub:sub, aria:'Palete ' + p + ' berço ' + x.n, style:'background:' + bg + ';border:' + bw + ' solid ' + bd + ';color:' + col, click: clickFor ? clickFor(x, i) : null});
      });
      var ops = skuSet ? skuOpts(c.tipo, c.esp, p - 1) : [];
      return {label:'Palete ' + p, kind:kind, sku: sk ? sk.id + ' · ' + sk.d : 'SKU não informado', ro:!skuSet, edit:!!skuSet, skuVal:(c.sku || [])[p - 1] || '', skuAria:'SKU do palete ' + p,
        opts:ops.length ? ops.map(function(o){ return {v:o.id, l:o.id + ' · ' + o.d}; }) : [{v:'', l:'Sem SKU nesta espessura'}], setSku: skuSet ? function(e){ skuSet(p - 1, e.target.value); } : null, kindStyle:'font-size:10.5px;border-radius:4px;padding:1px 5px;margin-left:4px;' + (kind.indexOf('2P') === 0 ? 'background:#e2edf9;color:#1d5fa0' : 'background:#f2f5f9;color:#33475e'), cells:cells};
    });
  }
  chips(c, s){
    var self = this, ids = [];
    c.pos.forEach(function(x){ if (x.traco && ids.indexOf(x.traco) < 0) ids.push(x.traco); });
    return ids.map(function(id){ return self.tFind(s, id); }).filter(Boolean).sort(function(a, b){ return a.hora < b.hora ? -1 : 1; }).map(function(t){
      var ix = s.tracos.indexOf(t) % 6, bad = out(t);
      var ps = {}; c.pos.forEach(function(x){ if (x.traco === t.id) { ps[x.p] = ps[x.p] || []; ps[x.p].push(x.n); } });
      var range = Object.keys(ps).map(function(p){ var a = ps[p]; return 'P' + p + ' ' + pad(Math.min.apply(null, a)) + '–' + pad(Math.max.apply(null, a)); }).join(', ');
      return {label:tLabel(t), range:range, dens:t.dens + ' kg/m³ · ' + t.flow + ' cm' + (bad ? ' · fora da faixa' : ''),
        style:'background:' + TC[ix] + ';border:' + (bad ? '2px solid #d9a400' : '2px solid ' + TBC[ix]),
        open:function(){ self.up(function(n){ n.modal = 'traco'; n.mTid = t.id; }); }};
    });
  }
  renderVals(){
    var s = this.state, self = this, sc = s.screen, st = STEPS[sc];
    var isStep = !!st, cur = this.cur(s);
    var ME = s.user || USER;
    var isAdmU = ((s.users.find(function(u){ return u.login === ME; }) || {}).perfil) === 'Administrador';
    var log = function(c, t){ c.log.push({h:hhmm(), d:hoje(), u:ME, t:t}); };
    var navItem = function(k, label, cnt){ var on = k === sc && !(s.nbOpen && k === 'montagem');
      return {label:label, count:cnt,
        style:'display:flex;justify-content:space-between;align-items:center;gap:6px;min-height:44px;padding:0 12px;border:0;border-radius:10px;cursor:pointer;font:600 14px Inter,system-ui,sans-serif;text-align:left;' + (on ? 'background:linear-gradient(180deg,#2b7be0,#1a5ca6);color:#fff;box-shadow:0 4px 12px rgba(26,92,166,.28)' : 'background:transparent;color:#24384f'),
        badge:(cnt === '' ? 'display:none;' : '') + 'min-width:22px;text-align:center;border-radius:999px;padding:2px 6px;font-size:12px;' + (on ? 'background:#fff;color:#1d5fa0' : 'background:#e6ebf1;color:#33475e'),
        go:function(){ self.up(function(n){ n.screen = k; n.sel = []; n.focus = null; n.draft = null; n.modal = null; n.nbOpen = false; n.tab = 'vis'; n.page = 0; var stp = STEPS[k]; var f = stp ? n.ciclos.find(function(c){ return stp.indexOf(c.status) >= 0; }) : null; n.selId = f ? f.id : null; }); }}; };
    var v = {clock:hoje() + ' ' + hhmm(), turnoNow:turnoAgora(), delBtnLbl:isAdmU ? 'Excluir bateria' : 'Excluir bateria (admin)'};
    v.nav = [['montagem','Montagem'],['injecao','Injeção'],['vd','Inspeção V/D'],['final','Inspeção Final']].map(function(d){ return navItem(d[0], d[1], s.ciclos.filter(function(c){ return STEPS[d[0]].indexOf(c.status) >= 0; }).length); });
    v.nav2 = [navItem('tracos', 'Traços', s.tracos.length), navItem('export', 'Baterias e exportação', s.ciclos.filter(function(c){ return c.status === 'Concluída'; }).length), navItem('paineis', 'Painéis', s.ciclos.reduce(function(t, c){ return t + ((c.injD || c.data) === hoje() ? c.pos.filter(injetado).length : 0); }, 0)), navItem('insumos', 'Insumos', '')];
    v.cards = isStep ? s.ciclos.filter(function(c){ return st.indexOf(c.status) >= 0; }).map(function(c){
      var on = cur && c.id === cur.id;
      return {title:'Bateria ' + pad(c.num), status:c.status, chip:chip(c.status).replace('align-self:flex-start;', ''),
        style:'display:flex;align-items:center;gap:8px;white-space:nowrap;padding:0 12px;min-height:44px;border-radius:10px;cursor:pointer;font:500 14px Inter,system-ui,sans-serif;color:#13263f;background:#fff;' + (on ? 'border:2px solid #1d5fa0' : 'border:1px solid #e6ebf1'),
        pick:function(){ self.up(function(n){ n.etqP = 0; n.selId = c.id; n.sel = []; n.focus = null; n.draft = null; n.nbOpen = false; n.tab = 'vis'; }); }};
    }) : [];
    Object.assign(v, {isStep:isStep, isList:!isStep && sc !== 'paineis' && sc !== 'insumos', isIns:sc === 'insumos', isKg:sc === 'insumos' && s.insTab !== 'uso', isUso:sc === 'insumos' && s.insTab === 'uso', ip:sc === 'insumos' && s.insTab === 'uso' ? telaInsumos(s, self) : {}, kg:sc === 'insumos' && s.insTab !== 'uso' ? telaKg(s, self) : {}, insTabs:[['kg','Kg por painel'],['uso','Consumo por bateria']].map(function(t){ var on = (s.insTab === 'uso' ? 'uso' : 'kg') === t[0]; return {l:t[1], st:'min-height:46px;border-radius:10px;cursor:pointer;font:700 14px Inter,system-ui,sans-serif;white-space:nowrap;padding:0 16px;border:2px solid #1a5ca6;' + (on ? 'background:linear-gradient(180deg,#2b7be0,#1a5ca6);color:#fff;box-shadow:0 4px 12px rgba(26,92,166,.30)' : 'background:#fff;color:#1a5ca6'), go:function(){ self.up(function(n){ n.insTab = t[0]; }); }}; }), isPnl:sc === 'paineis', pn:sc === 'paineis' ? telaPaineis(s, self) : {}, isExport:sc === 'export', isTracos:sc === 'tracos', noCards:isStep && v.cards.length === 0, isMont:sc === 'montagem', defs:DEFS, letters:LET.split(''),
      listTitle:{montagem:'Em montagem', injecao:'Prontas e em injeção', vd:'Em cura e em inspeção', final:'Aguardando inspeção final'}[sc] || '',
      toast:s.toast, hasToast:!!s.toast, draft:s.draft || {}, nb:s.nb, tempIn:s.tempIn, f:s.f,
      pals:[], legend:[], tracoChips:[], focus:{}, dimPals:[], dispBtns:[], insRows:[]});
    var cnt = {nmQ:0, nmM:0, mont:0, naoMont:0, comTraco:0, semTraco:0, ok:0, rep:0, ref:0, ret:0, uso:0, pend:0};
    if (cur) cur.pos.forEach(function(x){ if (!x.mont) { cnt.naoMont++; if (x.nm === 'Falha de montagem') cnt.nmQ++; else if (x.nm === 'Manutenção') cnt.nmM++; return; } cnt.mont++; if (x.traco) cnt.comTraco++; else cnt.semTraco++; if (x.res === 'ok') cnt.ok++; else if (x.res === 'rep') { cnt.rep++; if (x.disp === 'Retrabalho') cnt.ret++; else if (x.disp === 'Uso no estado') cnt.uso++; else cnt.ref++; } else if (x.traco) cnt.pend++; });
    v.cnt = cnt; v.hasCur = !!cur; v.noCur = !cur;
    v.emptyTitle = sc === 'montagem' ? 'Monte uma nova bateria' : 'Selecione uma bateria';
    v.emptyText = sc === 'montagem' ? 'Preencha os dados ao lado. A bateria aparece para a Injeção quando a montagem for finalizada.' : 'As baterias pendentes desta etapa aparecem acima.';
    var draftOn = !!s.draft, inVd = sc === 'vd' && cur && cur.status === 'Em inspeção V/D';
    if (cur) {
      v.curTitle = 'Bateria ' + pad(cur.num); v.curNum = pad(cur.num); v.curConj = cur.conj;
      v.curSub = modelo(cur.tipo) + ' · ' + cur.esp + ' · placa ' + cur.placa + ' · ' + cnt.mont + ' posições · ' + cur.data + ' T' + cur.turno;
      v.curStatus = cur.status; v.curChip = chip(cur.status); v.curFim = cur.fim || '—'; v.curCura = curaTxt(cur);
      v.mapHint = {montagem:'toque: montado / não montado', injecao: draftOn ? 'toque nos berços deste traço' : 'cor = traço', vd: cur.status === 'Em cura' ? 'registre o desmolde' : (cur.status === 'Etiquetas pendentes' ? 'NI = não injetado' : 'toque no painel · NI = não injetado'), final:'toque para alterar o status'}[sc];
      var mode = (sc === 'injecao' || sc === 'montagem') ? 'traco' : 'res';
      var clickFor = function(x, i){
        if (sc === 'montagem') return function(){ if (!x.mont) { self.up(function(n){ var c = self.cur(n); var q = c.pos[i]; q.mont = true; q.nm = ''; log(c, 'P' + q.p + '.' + q.n + ' voltou a ser montado'); }); } else { self.up(function(n){ n.modal = 'nm'; n.nmIdx = i; }); } };
        if (!x.mont) return null;
        if (sc === 'injecao' && draftOn) return function(){ self.up(function(n){ var k = n.sel.indexOf(i); if (k >= 0) n.sel.splice(k, 1); else n.sel.push(i); }); };
        if ((inVd || sc === 'final') && x.traco) return function(){ self.up(function(n){ n.focus = i; n.tab = 'vis'; }); };
        return null;
      };
      v.pals = this.pals(cur, mode, s, clickFor, sc === 'montagem' ? function(p, val){ self.up(function(n){ var c = self.cur(n); if (c.sku[p] !== val) log(c, 'SKU do palete ' + (p + 1) + ' alterado para ' + (val || 'vazio')); c.sku[p] = val; }); } : null);
      v.tracoChips = this.chips(cur, s); v.tracoCount = v.tracoChips.length; v.showTracos = v.tracoChips.length > 0;
      v.legend = mode === 'traco'
        ? [{label:'Sem traço', dot:'width:12px;height:12px;border-radius:3px;border:1px solid #c3cdd9;background:#fff'},{label:'Cor = traço (T = nº do traço)', dot:'width:12px;height:12px;border-radius:3px;background:' + TC[0] + ';border:1px solid ' + TBC[0]},{label:'NM = não montado', dot:'width:12px;height:12px;border-radius:3px;background:#e1e5ea'},{label:'MONT / MANUT = motivo', dot:'width:12px;height:12px;border-radius:3px;background:#f3dcdc;border:1px solid #d6b56a'}]
        : [{label:'Aprovado', dot:'width:12px;height:12px;border-radius:3px;background:#dff3e7;border:1px solid #3d9a68'},{label:'Refugo', dot:'width:12px;height:12px;border-radius:3px;background:#fbe0e0;border:1px solid #c24141'},{label:'Retrabalho', dot:'width:12px;height:12px;border-radius:3px;background:#fdf0c2;border:1px solid #c99a06'},{label:'Uso no estado', dot:'width:12px;height:12px;border-radius:3px;background:#dbe8fb;border:1px solid #2f6fb3'},{label:'Pendente', dot:'width:12px;height:12px;border-radius:3px;background:#fff;border:1px solid #c3cdd9'}];
      v.cantFinishEnch = cnt.comTraco === 0;
      v.enchHint = cnt.semTraco > 0 ? cnt.semTraco + ' berço(s) sem traço. Se finalizar assim, eles ficam como não injetados.' : 'Todos os berços têm traço.';
      var repIncomplete = cur.pos.some(function(x){ return x.res === 'rep' && (!x.def || !x.disp); });
      var DM = dimsFor(cur.esp), inj = [0,1,2,3].map(function(p){ return palInj(cur, p); }), dimReq = 5 * inj.filter(Boolean).length;
      var dimDone = 0, dimBad = []; cur.dims.forEach(function(dd, p){ if (!inj[p]) return; DM.forEach(function(d){ if (dd[d.k] !== '') dimDone++; if (dimOut(d, dd[d.k])) dimBad.push(d.l + ' P' + (p + 1)); }); });
      v.dimDone = dimDone; v.dimReq = dimReq; v.dimAlert = dimBad.length > 0; v.dimAlertTxt = 'Fora da especificação: ' + dimBad.join(', ') + '.';
      v.cantFinishVd = cnt.pend > 0 || repIncomplete || dimDone < dimReq;
      v.vdHint = v.cantFinishVd ? 'Para finalizar: ' + [cnt.pend ? cnt.pend + ' painel(is) pendente(s)' : '', repIncomplete ? 'reprovado sem defeito ou disposição' : '', dimDone < dimReq ? (dimReq - dimDone) + ' cota(s) do dimensional' : ''].filter(Boolean).join(', ') + '.' : 'Tudo lançado.';
      v.cantConcluir = repIncomplete;
      v.dimHead = DM.map(function(d){ return {l:d.l, spec:d.spec}; });
      v.dimRows = [0,1,2,3].map(function(p){ var dd = cur.dims[p], on = inj[p], up = -1; for (var q = p - 1; q >= 0; q--) if (inj[q]) { up = q; break; }
        return {label:'Palete ' + (p + 1), note: on ? palKind(cur, p) : 'não injetado', rowStyle:'display:grid;grid-template-columns:96px repeat(5,minmax(0,1fr)) 116px;gap:8px;align-items:center;border-radius:10px;padding:6px 0;' + (on ? '' : 'opacity:.7'),
          fields:DM.map(function(d){ var bad = on && dimOut(d, dd[d.k]);
            return {val: on ? dd[d.k] : '', dis:!on, aria:d.l + ' palete ' + (p + 1), style:'width:100%;box-sizing:border-box;min-height:48px;font-size:17px;text-align:center;' + (bad ? 'border:2px solid #d9a400;background:#fff8e6' : ''),
              set:function(e){ var val = e.target.value; self.up(function(n){ self.cur(n).dims[p][d.k] = val; }); }}; }),
          noCopy:!on || up < 0, copyLabel: up >= 0 ? '↑ Replicar do P' + (up + 1) : 'Replicar de cima',
          copy:function(){ if (up < 0) return; self.up(function(n){ var c = self.cur(n); c.dims[p] = Object.assign({}, c.dims[up]); }, 'Medidas do palete ' + (up + 1) + ' copiadas para o palete ' + (p + 1) + '.'); }}; });
      if (s.focus !== null && cur.pos[s.focus]) {
        var fx = cur.pos[s.focus], ft = fx.traco ? this.tFind(s, fx.traco) : null;
        v.focus = fx; v.focusLabel = 'P' + fx.p + '-' + pad(fx.n); v.focusRep = fx.res === 'rep';
        v.focusTrShort = ft ? tLabel(ft) + (out(ft) ? ' · fora da faixa' : '') : 'Sem traço';
        v.focusTrStyle = ft && out(ft) ? 'background:#fff4d6;border:1px solid #d9a400' : 'background:#f2f4f7;border:1px solid #c3cdd9';
        v.openFocusTraco = function(){ if (ft) self.up(function(n){ n.modal = 'traco'; n.mTid = ft.id; }); };
        v.okBtn = 'flex:1;' + (fx.res === 'ok' ? 'background:#dff3e7;border:2px solid #3d9a68' : '');
        v.repBtn = 'flex:1;' + (fx.res === 'rep' ? 'background:#fbe0e0;border:2px solid #c24141' : '');
        v.dispBtns = ['Refugo','Retrabalho','Uso no estado'].map(function(dn){ var c = DISPC[dn], on = fx.disp === dn;
          return {label:dn, style:'flex:1;padding:0 6px;font-size:13px;min-height:44px;' + (on ? 'background:' + c[0] + ';border:2px solid ' + c[1] + ';color:' + c[2] : ''),
            pick:function(){ self.up(function(n){ var c2 = self.cur(n), x = c2.pos[n.focus]; if (sc === 'final' && x.disp && x.disp !== dn) log(c2, 'P' + x.p + '-' + pad(x.n) + ' mudou de ' + x.disp + ' para ' + dn); if (sc === 'final') { x.loc = 'Preparação'; x.falD = x.falD || hoje(); } x.disp = dn; }); }}; });
      }
      var mine = s.tracos.filter(function(q){ return cur.pos.some(function(x){ return x.traco === q.id; }); });
      var al = []; if (mine.some(out)) al.push(mine.filter(out).length + ' traço(s) fora da faixa'); if (Number(cur.temp) > 65) al.push('desmolde acima de 65 °C'); if (v.dimAlert) al.push('dimensional fora da especificação');
      v.alertTxt = al.length ? al.join('; ') : 'nenhum';
    }
    var hasFocus = !!(cur && s.focus !== null && cur.pos[s.focus]);
    v.pNova = sc === 'montagem' && (!cur || s.nbOpen);
    v.pMont = sc === 'montagem' && !!cur && !s.nbOpen;
    v.pInjIdle = sc === 'injecao' && !!cur && !draftOn;
    v.pInjNew = sc === 'injecao' && !!cur && draftOn && s.draft.mode === 'new';
    v.pInjReuse = sc === 'injecao' && !!cur && draftOn && s.draft.mode === 'reuse';
    v.pCura = sc === 'vd' && !!cur && cur.status === 'Em cura';
    v.pVd = !!inVd;
    v.pFinal = sc === 'final' && !!cur;
    v.showCounts = v.pFinal || (v.pVd && s.tab === 'vis');
    v.showEditor = hasFocus && (v.pFinal || (v.pVd && s.tab === 'vis'));
    v.showPickHint = !hasFocus && (v.pFinal || (v.pVd && s.tab === 'vis'));
    v.showDim = v.pVd && s.tab === 'dim';
    var tabBase = 'flex:1;min-height:52px;border-radius:10px;cursor:pointer;font:700 15px Inter,system-ui,sans-serif;white-space:nowrap;padding:0 8px;';
    var tabOn = 'border:2px solid #1a5ca6;background:linear-gradient(180deg,#2b7be0,#1a5ca6);color:#fff;box-shadow:0 4px 12px rgba(26,92,166,.30)', tabOff = 'border:2px solid #1a5ca6;background:#fff;color:#1a5ca6';
    var visPronto = !!(v.pVd && cnt.pend === 0 && !(cur && cur.pos.some(function(x){ return x.res === 'rep' && (!x.def || !x.disp); })));
    var dimFalta = !!(v.pVd && (v.dimDone || 0) < (v.dimReq || 0));
    v.vdNudge = visPronto && dimFalta && s.tab === 'vis';
    v.visTag = visPronto ? '✓' : (cnt.pend ? '· ' + cnt.pend + ' pend.' : '');
    v.dimTag = dimFalta ? (v.dimDone || 0) + '/' + (v.dimReq || 0) : '✓';
    v.tabVisStyle = tabBase + (s.tab === 'vis' ? tabOn : tabOff);
    v.showApprove = v.pVd && s.tab === 'vis';
    v.pEtq = sc === 'vd' && !!cur && cur.status === 'Etiquetas pendentes'; v.showEtqPick = v.pEtq;
    v.etq = {items:[]}; v.etqBtns = [];
    if (v.pEtq) { var ep = palInj(cur, s.etqP || 0) ? (s.etqP || 0) : firstInj(cur); v.etq = etqView(cur, ep);
      v.etqBtns = [0,1,2,3].map(function(p){ var on = p === ep; return {label:'P' + (p + 1) + ' · ' + palKind(cur, p), dis:!palInj(cur, p), style:'min-height:40px;padding:0 12px;' + (on ? 'background:#1d5fa0;color:#fff;border-color:#1d5fa0' : ''), pick:function(){ self.up(function(n){ n.etqP = p; }); }}; }); }
    v.onDados = v.pInjNew && s.draft.step !== 'bercos'; v.onBercos = v.pInjNew && s.draft.step === 'bercos';
    v.showForm = v.onDados; v.showDimC = v.showDim;
    v.showMap = (!!cur && !v.showForm && !v.showDimC) || v.pNova; v.noCur = !cur && !v.pNova;
    var stS = function(on, done){ return 'font-size:13px;font-weight:600;border-radius:8px;padding:8px 10px;' + (on ? 'background:#e2edf9;color:#1d5fa0' : (done ? 'background:#dff3e7;color:#1f6b43' : 'background:#f2f4f7;color:#4a5b70')); };
    v.steps = [{label:'1. Dados do traço' + (v.onBercos ? ' ✓' : ''), style:stS(v.onDados, v.onBercos)}, {label:'2. Berços que o traço encheu', style:stS(v.onBercos, false)}];
    if (v.pNova) { var pc = {tipo:s.nb.tipo, esp:s.nb.esp, sku:s.nb.sku, pos:mkPos(null, capOf(s.nb.esp))};
      v.pals = this.pals(pc, 'traco', {sel:[], focus:null, tracos:s.tracos}, null, function(p, val){ self.up(function(n){ n.nb.sku[p] = val; }); });
      v.curTitle = 'Nova bateria · prévia'; v.curSub = modelo(s.nb.tipo) + ' · ' + s.nb.esp + ' · ' + (4 * capOf(s.nb.esp)) + ' berços (' + capOf(s.nb.esp) + ' por palete)'; v.curNum = pad(Number(s.nb.num) || 1); v.curConj = s.nb.conj;
      v.curStatus = 'Ainda não criada'; v.curChip = chip('Em montagem'); v.mapHint = 'escolha o SKU de cada palete'; v.legend = []; v.showTracos = false; }
    var kStyle = function(kd){ return 'font-size:10.5px;border-radius:4px;padding:1px 5px;margin-left:4px;' + (kd.indexOf('2P') === 0 ? 'background:#e2edf9;color:#1d5fa0' : 'background:#f2f5f9;color:#33475e'); };
    var skuRows = function(tipo, esp, arr, onSet){ return [0,1,2,3].map(function(p){ var k = skuF(arr[p]), kd = k ? k.t : palKinds(tipo)[p];
      var ops = skuOpts(tipo, esp, p); return {label:'Palete ' + (p + 1) + (ops.length ? '' : ' · sem SKU cadastrado nesta espessura'), kind:kd, kindStyle:kStyle(kd), val:arr[p] || '', opts:ops.map(function(o){ return {v:o.id, l:o.id + ' · ' + o.d}; }),
        set:function(e){ var val = e.target.value; onSet(p, val); }}; }); };
    v.nbSkus = skuRows(s.nb.tipo, s.nb.esp, s.nb.sku, function(p, val){ self.up(function(n){ n.nb.sku[p] = val; }); });
    v.nbFornFalta = s.nb.tipo !== '100% SP' && !s.nb.forn;
    v.cantCriar = s.nb.sku.some(function(x){ return !x; }) || v.nbFornFalta;
    v.modBtns = [['100% SP','100% SP'],['100% 2P','100% 2P'],['Híbrido','Híbrida']].map(function(m){ var on = s.nb.tipo === m[0];
      return {label:m[1], style:'flex:1;min-height:40px;border:0;border-radius:8px;cursor:pointer;font:600 14px Inter,system-ui,sans-serif;' + (on ? 'background:#1d5fa0;color:#fff' : 'background:transparent;color:#33475e'),
        pick:function(){ self.up(function(n){ n.nb.tipo = m[0]; n.nb.sku = skuDef(m[0], n.nb.esp); }); }}; });
    if (cur) {
      v.curModelo = modelo(cur.tipo);
      v.curSkus = skuRows(cur.tipo, cur.esp, cur.sku, function(p, val){ self.up(function(n){ var c = self.cur(n); if (c.sku[p] !== val) log(c, 'SKU do palete ' + (p + 1) + ' alterado para ' + (val || 'vazio')); c.sku[p] = val; }); });
      v.curFornFalta = cur.tipo !== '100% SP' && (!cur.forn || cur.forn === 'N/A'); v.curForn = cur.forn || ''; v.curFornOpts = fornOpts(s, 'pla', cur.forn);
      v.cantFinishMont = cur.sku.some(function(x){ return !x; }) || v.curFornFalta;
      v.askDelCur = function(){ self.up(function(n){ n.modal = 'del'; n.delId = cur.id; n.delMot = ''; n.delAdm = ''; n.delPass = ''; n.delErr = ''; }); };
    }
    var dc = s.ciclos.find(function(c){ return c.id === s.delId; });
    v.mDel = s.modal === 'del' && !!dc; v.delMot = s.delMot; v.delNeedAdm = !isAdmU; v.delAdm = s.delAdm || ''; v.delPass = s.delPass || ''; v.delErr = !!s.delErr; v.delErrTxt = s.delErr || '';
    v.delAdms = s.users.filter(function(u){ return u.ativo && u.perfil === 'Administrador'; }).map(function(u){ return {v:u.login, l:u.nome + ' (' + u.login + ')'}; });
    v.noDelMot = !s.delMot || (!isAdmU && (!s.delAdm || !s.delPass));
    v.setDelAdm = function(e){ var val = e.target.value; self.up(function(n){ n.delAdm = val; n.delErr = ''; }); };
    v.setDelPass = function(e){ var val = e.target.value; self.up(function(n){ n.delPass = val; n.delErr = ''; }); };
    v.del = dc ? {title:'Bateria ' + pad(dc.num), sub:modelo(dc.tipo) + ' · ' + dc.esp + ' · ' + dc.data + ' · Turno ' + dc.turno + ' · ' + dc.status,
      warn: dc.pos.some(function(x){ return x.traco; }) ? 'A bateria já tem traços aplicados. Os traços continuam na lista de Traços, mas perdem a ligação com esta bateria.' : 'Tudo o que foi lançado nesta bateria será apagado.'} : {};
    v.tabDimStyle = tabBase + (s.tab === 'dim' ? tabOn : (v.vdNudge ? 'border:2px solid #b07d00;background:#f5c35c;color:#3d2a00;box-shadow:0 0 0 4px rgba(245,195,92,.45);animation:lwPulse 1.6s ease-in-out infinite' : tabOff));
    var busy = s.ciclos.filter(function(c){ return ['Em montagem','Pronta p/ injeção','Em injeção','Em cura'].indexOf(c.status) >= 0; }).map(function(c){ return c.num; });
    v.freeNums = []; for (var b = 1; b <= 15; b++) if (busy.indexOf(b) < 0) v.freeNums.push({v:'' + b, l:'Bateria ' + pad(b)});
    v.isSP = s.nb.tipo === '100% SP';
    v.nbPlaca = v.isSP ? 'N/A' : s.nb.placa; v.nbForn = v.isSP ? 'N/A' : s.nb.forn; v.fornPlaOpts = v.isSP ? [{v:'N/A', l:'N/A'}] : fornOpts(s, 'pla', s.nb.forn);
    v.nbFornSt = v.nbFornFalta ? 'border:2px solid #d9a400;background:#fffaf0' : '';
    v.nbHint = v.isSP ? 'Bateria 100% SP: espessura e fornecedor da placa ficam bloqueados.' : (s.nb.tipo === 'Híbrido' ? 'Híbrida: paletes 1 e 3 vêm com SKU 2P e 2 e 4 com SP; pode trocar o SKU de qualquer palete.' : 'Os SKUs vêm do cadastro de produtos (APOIO) e filtram pela espessura.');
    var last = s.tracos[s.tracos.length - 1] || {n:0, hora:'—', fornEps:'—', fornCim:'—', densEps:'—', tempo:'—', expEps:'—', tAgua:'—', tTraco:'—', tMist:'—', ins:{}, aj:{}};
    v.last = {label:tLabel(last), hora:last.hora, items:[{k:'Fornecedor EPS', v:last.fornEps},{k:'Fornecedor cimento', v:last.fornCim},{k:'Forn. superplastificante', v:last.fornSp || '—'},{k:'Forn. incorporador de ar', v:last.fornInc || '—'},{k:'Forn. fibra', v:last.fornFib || '—'},{k:'Densidade EPS', v:last.densEps},{k:'Tempo de batida', v:last.tempo + ' min'},{k:'EPS', v:last.expEps},{k:'T. água / traço / mist.', v:last.tAgua + ' / ' + last.tTraco + ' / ' + last.tMist + ' °C'}].concat(INS.map(function(i){ return {k:i.l, v:(last.ins[i.k] || '—') + ' ' + i.u}; }))};
    v.nextTraco = pad(proxTraco(s.tracos));
    v.fornEpsOpts = fornOpts(s, 'eps', (s.draft || {}).fornEps); v.fornCimOpts = fornOpts(s, 'cim', (s.draft || {}).fornCim);
    v.reuseNote = s.draft && s.draft.reused ? 'Insumos e parâmetros copiados do ' + tLabel(last) + '. Ajuste se mudou algo.' : 'Preencha insumos e parâmetros do traço.';
    var d = s.draft || {}, dn = num(d.dens), fl = num(d.flow);
    v.insRows = s.draft && s.draft.ins ? INS.map(function(i){ var fk = INS_FORN[i.k]; return {label:i.l, u:i.u, q:d.ins[i.k], a:d.aj[i.k], aq:i.l + ' quantidade', aa:i.l + ' ajuste',
      temForn:!!fk, semForn:!fk, forn:fk ? d[fk] || '' : '', fornOpts:fk ? fornOpts(s, i.k, d[fk]) : [], fornAria:'Fornecedor de ' + i.l.toLowerCase(), setForn:fk ? function(e){ var val = e.target.value; self.up(function(n){ n.draft[fk] = val; }); } : null,
      setQ:function(e){ var val = e.target.value; self.up(function(n){ n.draft.ins[i.k] = val; }); }, setA:function(e){ var val = e.target.value; self.up(function(n){ n.draft.aj[i.k] = val; }); }}; }) : [];
    var densBad = !isNaN(dn) && (dn < 430 || dn > 600), flowBad = !isNaN(fl) && (fl < 33 || fl > 40);
    v.densStyle = densBad ? 'border:2px solid #d9a400;background:#fff8e6' : '';
    v.flowStyle = flowBad ? 'border:2px solid #d9a400;background:#fff8e6' : '';
    v.rangeAlert = densBad || flowBad;
    v.rangeMsg = (densBad ? 'Densidade fora de 430–600 kg/m³. ' : '') + (flowBad ? 'Flow fora de 33–40 cm. ' : '') + 'Você pode confirmar mesmo assim.';
    v.selCount = s.sel.length;
    v.cantNext = isNaN(dn) || isNaN(fl);
    v.draftSum = s.draft ? 'Densidade ' + (d.dens || '—') + ' kg/m³ · flow ' + (d.flow || '—') + ' cm' + (d.ins && d.ins.cim ? ' · cimento ' + d.ins.cim + ' kg' : '') : '';
    v.cantConfirm = isNaN(dn) || isNaN(fl) || s.sel.length === 0;
    v.tracoOpts = s.tracos.slice().reverse().map(function(t){ var w = where(s, t.id); return {v:'' + t.id, l:tLabel(t) + ' · ' + t.data.slice(0,5) + ' ' + t.hora + ' · ' + (w.length ? w.map(function(x){ return x.bat.split(' (')[0]; }).join(', ') : 'sem bateria')}; });
    var rt = s.tracos.find(function(t){ return '' + t.id === '' + d.tid; });
    v.hasReuseInfo = !!rt;
    v.reuseInfo = rt ? tLabel(rt) + ' · ' + rt.dens + ' kg/m³ · flow ' + rt.flow + ' cm · ' + rt.fornEps + ' / ' + rt.fornCim : '';
    v.reuseWhere = rt ? where(s, rt.id).map(function(x){ return x.bat + ' ' + x.pos; }).join('; ') || 'nenhuma' : '';
    v.cantReuse = !rt || s.sel.length === 0;
    var tp = num(s.tempIn);
    v.tempAlert = !isNaN(tp) && tp > 65; v.noTemp = isNaN(tp);
    v.tempStyle = v.tempAlert ? 'border:2px solid #d9a400;background:#fff8e6' : '';
    var dates = []; s.ciclos.concat(s.tracos).forEach(function(x){ if (dates.indexOf(x.data) < 0) dates.push(x.data); }); v.dateOpts = dates.sort(function(a, b){ return a.split('/').reverse().join('') < b.split('/').reverse().join('') ? 1 : -1; });
    v.batOpts = []; for (var bb = 1; bb <= 15; bb++) v.batOpts.push({v:'' + bb, l:'Bateria ' + pad(bb)});
    var F = s.f, passDT = function(x){ return (!F.data || x.data === F.data) && (!F.turno || '' + x.turno === F.turno); };
    var cic = s.ciclos.filter(function(c){ return passDT(c) && (!F.status || c.status === F.status); }).sort(function(a, b){ return (a.data.split('/').reverse().join('') + a.turno + pad(a.num)) < (b.data.split('/').reverse().join('') + b.turno + pad(b.num)) ? 1 : -1; });
    v.expRows = cic.map(function(c){
      var pairs = {}; c.pos.forEach(function(x){ if (x.traco) pairs[x.traco + '-' + x.p] = 1; });
      var exp = c.status === 'Concluída' || c.status === 'Exportada', m = c.pos.filter(function(x){ return x.mont; }).length, o = c.pos.filter(function(x){ return x.res === 'ok'; }).length;
      return {data:c.data, turno:'T' + c.turno, bat:'Bateria ' + pad(c.num), tipo:modelo(c.tipo), status:c.status, chip:chip(c.status), aprov: exp || c.status === 'Aguardando final' ? o + ' / ' + m : '—',
        linhas: exp ? nProd(c) + ' / ' + c.pos.filter(function(x){ return x.res === 'rep'; }).length + ' / ' + Object.keys(pairs).length : '—',
        nB: nProd(c), nF: c.pos.filter(function(x){ return x.res === 'rep'; }).length, nT: Object.keys(pairs).length,
        ficha:function(){ self.up(function(n){ n.modal = 'ficha'; n.fichaId = c.id; }); }};
    });
    var trs = s.tracos.filter(function(t){ if (!passDT(t)) return false; var w = where(s, t.id);
      if (F.bat && !s.ciclos.some(function(c){ return '' + c.num === F.bat && c.pos.some(function(x){ return x.traco === t.id; }); })) return false;
      if (F.sit === 'fora' && !out(t)) return false; if (F.sit === 'ok' && out(t)) return false; if (F.sit === 'multi' && w.length < 2) return false; if (F.sit === 'teste' && !t.teste) return false; return true; })
      .sort(function(a, b){ return (a.data.split('/').reverse().join('') + a.hora) < (b.data.split('/').reverse().join('') + b.hora) ? 1 : -1; });
    v.trRows = trs.map(function(t){ var w = where(s, t.id), dB = t.dens < 430 || t.dens > 600, fB = t.flow < 33 || t.flow > 40;
      return {data:t.data, turno:'T' + t.turno, label:tLabel(t) + (t.teste ? ' · teste' : ''), hora:t.hora, dens:t.dens + ' kg/m³', flow:t.flow + ' cm', cim:(t.ins.cim || '—') + ' kg',
        densStyle:'text-align:right;' + (dB ? 'color:#8a5a00;font-weight:700;background:#fff4d6' : ''), flowStyle:'text-align:right;' + (fB ? 'color:#8a5a00;font-weight:700;background:#fff4d6' : ''),
        where: w.length ? w.map(function(x){ return x.bat.split(' (')[0] + ': ' + x.pos; }).join(' · ') : 'sem bateria',
        open:function(){ self.up(function(n){ n.modal = 'traco'; n.mTid = t.id; }); }}; });
    v.listH1 = sc === 'tracos' ? 'Traços' : 'Baterias e exportação';
    v.listP = sc === 'tracos' ? 'Todos os traços lançados, com parâmetros, insumos e onde cada um foi aplicado. Toque em Detalhes para ver tudo.' : 'Toque em "Ver ficha" para ver tudo o que foi feito na bateria. O botão grava as concluídas nas tabelas BD_Bateria, BD_Falha e BD_Traco.';
    v.listCount = sc === 'tracos' ? trs.length + ' traço(s)' : cic.length + ' bateria(s)';
    v.listEmpty = (sc === 'tracos' && trs.length === 0) || (sc === 'export' && cic.length === 0);
    var PER = 11, allR = sc === 'tracos' ? v.trRows : v.expRows, pgN = Math.max(1, Math.ceil(allR.length / PER)), pg = Math.min(s.page || 0, pgN - 1);
    if (sc === 'tracos') v.trRows = allR.slice(pg * PER, pg * PER + PER); else v.expRows = allR.slice(pg * PER, pg * PER + PER);
    v.hasPager = allR.length > PER; v.pg = pg + 1; v.pgN = pgN; v.pgPrevDis = pg === 0; v.pgNextDis = pg >= pgN - 1;
    v.pgPrev = function(){ self.up(function(n){ n.page = Math.max(0, pg - 1); }); }; v.pgNext = function(){ self.up(function(n){ n.page = Math.min(pgN - 1, pg + 1); }); };
    v.exportCount = s.ciclos.filter(function(c){ return c.status === 'Concluída'; }).length;
    v.noExport = v.exportCount === 0;
    var nmC = s.modal === 'nm' ? s.ciclos.find(function(c){ return c.id === s.selId; }) : null, nmX = nmC ? nmC.pos[s.nmIdx] : null;
    v.mNm = !!nmX; v.nmPos = nmX ? 'P' + nmX.p + '.' + nmX.n : '';
    var setNm = function(m){ return function(){ self.up(function(n){ var c = n.ciclos.find(function(q){ return q.id === n.selId; }); var q = c.pos[n.nmIdx]; q.mont = false; q.nm = m; log(c, 'P' + q.p + '.' + q.n + ' não montado (' + m + ')'); n.modal = null; }); }; };
    v.nmQual = setNm('Falha de montagem'); v.nmManut = setNm('Manutenção'); v.nmCancel = function(){ self.up(function(n){ n.modal = null; }); };
    v.mConc = s.modal === 'concluir' && sc === 'final' && !!cur; v.cc = {};
    if (v.mConc) v.cc = {title:'Bateria ' + pad(cur.num), sub:modelo(cur.tipo) + ' · ' + cur.esp + ' · enchimento ' + (cur.injD || cur.data) + ' T' + (cur.injT || cur.turno),
      ok:'' + cnt.ok, ref:'' + cnt.ref, ret:'' + cnt.ret, uso:'' + cnt.uso, alerta:v.alertTxt && v.alertTxt !== 'nenhum' ? 'Alertas: ' + v.alertTxt + '.' : ''};
    v.ccAlert = !!v.cc.alerta;
    v.mPick = s.modal === 'fichaPick'; v.pk = {title:'', rows:[]};
    if (v.mPick) { var pkL = s.ciclos.filter(function(c){ return String(c.num) === String(s.pickBat); }).slice().sort(function(x, y){ var a = String(x.data || '').split('/').reverse().join('') + (x.turno || 0) + (x.montH || ''), b = String(y.data || '').split('/').reverse().join('') + (y.turno || 0) + (y.montH || ''); return a < b ? 1 : a > b ? -1 : 0; });
      v.pk = {title:'Bateria ' + pad(s.pickBat), n:pkL.length + ' produção(ões). Escolha qual ficha abrir.', rows:pkL.map(function(c){ return {when:(c.data || '—') + ' · Turno ' + (c.turno || '—'), mod:modelo(c.tipo) + ' · ' + (c.esp || ''), status:c.status, chip:chip(c.status), open:function(){ self.up(function(n){ n.modal = 'ficha'; n.fichaId = c.id; }); }}; })}; }
    v.mReuseCfg = s.modal === 'reuseCfg'; v.mTraco = s.modal === 'traco'; v.mFicha = s.modal === 'ficha';
    v.mt = {params:[], where:[], ins:[]};
    var mt = this.tFind(s, s.mTid);
    if (mt) { var bad = out(mt);
      v.mt = {title:tLabel(mt) + ' · ' + mt.data, when:'Turno ' + mt.turno + ' · mistura às ' + mt.hora + ' · lançado por ' + mt.user, flag:chip(bad ? 'Em cura' : 'Concluída'), flagTxt: bad ? 'Fora da faixa' : 'Dentro da faixa',
        params:[{k:'Traço de teste', v:mt.teste ? 'Sim' : 'Não', style:mt.teste ? 'color:#8a5a00' : ''},{k:'Densidade', v:mt.dens + ' kg/m³', style: (mt.dens < 430 || mt.dens > 600) ? 'color:#8a5a00' : ''},{k:'Flow', v:mt.flow + ' cm', style:(mt.flow < 33 || mt.flow > 40) ? 'color:#8a5a00' : ''},{k:'Densidade EPS', v:mt.densEps || '—', style:''},{k:'Tempo de batida', v:(mt.tempo || '—') + ' min', style:''},{k:'Fornecedor EPS', v:mt.fornEps || '—', style:''},{k:'Fornecedor cimento', v:mt.fornCim || '—', style:''},{k:'Forn. superplastificante', v:mt.fornSp || '—', style:''},{k:'Forn. incorporador de ar', v:mt.fornInc || '—', style:''},{k:'Forn. fibra', v:mt.fornFib || '—', style:''},{k:'EPS', v:mt.expEps || '—', style:''},{k:'T. água', v:(mt.tAgua || '—') + ' °C', style:''},{k:'T. traço', v:(mt.tTraco || '—') + ' °C', style:''},{k:'T. misturador', v:(mt.tMist || '—') + ' °C', style:''}],
        ins:INS.map(function(i){ return {k:i.l + ' (' + i.u + ')', q:mt.ins[i.k] || '—', a:mt.aj[i.k] || '—'}; }),
        where:where(s, mt.id)}; }
    v.fc = {pals:[], info:[], tracos:[], dims:[], log:[], lotes:[]};
    var fcC = s.ciclos.find(function(c){ return c.id === s.fichaId; });
    if (fcC) {
      var k = {ok:0, ref:0, ret:0, uso:0, mont:0}; fcC.pos.forEach(function(x){ if (!x.mont) return; k.mont++; if (x.res === 'ok') k.ok++; else if (x.res === 'rep') { if (x.disp === 'Retrabalho') k.ret++; else if (x.disp === 'Uso no estado') k.uso++; else k.ref++; } });
      v.fc = {title:'Bateria ' + pad(fcC.num), num:pad(fcC.num), conj:fcC.conj, sub:modelo(fcC.tipo) + ' · ' + fcC.esp + ' · ' + (fcC.injD ? 'Enchimento ' + fcC.injD + ' · Turno ' + (fcC.injT || '—') : 'Enchimento ainda não iniciado · montada em ' + fcC.data), status:fcC.status, chip:chip(fcC.status),
        pals:this.pals(fcC, fcC.pos.some(function(x){ return x.res; }) ? 'res' : 'traco', {sel:[], focus:null, tracos:s.tracos}, null),
        info:[{k:'Modelo', v:modelo(fcC.tipo)},{k:'Conjunto de berços', v:fcC.conj},{k:'Espessura da placa', v:fcC.placa},{k:'Fornecedor da placa', v:fcC.forn},{k:'Data da montagem', v:fcC.data || '—'},{k:'Data do enchimento', v:fcC.injD || '—'},{k:'Hora da montagem', v:fcC.montH || '—'},{k:'Hora do enchimento', v:fcC.enchIni ? fcC.enchIni + ' – ' + (fcC.fim || '…') : '—'},{k:'Desmolde', v:(fcC.desmH || '—') + (fcC.temp ? ' · ' + fcC.temp + ' °C' : '')},{k:'Tempo de cura', v:curaTxt(fcC)},{k:'Produzidos', v:'' + k.mont},{k:'Aprovados', v:'' + k.ok},{k:'Refugo', v:'' + k.ref},{k:'Retrabalho', v:'' + k.ret},{k:'Uso no estado', v:'' + k.uso}].concat(fcC.obs ? [{k:'Observação', v:fcC.obs}] : []),
        canDel: fcC.status !== 'Exportada', askDel:function(){ self.up(function(n){ n.modal = 'del'; n.delId = fcC.id; n.delMot = ''; n.delAdm = ''; n.delPass = ''; n.delErr = ''; }); },
        hasLotes:temLote(fcC), openEtq:function(){ self.up(function(n){ n.modal = 'etq'; n.etqF = firstInj(fcC); }); },
        tracos:this.chips(fcC, s), dims:dimsFor(fcC.esp).map(function(d){ return {label:d.l, spec:d.spec, cells:[0,1,2,3].map(function(p){ var x = palInj(fcC, p) ? fcC.dims[p][d.k] : ''; return {show:x === '' ? '—' : x, roStyle:'width:70px;' + (dimOut(d, x) ? 'color:#8a5a00;font-weight:700' : '')}; })}; }), log:fcC.log.slice().reverse().slice(0, 9)};
    }
    v.mCura = s.modal === 'cura' && !!cur && cur.status === 'Em cura'; v.ca = {};
    if (v.mCura) { var cm = curaMin(cur) || 0; v.ca = {title:'Bateria ' + pad(cur.num), fim:(cur.fimD || cur.injD || cur.data).slice(0, 5) + ' às ' + (cur.fim || cur.enchIni), tem:hMin(cm), falta:hMin(Math.max(0, CURA_MIN - cm)), temp:s.tempIn}; }
    v.mEtq = s.modal === 'etq' && !!fcC; v.fe = {btns:[], items:[]};
    if (v.mEtq) { var fp = palInj(fcC, s.etqF) ? s.etqF : firstInj(fcC); v.fe = etqView(fcC, fp);
      v.fe.title = 'Bateria ' + pad(fcC.num); v.fe.sub = modelo(fcC.tipo) + ' · ' + fcC.esp + ' · injeção ' + (fcC.injD || fcC.data) + ' Turno ' + (fcC.injT || fcC.turno) + ' · ' + v.fe.n + ' etiqueta(s) no ' + v.fe.pal.toLowerCase();
      v.fe.btns = [0,1,2,3].map(function(p){ var on = p === fp; return {label:'Palete ' + (p + 1) + ' · ' + palKind(fcC, p), dis:!palInj(fcC, p), style:'min-height:40px;' + (on ? 'background:#1d5fa0;color:#fff;border-color:#1d5fa0' : ''), pick:function(){ self.up(function(n){ n.etqF = p; }); }}; });
      v.fe.back = function(){ self.up(function(n){ n.modal = 'ficha'; }); };
      v.fe.print = function(){ self.up(function(){}, 'Etiquetas do palete ' + (fp + 1) + ' enviadas para a impressora.'); }; }
    var setD = function(key){ return function(e){ var val = e.target.value; self.up(function(n){ n.draft[key] = val; }); }; };
    v.draftTeste = !!d.teste; v.setTeste = function(e){ var on = e.target.checked; self.up(function(n){ n.draft.teste = on; }); };
    v.curObs = cur ? cur.obs || '' : ''; v.setObs = function(e){ var val = e.target.value; self.up(function(n){ self.cur(n).obs = val; }); };
    var setF = function(key){ return function(e){ var val = e.target.value; self.up(function(n){ n.f[key] = val; n.page = 0; }); }; };
    Object.assign(v, {
      setDens:setD('dens'), setFlow:setD('flow'), setDensEps:setD('densEps'), setTempo:setD('tempo'), setFornEps:setD('fornEps'), setFornCim:setD('fornCim'), setFornSp:setD('fornSp'), setFornInc:setD('fornInc'), setFornFib:setD('fornFib'), setExpEps:setD('expEps'), setTAgua:setD('tAgua'), setTTraco:setD('tTraco'), setTMist:setD('tMist'), setTid:setD('tid'),
      setFData:setF('data'), setFTurno:setF('turno'), setFStatus:setF('status'), setFBat:setF('bat'), setFSit:setF('sit'),
      clearF:function(){ self.up(function(n){ n.f = {data:'', turno:'', status:'', bat:'', sit:''}; n.page = 0; }); },
      closeModal:function(){ self.up(function(n){ n.modal = null; }); },
      novoTraco:function(){ if (!s.tracos.length) { self.up(function(n){ n.modal = null; n.sel = []; n.draft = {mode:'new', step:'dados', dens:'', flow:'', densEps:'', tempo:'', fornEps:'', fornCim:'', fornSp:'', fornInc:'', fornFib:'', expEps:'', tAgua:'', tTraco:'', tMist:'', ins:emptyIns(), aj:emptyIns()}; }); return; } self.up(function(n){ n.modal = 'reuseCfg'; }); },
      usarAnterior:function(){ self.up(function(n){ n.sel = []; n.draft = {mode:'reuse', tid:''}; }); },
      reuseYes:function(){ self.up(function(n){ var l = n.tracos[n.tracos.length - 1]; n.modal = null; n.sel = []; n.draft = {mode:'new', step:'dados', reused:true, dens:'', flow:'', densEps:l.densEps, tempo:l.tempo, fornEps:l.fornEps, fornCim:l.fornCim, fornSp:l.fornSp || '', fornInc:l.fornInc || '', fornFib:l.fornFib || '', expEps:l.expEps, tAgua:l.tAgua, tTraco:l.tTraco, tMist:l.tMist, ins:Object.assign({}, l.ins), aj:emptyIns()}; }); },
      reuseNo:function(){ self.up(function(n){ n.modal = null; n.sel = []; n.draft = {mode:'new', step:'dados', dens:'', flow:'', densEps:'', tempo:'', fornEps:'', fornCim:'', fornSp:'', fornInc:'', fornFib:'', expEps:'', tAgua:'', tTraco:'', tMist:'', ins:emptyIns(), aj:emptyIns()}; }); },
      cancelDraft:function(){ self.up(function(n){ n.draft = null; n.sel = []; }); },
      selEmpty:function(){ self.up(function(n){ var c = self.cur(n); n.sel = []; c.pos.forEach(function(x, i){ if (x.mont && !x.traco) n.sel.push(i); }); }); },
      confirmTraco:function(){ var k = s.sel.length, nn = proxTraco(s.tracos); self.up(function(n){ var c = self.cur(n), dd = n.draft, id = Date.now(); n.tracos.push({id:id, n:nn, data:hoje(), turno:turnoAgora(), dens:num(dd.dens), flow:num(dd.flow), hora:hhmm(), user:ME, densEps:dd.densEps, tempo:dd.tempo, fornEps:dd.fornEps, fornCim:dd.fornCim, fornSp:dd.fornSp || '', fornInc:dd.fornInc || '', fornFib:dd.fornFib || '', expEps:dd.expEps, tAgua:dd.tAgua, tTraco:dd.tTraco, tMist:dd.tMist, teste:!!dd.teste, ins:dd.ins, aj:dd.aj}); n.sel.forEach(function(i){ c.pos[i].traco = id; }); if (c.status === 'Pronta p/ injeção') { c.status = 'Em injeção'; c.enchIni = hhmm(); c.injD = hoje(); c.injT = turnoAgora(); } log(c, 'Traço ' + nn + ' aplicado em ' + k + ' berço(s)'); n.draft = null; n.sel = []; }, 'Traço ' + pad(nn) + ' aplicado em ' + k + ' berço(s) às ' + hhmm() + '.'); },
      confirmReuse:function(){ var id = Number(d.tid), k = s.sel.length, rl = rt ? tLabel(rt) : ''; self.up(function(n){ var c = self.cur(n); n.sel.forEach(function(i){ c.pos[i].traco = id; }); if (c.status === 'Pronta p/ injeção') { c.status = 'Em injeção'; c.enchIni = hhmm(); c.injD = hoje(); c.injT = turnoAgora(); } log(c, rl + ' (anterior) aplicado em ' + k + ' berço(s)'); n.draft = null; n.sel = []; }, rl + ' aplicado também nesta bateria.'); },
      toBercos:function(){ self.up(function(n){ n.draft.step = 'bercos'; }); },
      toDados:function(){ self.up(function(n){ n.draft.step = 'dados'; }); },
      finishEnch:function(){ self.up(function(n){ var c = self.cur(n), ni = c.pos.filter(function(x){ return x.mont && !x.traco; }).length; c.status = 'Em cura'; c.fim = hhmm(); c.fimD = hoje(); log(c, 'Enchimento finalizado' + (ni ? ' (' + ni + ' berço(s) não injetado(s))' : '')); n.selId = null; }, 'Enchimento finalizado às ' + hhmm() + '. A bateria foi para a Inspeção V/D.'); },
      setTemp:function(e){ var val = e.target.value; self.up(function(n){ n.tempIn = val; }); },
      desmolde:function(){ var m = curaMin(cur); if (m !== null && m < CURA_MIN) { self.up(function(n){ n.modal = 'cura'; }); return; } v.desmoldar(); },
      desmoldar:function(){ self.up(function(n){ var c = self.cur(n), m = curaMin(c); n.modal = null; if (!c || c.status !== 'Em cura') return; c.temp = n.tempIn; c.desmH = hhmm(); c.desmD = hoje(); c.status = 'Em inspeção V/D'; log(c, 'Desmolde registrado a ' + n.tempIn + ' °C' + (m === null ? '' : ', com ' + hMin(m) + ' de cura' + (m < CURA_MIN ? ' (confirmado antes de 8 h)' : ''))); n.tempIn = ''; }, 'Desmolde registrado às ' + hhmm() + '.'); },
      cancelCura:function(){ self.up(function(n){ n.modal = null; }); },
      tabVisual:function(){ self.up(function(n){ n.tab = 'vis'; }); },
      tabDim:function(){ self.up(function(n){ n.tab = 'dim'; }); },
      printLotes:function(){ self.up(function(){}, 'Etiquetas dos 4 paletes enviadas para a impressora às ' + hhmm() + '.'); },
      setDelMot:function(e){ var val = e.target.value; self.up(function(n){ n.delMot = val; }); },
      cancelDel:function(){ self.up(function(n){ n.modal = n.fichaId && n.delId === n.fichaId ? 'ficha' : null; n.delId = null; }); },
      confirmDel:function(){ var t = dc ? 'Bateria ' + pad(dc.num) : ''; var pp = dc && s.paletes.find(function(q){ return q.status !== 'desfeito' && q.itens.some(function(i){ return i.cid === dc.id; }); }); if (pp) { self.up(function(n){ n.modal = null; }, 'Não dá para excluir: há painéis desta bateria ' + (pp.tipo === 'baixa' ? 'na baixa ' : 'no palete ') + pp.id + '.'); return; } if (!isAdmU && !(function(){ var a = s.users.find(function(q){ return q.login === s.delAdm && q.perfil === 'Administrador' && q.ativo; }); return a && a.h === pwHash(a.login, s.delPass); })()) { self.up(function(n){ n.delErr = 'Senha do administrador incorreta.'; }); return; }
        var aut = isAdmU ? ME : s.delAdm; self.up(function(n){ n.acc.push({d:hoje(), h:hhmm(), u:ME, onde:t + ' (' + dc.data.slice(0, 5) + ' T' + dc.turno + ')', t:'Excluiu a bateria (' + n.delMot + ')' + (aut !== ME ? ', autorizado por ' + aut : '')}); n.ciclos = n.ciclos.filter(function(c){ return c.id !== n.delId; }); if (n.selId === n.delId) n.selId = null; if (n.fichaId === n.delId) n.fichaId = null; n.delId = null; n.modal = null; n.focus = null; n.sel = []; n.draft = null; }, t + ' excluída às ' + hhmm() + ' (motivo: ' + s.delMot + ').'); },
      setOk:function(){ self.up(function(n){ var c = self.cur(n), x = c.pos[n.focus]; if (sc === 'final' && x.res === 'rep') log(c, 'P' + x.p + '-' + pad(x.n) + ' mudou de reprovado para aprovado'); x.res = 'ok'; x.def = ''; x.disp = ''; }); },
      setRep:function(){ self.up(function(n){ var c = self.cur(n), x = c.pos[n.focus]; if (sc === 'final' && x.res === 'ok') log(c, 'P' + x.p + '-' + pad(x.n) + ' mudou de aprovado para reprovado'); if (sc === 'final') { x.loc = 'Preparação'; if (x.res !== 'rep' || !x.falD) x.falD = hoje(); } x.res = 'rep'; }); },
      setDef:function(e){ var val = e.target.value; self.up(function(n){ self.cur(n).pos[n.focus].def = val; }); },
      approveRest:function(){ self.up(function(n){ self.cur(n).pos.forEach(function(x){ if (x.mont && x.traco && !x.res) x.res = 'ok'; }); }); },
      finishVd:function(){ self.up(function(n){ var c = self.cur(n); log(c, 'Inspeção V/D finalizada; lotes e etiquetas gerados'); c.status = 'Etiquetas pendentes'; n.etqP = firstInj(c); n.focus = null; n.tab = 'vis'; }, 'Inspeção V/D finalizada às ' + hhmm() + '. Lotes e etiquetas gerados.'); },
      printEtq:function(){ self.up(function(){}, 'Etiquetas do ' + v.etq.pal.toLowerCase() + ' enviadas para a impressora às ' + hhmm() + '.'); },
      seguir:function(){ self.up(function(n){ var c = self.cur(n); log(c, 'Etiquetas conferidas; liberada para a Inspeção Final'); c.status = 'Aguardando final'; var f = n.ciclos.find(function(x){ return x.id !== c.id && STEPS.vd.indexOf(x.status) >= 0; }); n.selId = f ? f.id : null; n.etqP = 0; }, 'Bateria liberada para a Inspeção Final às ' + hhmm() + '.'); },
      askConcluir:function(){ self.up(function(n){ n.modal = 'concluir'; }); },
      cancelConcluir:function(){ self.up(function(n){ n.modal = null; }); },
      concluir:function(){ self.up(function(n){ n.modal = null; var c = self.cur(n); if (!c) return; log(c, 'Bateria concluída (confirmado)'); c.status = 'Concluída'; n.selId = null; n.focus = null; }, 'Bateria concluída às ' + hhmm() + ' e pronta para exportar.'); },
      exportar:function(){ var conc = s.ciclos.filter(function(c){ return c.status === 'Concluída'; }), rx = exportXlsx(conc, s.tracos, 'pendentes'); if (typeof rx === 'string') { self.up(function(){}, rx); return; } var nb = 0, nf = 0, nt = 0; s.ciclos.forEach(function(c){ if (c.status === 'Concluída') { var r = v.expRows.find(function(q){ return q.bat === 'Bateria ' + pad(c.num) && q.data === c.data; }); var pairs = {}; c.pos.forEach(function(x){ if (x.traco) pairs[x.traco + '-' + x.p] = 1; }); nb += nProd(c); nf += c.pos.filter(function(x){ return x.res === 'rep'; }).length; nt += Object.keys(pairs).length; } }); self.up(function(n){ n.ciclos.forEach(function(c){ if (c.status === 'Concluída') { c.status = 'Exportada'; log(c, 'Exportada para a BD_Operacional'); } }); }, 'Arquivo Excel gerado às ' + hhmm() + ': ' + rx.b + ' linha(s) em BATERIA, ' + rx.f + ' em FALHAS e ' + rx.t + ' em TRAÇO.'); },
      novaBat:function(){ self.up(function(n){ n.nbOpen = true; n.selId = null; }); },
      setNbNum:function(e){ var val = e.target.value; self.up(function(n){ n.nb.num = val; n.nb.conj = LET.charAt(Number(val) - 1); }); },
      setNbConj:function(e){ var val = e.target.value; self.up(function(n){ n.nb.conj = val; }); },
      setCurConj:function(e){ var val = e.target.value; self.up(function(n){ var c = self.cur(n); if (c.conj !== val) log(c, 'Conjunto de berços alterado de ' + c.conj + ' para ' + val); c.conj = val; }); },
      setNbTipo:function(e){ var val = e.target.value; self.up(function(n){ n.nb.tipo = val; }); },
      setNbEsp:function(e){ var val = e.target.value; self.up(function(n){ n.nb.esp = val; n.nb.sku = skuDef(n.nb.tipo, val); }); },
      setNbPlaca:function(e){ var val = e.target.value; self.up(function(n){ n.nb.placa = val; }); },
      setNbForn:function(e){ var val = e.target.value; self.up(function(n){ n.nb.forn = val; }); },
      criar:function(){ var nm = Number(s.nb.num) || Number(v.freeNums[0].v); self.up(function(n){ var id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), sp = n.nb.tipo === '100% SP', per = capOf(n.nb.esp); n.ciclos.push({id:id, data:hoje(), turno:turnoAgora(), num:nm, conj:n.nb.conj, tipo:n.nb.tipo, esp:n.nb.esp, sku:n.nb.sku.slice(), placa:sp ? 'N/A' : n.nb.placa, forn:sp ? 'N/A' : n.nb.forn, status:'Em montagem', montH:hhmm(), enchIni:'', fim:'', desmH:'', temp:'', pos:mkPos(null, per), dims:mkDims(0), log:[{h:hhmm(), u:ME, t:'Bateria criada (' + modelo(n.nb.tipo) + ', conjunto ' + n.nb.conj + ', SKUs ' + n.nb.sku.join(' / ') + ')'}]}); n.selId = id; n.nbOpen = false; }, 'Bateria ' + pad(nm) + ' criada às ' + hhmm() + '.'); },
      setCurForn:function(e){ var val = e.target.value; self.up(function(n){ var c = self.cur(n); if (c.forn !== val) log(c, 'Fornecedor da placa: ' + (val || '—')); c.forn = val; }); },
      finishMont:function(){ self.up(function(n){ var c = self.cur(n); if (c.tipo !== '100% SP' && (!c.forn || c.forn === 'N/A')) return; log(c, 'Montagem finalizada'); c.status = 'Pronta p/ injeção'; n.selId = null; }, 'Montagem finalizada às ' + hhmm() + '. A bateria foi para a Injeção.'); }
    });

    // ===== modos, login, admin =====
    var mode = s.mode;
    Object.assign(v, {isHome:mode === 'home', isLogin:mode === 'login', isProd:mode === 'prod', isAdmin:mode === 'admin', isExped:mode === 'exped', logged:!!s.user && (mode === 'prod' || mode === 'admin' || mode === 'exped'),
      areaLabel: mode === 'admin' ? 'Administração' : (mode === 'exped' || (mode === 'login' && s.lgArea === 'exped') ? 'Expedição' : 'Apontamento de produção')});
    // Expedição: painel próprio (telas em js/expedicao.js)
    v.expNav = !v.isExped ? [] : [['exped','Montar palete', Expedicao.nDisp(s)],['palet','Paletes', Expedicao.nPal(s)],['baixa','Baixas', Expedicao.nBaixa(s)]].map(function(d){ var on = s.expTab === d[0], b = 'display:flex;justify-content:space-between;align-items:center;gap:6px;min-height:44px;padding:0 12px;border:0;border-radius:10px;cursor:pointer;font:600 14px Inter,system-ui,sans-serif;text-align:left;';
      return {label:d[1], count:d[2], style:b + (on ? 'background:linear-gradient(180deg,#2b7be0,#1a5ca6);color:#fff;box-shadow:0 4px 12px rgba(26,92,166,.28)' : 'background:transparent;color:#24384f'), badge:'min-width:22px;text-align:center;border-radius:999px;padding:2px 6px;font-size:12px;' + (on ? 'background:#fff;color:#1d5fa0' : 'background:#e6ebf1;color:#33475e'),
        go:function(){ self.up(function(n){ n.expTab = d[0]; }); Expedicao.lista(); }}; });
    var meU = s.users.find(function(u){ return u.login === s.user; });
    v.userLabel = meU ? meU.nome + ' · ' + meU.perfil : '';
    v.loginDica = {admin:'No Admin entram só os administradores.', exped:'Na Expedição entram os perfis Expedição, Faturamento e Administrador.'}[s.lgArea] || 'Na Produção entram os perfis de produção, qualidade e Administrador.'; v.loginArea = {admin:'Admin', exped:'Expedição'}[s.lgArea] || 'Produção'; v.lg = s.lg; v.lgErr = !!s.lgErr; v.lgErrTxt = s.lgErr;
    v.lgUsers = s.users.filter(function(u){ return u.ativo && podeEntrar(u.perfil, s.lgArea); }).map(function(u){ return {v:u.login, l:u.nome + ' (' + u.login + ')'}; });
    var acc = function(n, t, onde){ n.acc.push({d:hoje(), h:hhmm(), u:n.user || ME, onde:onde || 'Usuários', t:t}); };
    v.goProd = function(){ self.up(function(n){ n.mode = 'login'; n.lgArea = 'prod'; n.lg = {user:'', pass:''}; n.lgErr = ''; }); };
    v.goExped = function(){ self.up(function(n){ n.mode = 'login'; n.lgArea = 'exped'; n.expTab = 'exped'; n.lg = {user:'', pass:''}; n.lgErr = ''; }); };
    v.goAdmin = function(){ self.up(function(n){ n.mode = 'login'; n.lgArea = 'admin'; n.lg = {user:'', pass:''}; n.lgErr = ''; }); };
    v.goHome = function(){ self.up(function(n){ n.mode = 'home'; }); };
    v.setLgUser = function(e){ var val = e.target.value; self.up(function(n){ n.lg.user = val; n.lgErr = ''; }); };
    v.setLgPass = function(e){ var val = e.target.value; self.up(function(n){ n.lg.pass = val; n.lgErr = ''; }); };
    v.doLogin = function(){ var u = s.users.find(function(x){ return x.login === s.lg.user; });
      var err = !u ? 'Selecione o usuário.' : (!u.ativo ? 'Usuário desativado.' : (u.h !== pwHash(u.login, s.lg.pass) ? 'Senha incorreta.' : (!podeEntrar(u.perfil, s.lgArea) ? 'O perfil ' + u.perfil + ' não tem acesso a este painel.' : '')));
      if (err) { self.up(function(n){ n.lgErr = err; }); return; }
      self.up(function(n){ n.user = u.login; n.mode = n.lgArea; n.lg = {user:'', pass:''}; var uu = n.users.find(function(x){ return x.login === u.login; }); uu.ultimo = hoje().slice(0, 5) + ' ' + hhmm(); acc(n, {admin:'Entrou no Admin', exped:'Entrou na Expedição'}[n.lgArea] || 'Entrou na Produção', 'Acesso'); }, 'Bem-vindo, ' + u.nome + '.'); };
    v.logout = function(){ self.up(function(n){ acc(n, 'Saiu do app', 'Acesso'); n.user = ''; n.mode = 'home'; n.modal = null; }); };
    v.novaBatNav = function(){ self.up(function(n){ n.screen = 'montagem'; n.nbOpen = true; n.selId = null; n.sel = []; n.focus = null; n.draft = null; n.modal = null; n.tab = 'vis'; }); };
    var ADM = [['geral','Visão geral','Principais indicadores de produção e qualidade'],['producao','Produção','Volume por dia, turno, espessura, modelo e SKU'],['qualidade','Qualidade e falhas','Disposição, defeitos e posição das falhas'],['baterias','Baterias','Desempenho e situação de cada bateria (1 a 15)'],['tracos','Traços','Densidade, flow e faixas dos traços'],['expedicao','Expedição','M² expedido, notas, paletes e estoque pronto'],['financeiro','Receita perdida','Valor de venda dos painéis refugados, pelo preço da coluna Tabela'],['usuarios','Usuários',''],['fornecedores','Fornecedores',''],['registro','Registro de atividades',''],['dados','Dados e exportação','']];
    var admNav = function(x){ var on = s.admTab === x[0]; return {label:x[1], style:'display:flex;align-items:center;min-height:44px;padding:0 12px;border:0;border-radius:10px;cursor:pointer;font:600 14px Inter,system-ui,sans-serif;text-align:left;' + (on ? 'background:linear-gradient(180deg,#2b7be0,#1a5ca6);color:#fff;box-shadow:0 4px 12px rgba(26,92,166,.28)' : 'background:transparent;color:#24384f'), go:function(){ self.up(function(n){ if ((n.admTab === 'expedicao') !== (x[0] === 'expedicao')) n.xf = null; n.admTab = x[0]; n.tPage = 0; }); }}; };
    v.admNav1 = ADM.slice(0, 7).map(admNav); v.admNav2 = ADM.slice(7).map(admNav); v.semDados = v.isAdmin && !s.ciclos.length && ['geral','producao','qualidade','baterias','tracos','expedicao','financeiro'].indexOf(s.admTab) >= 0;
    var PG = s.admTab;
    v.isPainel = v.isAdmin && !!s.ciclos.length && ['geral','producao','qualidade','baterias','tracos','expedicao','financeiro'].indexOf(PG) >= 0; v.isFin = v.isAdmin && PG === 'financeiro'; v.isUsuarios = v.isAdmin && PG === 'usuarios'; v.isForn = v.isAdmin && PG === 'fornecedores'; v.isRegistro = v.isAdmin && PG === 'registro'; v.isDados = v.isAdmin && PG === 'dados';
    v.kpis = []; v.charts = []; v.slicers = []; v.finP = [];
    if (v.isPainel) {
      var pgI = ADM.find(function(x){ return x[0] === PG; }); v.pgTitle = pgI[1]; v.pgSub = pgI[2];
      var DF = s.df, XF = s.xf;
      var COLD = {'Aprovado':'#3d9a68','Refugo':'#c24141','Retrabalho':'#d9a400','Uso no estado':'#2f6fb3'}, DISPS = ['Aprovado','Refugo','Retrabalho','Uso no estado'];
      var COLK = {'2P':'#1d5fa0','SP':'#8fbbe8'}, SEQ = '#2370cd', AMB = '#f5d77a';
      var tById = {}; s.tracos.forEach(function(t){ tById[t.id] = t; });
      var DBK = [['< 430', -1e9, 430, 1],['430–460', 430, 460],['460–490', 460, 490],['490–520', 490, 520],['520–600', 520, 600.0001],['> 600', 600.0001, 1e9, 1]];
      var FBK = [['< 33', -1e9, 33, 1],['33–35', 33, 35],['35–37', 35, 37],['37–39', 37, 39],['39–40', 39, 40.0001],['> 40', 40.0001, 1e9, 1]];
      var bin = function(B, x){ for (var i = 0; i < B.length; i++) if (x >= B[i][1] && x < B[i][2]) return '' + i; return ''; };
      var allD = []; s.ciclos.forEach(function(c){ var dI = c.injD || c.data; if (allD.indexOf(dI) < 0) allD.push(dI); }); s.tracos.forEach(function(t){ if (allD.indexOf(t.data) < 0) allD.push(t.data); });
      allD.sort(function(a, b){ return dnum(a) - dnum(b); });
      var perD = DF.per === 'hoje' ? allD.slice(-1) : (DF.per === 'ontem' ? allD.slice(-2, -1) : (DF.per === '7' ? allD.slice(-7) : (DF.per === 'pers' ? allD.filter(function(d){ return (!DF.ini || dnum(d) >= dnum(DF.ini)) && (!DF.fim || dnum(d) <= dnum(DF.fim)); }) : allD)));
      v.pgScope = perD.length ? 'Período: ' + perD[0].slice(0, 5) + (perD.length > 1 ? ' a ' + perD[perD.length - 1].slice(0, 5) : '') + ' · ' + perD.length + ' dia(s)' : 'Sem dados no período';
      // linhas: 1 por berço montado
      var R = [], C = [];
      s.ciclos.forEach(function(c){ // dia e turno da injeção (enchimento), igual à tela Painéis e à BD; sem injeção ainda, vale a montagem
        var dI = c.injD || c.data, tI = c.injT || c.turno, cl = 'Bateria ' + pad(c.num) + ' (' + dI.slice(0, 5) + ' T' + tI + ')';
        C.push({cid:c.id, c:c, cl:cl, day:dI, tur:'' + tI, bat:'' + c.num, esp:c.esp, mod:modelo(c.tipo), status:c.status});
        c.pos.forEach(function(x){ if (!x.mont) return; var t = x.traco ? tById[x.traco] : null;
          R.push({cid:c.id, cl:cl, day:dI, tur:'' + tI, bat:'' + c.num, esp:c.esp, mod:modelo(c.tipo), status:c.status, kind:palKind(c, x.p - 1).indexOf('2P') === 0 ? '2P' : 'SP', sku:(c.sku || [])[x.p - 1] || '', pal:'' + x.p, area:(skuInfo((c.sku || [])[x.p - 1]) || {area:1.83}).area, preco:(skuInfo((c.sku || [])[x.p - 1]) || {}).preco || 0, pos:x.p + '-' + x.n, p:x.p, n:x.n, ni:!x.traco,
            disp: x.res === 'ok' ? 'Aprovado' : (x.res === 'rep' ? (x.disp || 'Refugo') : ''), def: x.res === 'rep' ? (x.def || 'Sem defeito informado') : '', tid: x.traco ? '' + x.traco : '', dens: t ? bin(DBK, t.dens) : '', flow: t ? bin(FBK, t.flow) : '', fEps: t ? t.fornEps || '' : '', fCim: t ? t.fornCim || '' : '', fSp: t ? t.fornSp || '' : '', fInc: t ? t.fornInc || '' : '', fFib: t ? t.fornFib || '' : '', fPla: c.forn && c.forn !== 'N/A' ? c.forn : ''}); }); });
      var SL = ['tur','bat','esp','mod','kind','pal','disp','def','fCim','fEps','fPla'], PANEL = ['kind','pal','disp','def','sku','pos','tid','dens','flow','fEps','fCim','fSp','fInc','fFib','fPla'];
      var baseR = function(r){ return perD.indexOf(r.day) >= 0 && SL.every(function(k){ return !DF[k] || r[k] === DF[k]; }); };
      var RB = R.filter(baseR);
      var rowsF = function(ex){ return RB.filter(function(r){ return !XF || XF.k === ex || r[XF.k] === XF.v; }); };
      var setOf = function(a, k){ var o = {}; a.forEach(function(r){ o[r[k]] = 1; }); return o; };
      var panSl = ['kind','pal','disp','def','fCim','fEps','fPla'].some(function(k){ return DF[k]; }), cidB = setOf(RB, 'cid');
      var ciclosF = function(ex){ var xs = XF && XF.k !== ex && PANEL.indexOf(XF.k) >= 0 ? setOf(rowsF(null), 'cid') : null;
        return C.filter(function(c){ if (perD.indexOf(c.day) < 0) return false; if (['tur','bat','esp','mod'].some(function(k){ return DF[k] && c[k] !== DF[k]; })) return false; if (panSl && !cidB[c.cid]) return false;
          if (!XF || XF.k === ex) return true; return xs ? !!xs[c.cid] : c[XF.k] === XF.v; }); };
      var trSl = ['bat','esp','mod','kind','pal','disp','def','fPla'].some(function(k){ return DF[k]; }), tidB = setOf(RB, 'tid');
      var TR = s.tracos.map(function(t){ return {t:t, tid:'' + t.id, day:t.data, tur:'' + t.turno, dens:bin(DBK, t.dens), flow:bin(FBK, t.flow), fEps:t.fornEps || '', fCim:t.fornCim || '', fSp:t.fornSp || '', fInc:t.fornInc || '', fFib:t.fornFib || ''}; });
      var tracosF = function(ex){ var xs = XF && XF.k !== ex && ['day','tur','dens','flow','tid','fEps','fCim','fSp','fInc','fFib'].indexOf(XF.k) < 0 ? setOf(rowsF(null), 'tid') : null;
        return TR.filter(function(q){ if (perD.indexOf(q.day) < 0) return false; if (DF.tur && q.tur !== DF.tur) return false; if (DF.fCim && q.fCim !== DF.fCim) return false; if (DF.fEps && q.fEps !== DF.fEps) return false; if (trSl && !tidB[q.tid]) return false;
          if (!XF || XF.k === ex) return true; return xs ? !!xs[q.tid] : q[XF.k] === XF.v; }); };
      // seleção (cross-filter)
      var dimd = function(k, val){ return XF && XF.k === k && XF.v !== val; };
      var pick = function(k, val, label){ return function(){ self.up(function(n){ n.xf = (n.xf && n.xf.k === k && n.xf.v === val) ? null : {k:k, v:val, label:label}; n.tPage = 0; }); }; };
      v.hasXf = !!XF; v.noXf = !XF; v.xfLabel = XF ? XF.label : '';
      v.clearXf = function(){ self.up(function(n){ n.xf = null; n.tPage = 0; }); };
      // filtros (slicers)
      var uniq = function(a){ var o = []; a.forEach(function(x){ if (x !== '' && o.indexOf(x) < 0) o.push(x); }); return o; };
      var O = function(list, all){ return [{v:'', l:all || 'Todos'}].concat(list.map(function(x){ return typeof x === 'string' ? {v:x, l:x} : x; })); };
      var dOpts = allD.slice().reverse().map(function(d){ return {v:d, l:d}; });
      var defs = uniq(R.map(function(r){ return r.def; })).sort();
      var sl = function(k, label, opts, dis){ var on = !!DF[k] && !(k === 'per'); return {label:label, val:DF[k] || '', opts:opts, dis:!!dis, st:on ? 'border-color:#1d5fa0;background:#eef5fd;font-weight:600' : '',
        set:function(e){ var val = e.target.value; self.up(function(n){ n.df[k] = val; n.tPage = 0; if (k === 'per' && val !== 'pers') { n.df.ini = ''; n.df.fim = ''; } }); }}; };
      v.slicers = [
        sl('per', 'Período', [{v:'hoje', l:'Hoje'},{v:'ontem', l:'Ontem'},{v:'7', l:'Últimos 7 dias'},{v:'tudo', l:'Tudo'},{v:'pers', l:'Personalizado'}]),
        sl('ini', 'De', O(dOpts.slice().reverse(), 'Início'), DF.per !== 'pers'),
        sl('fim', 'Até', O(dOpts, 'Fim'), DF.per !== 'pers'),
        sl('tur', 'Turno', O([{v:'1', l:'Turno 1'},{v:'2', l:'Turno 2'}])),
        sl('bat', 'Bateria', O([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(function(b){ return {v:'' + b, l:'Bateria ' + pad(b)}; }), 'Todas')),
        sl('esp', 'Espessura', O(['75 mm','90 mm','95 mm','120 mm'], 'Todas')),
        sl('mod', 'Modelo', O(['100% 2P','100% SP','Híbrida'])),
        sl('kind', 'Tipo de painel', O(['2P','SP'])),
        sl('pal', 'Palete', O(['1','2','3','4'].map(function(p){ return {v:p, l:'Palete ' + p}; }))),
        sl('disp', 'Disposição', O(DISPS, 'Todas')),
        sl('def', 'Defeito', O(defs)),
        sl('fCim', 'Fornecedor cimento', O(uniq(R.map(function(r){ return r.fCim; })).sort())),
        sl('fEps', 'Fornecedor EPS', O(uniq(R.map(function(r){ return r.fEps; })).sort())),
        sl('fPla', 'Fornecedor placa', O(uniq(R.map(function(r){ return r.fPla; })).sort()))];
      var nF = SL.filter(function(k){ return DF[k]; }).length + (DF.per !== '7' ? 1 : 0) + (XF ? 1 : 0);
      v.nFiltros = nF; v.semFiltro = !nF;
      v.limparF = function(){ self.up(function(n){ n.df = {per:'7', ini:'', fim:'', tur:'', bat:'', esp:'', mod:'', kind:'', pal:'', disp:'', def:'', fCim:'', fEps:'', fPla:''}; n.xf = null; n.tPage = 0; }); };
      // construtores de gráficos
      var BOX = function(span, h){ return 'grid-column:span ' + span + ';' + (h ? 'height:' + h + 'px;' : '') + 'padding:14px 16px;gap:8px'; };
      var base = function(o){ return Object.assign({title:'', sub:'', note:'', legend:[], isV:false, isH:false, isHeat:false, isTbl:false, isQuad:false, isLine:false, hasModes:false, color:'#c24141', modes:[], quads:[], pts:'', avgPts:'', dots:[], grid:[], xl:[], bars:[], rows:[], heat:[], cols:[], leg:[], trs:[], plotSt:'', lblSt:'', lwSt:''}, o); };
      var legOf = function(keys, col){ return keys.map(function(k){ return {label:k, dot:'width:10px;height:10px;border-radius:3px;background:' + col[k]}; }); };
      // barras verticais: items [{v,label,segs:[[n,color]],val,tip}]
      var vChart = function(o, k, items, H){ var mx = Math.max.apply(null, items.map(function(it){ return it.tot; }).concat([0.0001])), gap = items.length > 10 ? 5 : 12;
        return base(Object.assign(o, {isV:true, plotSt:'flex:1;min-height:0;display:flex;align-items:flex-end;gap:' + gap + 'px;border-bottom:1px solid #c9d2de;padding-top:6px', lblSt:'display:flex;gap:' + gap + 'px',
          bars:items.map(function(it){ var segs = it.segs.filter(function(q){ return q[0] > 0; }), on = dimd(k, it.v);
            return {label:it.label, val:milhar(it.val), tip:milhar(it.tip), click:k ? pick(k, it.v, it.xl || it.label) : null,
              st:'flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px;background:none;border:0;padding:0;font:inherit;cursor:' + (k ? 'pointer' : 'default') + ';opacity:' + (on ? '.3' : '1'),
              colSt:'width:72%;max-width:56px;display:flex;flex-direction:column-reverse;gap:2px',
              segs:segs.map(function(q, i){ return 'height:' + Math.max(2, Math.round(q[0] / mx * H)) + 'px;background:' + q[1] + ';border-radius:' + (i === segs.length - 1 ? '4px 4px 0 0' : '0') + (q[2] ? ';box-sizing:border-box;border:2px dashed #8a5a00' : ''); })}; })})); };
      // barras horizontais: items [{v,label,n,ext,color,tip}]
      var hChart = function(o, k, items, lw){ var mx = Math.max.apply(null, items.map(function(it){ return it.n; }).concat([0.0001]));
        return base(Object.assign(o, {isH:true, lwSt:'width:' + (lw || 150) + 'px;flex-shrink:0;color:#33475e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left',
          rows:items.map(function(it){ var on = dimd(k, it.v);
            return {label:it.label, n:milhar(it.nl || '' + it.n), ext:milhar(it.ext || ''), tip:it.tip || (it.label + ': ' + it.n), click:k ? pick(k, it.v, it.xl || it.label) : null,
              st:'display:flex;align-items:center;gap:10px;font:500 12.5px Inter,system-ui,sans-serif;background:none;border:0;padding:3px 0;min-height:30px;cursor:' + (k ? 'pointer' : 'default') + ';color:#13263f;opacity:' + (on ? '.3' : '1'),
              bar:'height:16px;border-radius:0 4px 4px 0;flex-shrink:0;background:' + (it.color || SEQ) + ';width:' + (it.n ? Math.max(1, Math.round(it.n / mx * (o.bmax || 52))) : 0) + '%'}; })})); };
      var tbl = function(o, cols, all, mk, click){ var PER = 12, N = Math.max(1, Math.ceil(all.length / PER)), pg = Math.min(s.tPage || 0, N - 1);
        return base(Object.assign(o, {isTbl:true, cols:cols, count:milhar(all.length) + ' linha(s)', pg:pg + 1, pgN:N, prevDis:pg === 0, nextDis:pg >= N - 1,
          prev:function(){ self.up(function(n){ n.tPage = Math.max(0, pg - 1); }); }, next:function(){ self.up(function(n){ n.tPage = Math.min(N - 1, pg + 1); }); },
          trs:all.slice(pg * PER, pg * PER + PER).map(function(x){ var c = click ? click(x) : null; return {cells:mk(x).map(milhar), click:c ? c.go : null, st:'border-top:1px solid #e6eaef;' + (c ? 'cursor:pointer;' : '') + (c && c.on ? 'background:#e2edf9;font-weight:600' : '')}; })})); };
      var cnt = function(a, k){ var o = {}; a.forEach(function(r){ o[r[k]] = (o[r[k]] || 0) + 1; }); return o; };
      var dispSegs = function(a){ var o = cnt(a, 'disp'); return DISPS.map(function(d){ return [o[d] || 0, COLD[d]]; }); };
      var insp = function(a){ return a.filter(function(r){ return r.disp; }); }, inj = function(a){ return a.filter(function(r){ return !r.ni; }); };
      var fails = function(a){ return a.filter(function(r){ return r.disp && r.disp !== 'Aprovado'; }); };
      var tipD = function(lbl, a){ var o = cnt(a, 'disp'); return lbl + ': ' + DISPS.map(function(d){ return (o[d] || 0) + ' ' + d.toLowerCase(); }).join(', '); };
      var H = 190;
      var dayChart = function(span){ var a = insp(rowsF('day'));
        return vChart({title:'Produção inspecionada por dia', sub:'Painéis por disposição', legend:legOf(DISPS, COLD), box:BOX(span, 330)}, 'day',
          perD.map(function(d){ var q = a.filter(function(r){ return r.day === d; }); return {v:d, label:d.slice(0, 5), xl:'Dia ' + d.slice(0, 5), segs:dispSegs(q), tot:q.length, val:'' + q.length, tip:tipD(d, q)}; }), H); };
      var dispChart = function(span, h){ var a = insp(rowsF('disp')), o = cnt(a, 'disp');
        return hChart({title:'Disposição dos painéis', sub:a.length + ' painéis inspecionados', box:BOX(span, h || 330)}, 'disp',
          DISPS.map(function(d){ return {v:d, label:d, n:o[d] || 0, ext:pct(o[d] || 0, a.length), color:COLD[d]}; }), 110); };
      var batChart = function(span){ var a = insp(rowsF('bat'));
        return vChart({title:'Falhas por bateria', sub:'% dos painéis inspecionados (refugo + retrabalho + uso no estado)', box:BOX(span, 330)}, 'bat',
          [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(function(b){ var q = a.filter(function(r){ return r.bat === '' + b; }), f = fails(q).length, r = q.length ? f / q.length * 100 : 0;
            return {v:'' + b, label:'' + b, xl:'Bateria ' + pad(b), segs:[[r, SEQ]], tot:r, val:q.length ? pct(f, q.length).replace('%', '') : '', tip:'Bateria ' + pad(b) + ': ' + (q.length ? f + ' falha(s) em ' + q.length + ' painéis (' + pct(f, q.length) + ')' : 'sem inspeção')}; }), H); };
      var paretoChart = function(span){ var a = fails(rowsF('def')), o = cnt(a, 'def'), dl = Object.keys(o).map(function(k){ return [k, o[k]]; }).sort(function(x, y){ return y[1] - x[1]; }).slice(0, 8), cum = 0;
        return hChart({title:'Pareto de defeitos', sub:a.length + ' painéis reprovados · % acumulado', box:BOX(span, 330)}, 'def',
          dl.map(function(x){ cum += x[1]; return {v:x[0], label:x[0], n:x[1], ext:pct(cum, a.length) + ' acum.', tip:x[0] + ': ' + x[1] + ' painel(is)'}; }), 190); };
      var RAMP = ['#eef3f9','#cce3fd','#9dc8f7','#6aabf1','#338ced','#1b64be','#0e3d7e'];
      var heatChart = function(span, h, ch){ var a = fails(rowsF('pos')), o = cnt(a, 'pos'), mx = 0, maxN = 8; Object.keys(o).forEach(function(k){ if (o[k] > mx) mx = o[k]; });
        RB.forEach(function(r){ if (r.n > maxN) maxN = r.n; }); var cols = []; for (var i = 1; i <= maxN; i++) cols.push('' + i);
        return base({title:'Falhas por posição na bateria', sub:'Nº de painéis reprovados por palete e berço', box:BOX(span, h || 330), isHeat:true, cols:cols, max:'' + mx,
          leg:RAMP.slice(1, 6).map(function(c){ return 'width:20px;height:10px;border-radius:2px;background:' + c; }),
          heat:[1,3,2,4].map(function(p){ return {label:'Palete ' + p, cells:cols.map(function(cn){ var key = p + '-' + cn, n = o[key] || 0, st = n ? Math.min(6, 1 + Math.floor(n / Math.max(mx, 1) * 5.99)) : 0, on = dimd('pos', key);
            return {n:n ? '' + n : '', tip:'Palete ' + p + ', berço ' + cn + ': ' + n + ' reprovado(s)', click:pick('pos', key, 'Posição P' + p + '.' + cn),
              st:'flex:1;min-width:0;height:' + (ch || 30) + 'px;border:0;border-radius:5px;display:flex;align-items:center;justify-content:center;font:600 11.5px Inter,system-ui,sans-serif;cursor:pointer;padding:0;background:' + RAMP[st] + ';color:' + (st >= 4 ? '#fff' : '#13263f') + ';opacity:' + (on ? '.3' : '1') + (XF && XF.k === 'pos' && XF.v === key ? ';outline:2px solid #0f2742' : '')}; })}; })}); };
      var histChart = function(span, k, B, title, unit, faixa){ var a = tracosF(k);
        return vChart({title:title, sub:a.length + ' traços · faixa ' + faixa, box:BOX(span, 330), note:'Barras amarelas com borda tracejada = fora da faixa.'}, k,
          B.map(function(b, i){ var n = a.filter(function(q){ return q[k] === '' + i; }).length; return {v:'' + i, label:b[0], xl:title.split(' ')[0] + ' ' + b[0] + ' ' + unit, segs:[[n, b[3] ? AMB : SEQ, !!b[3]]], tot:n, val:'' + n, tip:b[0] + ' ' + unit + ': ' + n + ' traço(s)' + (b[3] ? ' · fora da faixa' : '')}; }), H); };
      var stackBy = function(span, k, title, keys, lblf, by, h){ var a = by === 'kind' ? inj(rowsF(k)) : insp(rowsF(k));
        return vChart({title:title, sub:by === 'kind' ? 'Painéis injetados por tipo' : 'Painéis inspecionados por disposição', legend:by === 'kind' ? legOf(['2P','SP'], COLK) : [], box:BOX(span, h || 300)}, k,
          keys.map(function(x){ var q = a.filter(function(r){ return r[k] === x; }), segs = by === 'kind' ? ['2P','SP'].map(function(t){ return [q.filter(function(r){ return r.kind === t; }).length, COLK[t]]; }) : dispSegs(q);
            return {v:x, label:lblf(x), segs:segs, tot:q.length, val:'' + q.length, tip:by === 'kind' ? lblf(x) + ': ' + segs[0][0] + ' 2P, ' + segs[1][0] + ' SP' : tipD(lblf(x), q)}; }), (h || 300) - 130); };
      var statusChart = function(span){ var a = ciclosF('status'), o = cnt(a, 'status');
        return hChart({title:'Baterias por status', sub:a.length + ' bateria(s) no período', box:BOX(span, 330)}, 'status', Object.keys(CHIP).map(function(k){ return {v:k, label:k, n:o[k] || 0}; }), 150); };
      var kpi = function(label, value, sub, ac){ return {label:label, value:milhar(value), sub:milhar(sub), st:'background:#fff;border:1px solid #e6ebf1;border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:4px;box-shadow:inset 4px 0 0 ' + (ac || '#1d5fa0') + ',0 1px 2px rgba(16,38,66,.05),0 8px 24px rgba(16,38,66,.07)'}; };
      // números base (todos os filtros + seleção)
      var A = rowsF(null), AI = insp(A), AJ = inj(A), o0 = cnt(AI, 'disp'), Tq = tracosF(null).map(function(q){ return q.t; }), tOut = Tq.filter(out).length, Cc = ciclosF(null);
      var dOut = Tq.filter(function(t){ return t.dens < 430 || t.dens > 600; }).length, fOut = Tq.filter(function(t){ return t.flow < 33 || t.flow > 40; }).length;
      var avg = function(a, k, d){ return a.length ? (a.reduce(function(x, t){ return x + t[k]; }, 0) / a.length).toFixed(d).replace('.', ',') : '—'; };
      var ciclosInsp = Cc.filter(function(c){ return ['Etiquetas pendentes','Aguardando final','Concluída','Exportada'].indexOf(c.status) >= 0; }).length;
      var PROD_ST = ['Em cura','Em inspeção V/D','Etiquetas pendentes','Aguardando final','Concluída','Exportada'];
      var F = s.fin, fdesc = 0, fuso = 0, cK = {'2P':parseFloat(String(F.c2P).replace(',', '.')), 'SP':parseFloat(String(F.cSP).replace(',', '.'))}, cRet = parseFloat(String(F.retr).replace(',', '.'));
      var hasCusto = !isNaN(cK['2P']) && !isNaN(cK['SP']);
      var fin = function(a){ var o = {rnrRef:0, rnrUso:0, cnq:0, mg:0, potencial:0, m2Ref:0, m2Uso:0, m2Ret:0, nRet:0, nRef:0, nUso:0};
        a.forEach(function(r){ var pl = r.preco * (1 - fdesc) * r.area; if (r.disp) o.potencial += pl;
          if (r.disp === 'Refugo') { o.nRef++; o.m2Ref += r.area; o.rnrRef += pl; if (hasCusto) { o.cnq += r.area * cK[r.kind]; o.mg += pl - r.area * cK[r.kind]; } }
          else if (r.disp === 'Uso no estado') { o.nUso++; o.m2Uso += r.area; o.rnrUso += pl * fuso; o.mg += pl * fuso; }
          else if (r.disp === 'Retrabalho') { o.nRet++; o.m2Ret += r.area; } });
        if (!isNaN(cRet)) o.cnq += o.nRet * cRet; o.rnr = o.rnrRef + o.rnrUso; return o; };
      var batDayChart = function(span){ var a = ciclosF('day').filter(function(c){ return PROD_ST.indexOf(c.status) >= 0; }), nd = perD.filter(function(d){ return a.some(function(c){ return c.day === d; }); }).length;
        return vChart({title:'Baterias produzidas por dia', sub:'Ciclos com enchimento finalizado · média ' + (nd ? (a.length / nd).toFixed(1).replace('.', ',') : '—') + ' por dia', box:BOX(span, 410)}, 'day',
          perD.map(function(d){ var q = a.filter(function(c){ return c.day === d; }), t1 = q.filter(function(c){ return c.tur === '1'; }).length; return {v:d, label:d.slice(0, 5), xl:'Dia ' + d.slice(0, 5), segs:[[t1, '#1d5fa0'], [q.length - t1, '#8fbbe8']], tot:q.length, val:'' + q.length, tip:d + ': ' + q.length + ' bateria(s), ' + t1 + ' no turno 1 e ' + (q.length - t1) + ' no turno 2'}; }), H); };
      var quadChart = function(span, h){ var a = insp(rowsF('pal')), pm = s.palMode === 'un';
        var o = base({title:'Falhas por palete', sub:pm ? 'Painéis reprovados por palete' : '% dos painéis inspecionados de cada palete', box:BOX(span, h || 410), isQuad:true, hasModes:true,
          modes:[['pct','%'],['un','Unidades']].map(function(m){ var on = (s.palMode || 'pct') === m[0]; return {label:m[1], click:function(){ self.up(function(n){ n.palMode = m[0]; }); }, st:'border:0;border-radius:8px;padding:5px 12px;font:600 12.5px Inter,system-ui,sans-serif;cursor:pointer;' + (on ? 'background:#fff;color:#0f2238;box-shadow:0 1px 3px rgba(16,38,66,.15)' : 'background:transparent;color:#566a82')}; })});
        o.quads = ['1','3','2','4'].map(function(pl){ var q = a.filter(function(r){ return r.pal === pl; }), f = fails(q), on = dimd('pal', pl), oc = cnt(f, 'disp'), sel = XF && XF.k === 'pal' && XF.v === pl;
          return {label:'Palete ' + pl, big:pm ? milhar(f.length) : pct(f.length, q.length), sub:pm ? 'de ' + milhar(q.length) + ' inspecionados · ' + pct(f.length, q.length) : f.length + ' de ' + q.length + ' painéis',
            det:['Refugo','Retrabalho','Uso no estado'].map(function(d){ return {label:d + ' ' + (pm ? (oc[d] || 0) : pct(oc[d] || 0, q.length)), dot:'width:9px;height:9px;border-radius:2px;background:' + COLD[d]}; }),
            tip:'Palete ' + pl + ': ' + f.length + ' reprovado(s) de ' + q.length, click:pick('pal', pl, 'Palete ' + pl),
            st:'display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:4px;padding:12px 16px;border-radius:14px;cursor:pointer;text-align:left;font:inherit;color:#0f2238;background:linear-gradient(180deg,#ffffff,#f5f8fc);border:' + (sel ? '2px solid #1d5fa0' : '1px solid #e1e7ef') + ';opacity:' + (on ? '.35' : '1')}; });
        return o; };
      var lineChart = function(span, h){ var a = insp(rowsF('day')), pts = perD.map(function(d){ var q = a.filter(function(r){ return r.day === d; }), f = q.filter(function(r){ return r.disp === 'Refugo'; }).length; return {d:d, n:q.length, f:f, r:q.length ? f / q.length * 100 : null}; });
        var vals = pts.filter(function(x){ return x.r !== null; }), tot = a.length, totF = a.filter(function(r){ return r.disp === 'Refugo'; }).length, avgR = tot ? totF / tot * 100 : 0;
        var mx = Math.max.apply(null, vals.map(function(x){ return x.r; }).concat([avgR, 1])) * 1.25, n = pts.length, X = function(i){ return n > 1 ? 4 + i * 92 / (n - 1) : 50; }, Y = function(v){ return 100 - v / mx * 100; };
        var o = base({title:'Taxa de refugo ao longo do tempo', sub:'% de painéis refugados entre os inspecionados, por dia · média do período ' + pct(totF, tot), box:BOX(span, h || 410), isLine:true,
          legend:[{label:'Taxa de refugo', dot:'width:14px;height:3px;border-radius:2px;background:#c24141'},{label:'Média do período', dot:'width:14px;height:0;border-top:2px dashed #7b8796'}]});
        o.pts = pts.map(function(x, i){ return x.r === null ? null : (X(i) * 10).toFixed(1) + ',' + (Y(x.r) * 2).toFixed(1); }).filter(Boolean).join(' ');
        o.avgPts = '40,' + (Y(avgR) * 2).toFixed(1) + ' 960,' + (Y(avgR) * 2).toFixed(1);
        o.grid = [0, .5, 1].map(function(g){ return {label:(Math.round(mx * g * 10) / 10).toFixed(1).replace('.', ',') + '%', st:'position:absolute;left:0;right:0;top:' + (100 - g * 100) + '%;border-top:1px ' + (g === 0 ? 'solid #c9d2de' : 'dashed #e3e8ef') + ';font-size:10.5px;color:#7b8796'}; });
        o.dots = pts.map(function(x, i){ if (x.r === null) return {st:'display:none', lst:'display:none', val:'', tip:'', click:null}; var on = dimd('day', x.d), sel = XF && XF.k === 'day' && XF.v === x.d;
          return {val:pct(x.f, x.n), tip:x.d + ': ' + x.f + ' refugo(s) em ' + x.n + ' inspecionados', click:pick('day', x.d, 'Dia ' + x.d.slice(0, 5)),
            st:'position:absolute;left:calc(' + X(i) + '% - 9px);top:calc(' + Y(x.r) + '% - 9px);width:18px;height:18px;border-radius:50%;border:3px solid #fff;background:#c24141;box-shadow:0 1px 4px rgba(16,38,66,.35);cursor:pointer;padding:0;opacity:' + (on ? '.35' : '1') + (sel ? ';outline:2px solid #0f2238' : ''),
            lst:'position:absolute;left:calc(' + X(i) + '% - 30px);width:60px;text-align:center;top:calc(' + Y(x.r) + '% - 30px);font-size:11.5px;font-weight:700;color:#0f2238;opacity:' + (on ? '.35' : '1')}; });
        o.xl = pts.map(function(x, i){ return {label:x.d.slice(0, 5), st:'position:absolute;left:calc(' + X(i) + '% - 24px);width:48px;text-align:center;font-size:11px;color:#566a82'}; });
        return o; };
      var gLine = function(o, k, pts, color, unit, dig){ var vals = pts.filter(function(x){ return x.v !== null; }).map(function(x){ return x.v; }), n = pts.length;
        var lo = vals.length ? Math.min.apply(null, vals) : 0, hi = vals.length ? Math.max.apply(null, vals) : 1, pad0 = (hi - lo) * .25 || Math.max(1, hi * .05), mn = lo - pad0, mx = hi + pad0, av = vals.length ? vals.reduce(function(x, y){ return x + y; }, 0) / vals.length : 0;
        var X = function(i){ return n > 1 ? 4 + i * 92 / (n - 1) : 50; }, Y = function(v){ return 100 - (v - mn) / (mx - mn) * 100; }, F = function(v){ return milhar(v.toFixed(dig).replace('.', ',')); };
        var r = base(Object.assign(o, {isLine:true, color:color, legend:[{label:o.serie, dot:'width:14px;height:3px;border-radius:2px;background:' + color},{label:'Média ' + F(av) + ' ' + unit, dot:'width:14px;height:0;border-top:2px dashed #7b8796'}]}));
        r.pts = pts.map(function(x, i){ return x.v === null ? null : (X(i) * 10).toFixed(1) + ',' + (Y(x.v) * 2).toFixed(1); }).filter(Boolean).join(' ');
        r.avgPts = '40,' + (Y(av) * 2).toFixed(1) + ' 960,' + (Y(av) * 2).toFixed(1);
        r.grid = [0, .5, 1].map(function(g){ return {label:F(mn + (mx - mn) * g), st:'position:absolute;left:0;right:0;top:' + (100 - g * 100) + '%;border-top:1px ' + (g === 0 ? 'solid #c9d2de' : 'dashed #e3e8ef') + ';font-size:10.5px;color:#7b8796'}; });
        r.dots = pts.map(function(x, i){ if (x.v === null) return {st:'display:none', lst:'display:none', val:'', tip:'', click:null}; var on = dimd(k, x.key), sel = XF && XF.k === k && XF.v === x.key;
          return {val:F(x.v), tip:x.tip, click:pick(k, x.key, x.xl), st:'position:absolute;left:calc(' + X(i) + '% - 9px);top:calc(' + Y(x.v) + '% - 9px);width:18px;height:18px;border-radius:50%;border:3px solid #fff;background:' + color + ';box-shadow:0 1px 4px rgba(16,38,66,.35);cursor:pointer;padding:0;opacity:' + (on ? '.35' : '1') + (sel ? ';outline:2px solid #0f2238' : ''),
            lst:'position:absolute;left:calc(' + X(i) + '% - 30px);width:60px;text-align:center;top:calc(' + Y(x.v) + '% - 30px);font-size:11.5px;font-weight:700;color:#0f2238;opacity:' + (on ? '.35' : '1')}; });
        r.xl = pts.map(function(x, i){ return {label:x.label, st:'position:absolute;left:calc(' + X(i) + '% - 24px);width:48px;text-align:center;font-size:11px;color:#566a82'}; });
        return r; };
      var capC = function(cs){ var o = {cap:0, inj:0, mont:0, nmQ:0, nmM:0, vQ:0, vM:0, vS:0, vnm:0, m2nm:0}; cs.forEach(function(q){ q.c.pos.forEach(function(x){ o.cap++; if (x.traco) o.inj++; if (x.mont) { o.mont++; return; } var si = skuInfo((q.c.sku || [])[x.p - 1]) || {area:1.83, preco:0}, val = si.area * (si.preco || 0); o.vnm += val; o.m2nm += si.area; if (x.nm === 'Falha de montagem') { o.nmQ++; o.vQ += val; } else if (x.nm === 'Manutenção') { o.nmM++; o.vM += val; } else o.vS += val; }); }); return o; };
      var Bp = Cc.filter(function(c){ return PROD_ST.indexOf(c.status) >= 0; }), ndP = perD.filter(function(d){ return Bp.some(function(c){ return c.day === d; }); }).length;
      var AP = AI.filter(function(r){ return r.disp === 'Aprovado'; }), m2Ap = AP.reduce(function(x, r){ return x + r.area; }, 0), FIN = fin(A);
      if (PG === 'expedicao') { if (window.Expedicao) window.Expedicao.painel(v, {kpi:kpi, vChart:vChart, hChart:hChart, tbl:tbl, base:base, BOX:BOX, pick:pick, XF:XF, O:O, uniq:uniq, legOf:legOf, H:H});
      } else if (PG === 'geral') {
        v.kpis = [kpi('Baterias produzidas', '' + Bp.length, 'baterias com enchimento finalizado'), kpi('Média de baterias por dia', ndP ? (Bp.length / ndP).toFixed(1).replace('.', ',') : '—', ndP + ' dia(s) com produção'),
          kpi('Painéis produzidos', '' + AJ.length, (A.length - AJ.length) + ' berço(s) montado(s) sem injeção'), kpi('Painéis aprovados', '' + AP.length, pct(AP.length, AI.length) + ' dos ' + AI.length + ' inspecionados', COLD['Aprovado']),
          kpi('M² aprovados', m2(m2Ap).replace(' m²', ''), 'm² de painéis aprovados', COLD['Aprovado']), kpi('Refugo', pct(o0['Refugo'] || 0, AI.length), (o0['Refugo'] || 0) + ' painéis · ' + m2(FIN.m2Ref), COLD['Refugo']),
          kpi('Retrabalho + uso no estado', pct((o0['Retrabalho'] || 0) + (o0['Uso no estado'] || 0), AI.length), (o0['Retrabalho'] || 0) + ' retrabalho · ' + (o0['Uso no estado'] || 0) + ' uso no estado', COLD['Retrabalho']),
          kpi('Receita perdida', brl(FIN.rnr), 'painéis refugados × preço de Tabela', COLD['Refugo'])];
        v.charts = [dayChart(8), dispChart(4), batDayChart(6), quadChart(6), batChart(6), paretoChart(6), heatChart(6), lineChart(6),
          stackBy(4, 'tur', 'Por turno', ['1','2'], function(x){ return 'Turno ' + x; }, 'disp'), stackBy(4, 'mod', 'Por modelo de bateria', ['100% 2P','100% SP','Híbrida'], function(x){ return x; }, 'disp'), stackBy(4, 'esp', 'Por espessura', ['75 mm','90 mm','95 mm','120 mm'], function(x){ return x; }, 'disp')];
      } else if (PG === 'producao') {
        var cp0 = capC(Bp), AJp = AJ.filter(function(r){ return PROD_ST.indexOf(r.status) >= 0; }), m2P = AJ.reduce(function(x, r){ return x + r.area; }, 0);
        v.kpis = [kpi('Baterias produzidas', '' + Bp.length, 'enchimento finalizado no período'), kpi('Média de baterias por dia', ndP ? (Bp.length / ndP).toFixed(1).replace('.', ',') : '—', ndP + ' dia(s) com produção'),
          kpi('Painéis produzidos', '' + AJ.length, 'painéis injetados'), kpi('M² produzidos', m2(m2P).replace(' m²', ''), 'm² de painéis injetados'),
          kpi('Painéis aprovados', '' + AP.length, pct(AP.length, AI.length) + ' dos ' + AI.length + ' inspecionados', COLD['Aprovado']), kpi('M² aprovados', m2(m2Ap).replace(' m²', ''), 'm² de painéis aprovados', COLD['Aprovado']),
          kpi('Aproveitamento da bateria', pct(cp0.inj, cp0.cap), cp0.inj + ' painéis em ' + cp0.cap + ' berços das baterias produzidas'), kpi('Berços não montados', '' + (cp0.cap - cp0.mont), brl(cp0.vnm) + ' de receita não realizada', COLD['Retrabalho'])];
        var pm = s.prodMode || 'bat', aD = inj(rowsF('day')), bD = ciclosF('day').filter(function(c){ return PROD_ST.indexOf(c.status) >= 0; });
        var prodC = vChart({title:pm === 'bat' ? 'Baterias produzidas por dia' : (pm === 'pnl' ? 'Painéis produzidos por dia' : 'M² produzidos por dia'), sub:pm === 'bat' ? 'Por turno' : 'Por tipo de painel', legend:pm === 'bat' ? [{label:'Turno 1', dot:'width:10px;height:10px;border-radius:3px;background:#1d5fa0'},{label:'Turno 2', dot:'width:10px;height:10px;border-radius:3px;background:#8fbbe8'}] : legOf(['2P','SP'], COLK), box:BOX(8, 330)}, 'day',
          perD.map(function(d){ if (pm === 'bat') { var q = bD.filter(function(c){ return c.day === d; }), t1 = q.filter(function(c){ return c.tur === '1'; }).length; return {v:d, label:d.slice(0, 5), xl:'Dia ' + d.slice(0, 5), segs:[[t1, '#1d5fa0'], [q.length - t1, '#8fbbe8']], tot:q.length, val:'' + q.length, tip:d + ': ' + q.length + ' bateria(s)'}; }
            var q2 = aD.filter(function(r){ return r.day === d; }), f = pm === 'm2' ? function(a){ return a.reduce(function(x, r){ return x + r.area; }, 0); } : function(a){ return a.length; }, a2 = f(q2.filter(function(r){ return r.kind === '2P'; })), aS = f(q2.filter(function(r){ return r.kind === 'SP'; })), t = a2 + aS;
            return {v:d, label:d.slice(0, 5), xl:'Dia ' + d.slice(0, 5), segs:[[a2, COLK['2P']], [aS, COLK['SP']]], tot:t, val:pm === 'm2' ? Math.round(t) + '' : '' + t, tip:d + ': ' + (pm === 'm2' ? m2(a2) + ' 2P, ' + m2(aS) + ' SP' : a2 + ' 2P, ' + aS + ' SP')}; }), H);
        prodC.hasModes = true; prodC.modes = [['bat','Baterias'],['pnl','Painéis'],['m2','M²']].map(function(m){ var on = pm === m[0]; return {label:m[1], click:function(){ self.up(function(n){ n.prodMode = m[0]; }); }, st:'border:0;border-radius:8px;padding:5px 12px;font:600 12.5px Inter,system-ui,sans-serif;cursor:pointer;' + (on ? 'background:#fff;color:#0f2238;box-shadow:0 1px 3px rgba(16,38,66,.15)' : 'background:transparent;color:#566a82')}; });
        var skuO = cnt(inj(rowsF('sku')), 'sku'), skL = Object.keys(skuO).sort(function(x, y){ return skuO[y] - skuO[x]; }).slice(0, 8);
        v.charts = [prodC,
          (function(){ var a = inj(rowsF('kind')), o = cnt(a, 'kind'); return hChart({title:'Por tipo de painel', sub:a.length + ' painéis produzidos', box:BOX(4, 330)}, 'kind', ['2P','SP'].map(function(t){ return {v:t, label:t, n:o[t] || 0, ext:pct(o[t] || 0, a.length), color:COLK[t]}; }), 60); })(),
          stackBy(4, 'tur', 'Por turno', ['1','2'], function(x){ return 'Turno ' + x; }, 'kind'), stackBy(4, 'esp', 'Por espessura', ['75 mm','90 mm','95 mm','120 mm'], function(x){ return x; }, 'kind'), stackBy(4, 'mod', 'Por modelo de bateria', ['100% 2P','100% SP','Híbrida'], function(x){ return x; }, 'kind'),
          hChart({title:'Painéis por SKU', sub:'8 SKUs com mais painéis', box:BOX(7, 360)}, 'sku', skL.map(function(k){ var f = skuF(k); return {v:k, label:k ? k + (f ? ' · ' + f.d : '') : 'SKU não informado', xl:k ? 'SKU ' + k : 'SKU não informado', n:skuO[k], ext:pct(skuO[k], AJ.length)}; }), 260),
          hChart({title:'Berços não montados', sub:'Por motivo · receita não realizada: ' + brl(cp0.vnm) + ' (preço de Tabela)', box:BOX(5, 360)}, null, [['Falha de montagem', cp0.nmQ, COLD['Refugo'], cp0.vQ], ['Manutenção', cp0.nmM, COLD['Retrabalho'], cp0.vM], ['Sem motivo', cp0.cap - cp0.mont - cp0.nmQ - cp0.nmM, '#9aa7b6', cp0.vS]].filter(function(x){ return x[1] || x[0] !== 'Sem motivo'; }).map(function(x){ return {v:x[0], label:x[0], n:x[1], nl:x[1] + ' berços', ext:brl(x[3]), tip:x[0] + ': ' + x[1] + ' berço(s) não montado(s), ' + brl(x[3]) + ' de receita não realizada', color:x[2]}; }), 135),
          tbl({title:'Baterias do período', sub:'Clique numa linha para filtrar o painel por essa bateria', box:BOX(12)}, ['Data','Turno','Bateria','Modelo','Espessura','Status','Injetados','Aproveitamento','Aprovados','Reprovados'],
            Cc.slice().sort(function(x, y){ return dnum(y.day) - dnum(x.day) || y.tur - x.tur || x.bat - y.bat; }),
            function(c){ var q = A.filter(function(r){ return r.cid === c.cid; }), ij = inj(q).length; return [c.day.slice(0, 5), 'T' + c.tur, pad(Number(c.bat)), c.mod, c.esp, c.status, '' + ij, pct(ij, c.c.pos.length), '' + q.filter(function(r){ return r.disp === 'Aprovado'; }).length, '' + fails(q).length]; },
            function(c){ return {go:pick('cid', c.cid, c.cl), on:XF && XF.k === 'cid' && XF.v === c.cid}; })];
      } else if (PG === 'qualidade') {
        var FL = fails(A), fo = cnt(FL, 'def'), topD = Object.keys(fo).sort(function(x, y){ return fo[y] - fo[x]; })[0], po = cnt(FL, 'pos'), topP = Object.keys(po).sort(function(x, y){ return po[y] - po[x]; })[0];
        v.kpis = [kpi('Painéis inspecionados', '' + AI.length, AJ.length - AI.length + ' injetado(s) ainda sem inspeção'), kpi('Aprovação', pct(o0['Aprovado'] || 0, AI.length), (o0['Aprovado'] || 0) + ' aprovados', COLD['Aprovado']),
          kpi('Painéis reprovados', '' + FL.length, pct(FL.length, AI.length) + ' dos inspecionados', COLD['Refugo']), kpi('Refugo', pct(o0['Refugo'] || 0, AI.length), (o0['Refugo'] || 0) + ' painéis', COLD['Refugo']),
          kpi('Retrabalho', pct(o0['Retrabalho'] || 0, AI.length), (o0['Retrabalho'] || 0) + ' painéis', COLD['Retrabalho']), kpi('Uso no estado', pct(o0['Uso no estado'] || 0, AI.length), (o0['Uso no estado'] || 0) + ' painéis', COLD['Uso no estado']),
          kpi('Defeito mais frequente', topD ? topD.slice(0, 2) : '—', topD ? topD.slice(5) + ' · ' + fo[topD] + ' painéis' : 'sem reprovação'), kpi('Posição mais crítica', topP ? 'P' + topP.replace('-', '.') : '—', topP ? po[topP] + ' reprovação(ões) nessa posição' : 'sem reprovação')];
        var aDQ = insp(rowsF('day'));
        var supC = function(k, title, sub){ var a = insp(rowsF(k)).filter(function(r){ return r[k]; }), L = uniq(a.map(function(r){ return r[k]; })).map(function(f){ var q = a.filter(function(r){ return r[k] === f; }); return {f:f, n:q.length, x:fails(q).length}; }).sort(function(x, y){ return y.x / y.n - x.x / x.n; });
          return hChart({title:title, sub:sub, box:BOX(4, 260), bmax:36}, k, L.map(function(it){ return {v:it.f, label:it.f.replace(/[\[\]]/g, ''), xl:title.replace('Reprova por f', 'F') + ': ' + it.f.replace(/[\[\]]/g, ''), n:Math.round(it.x / it.n * 1000) / 10, nl:pct(it.x, it.n), ext:it.x + ' de ' + it.n, tip:it.f + ': ' + it.x + ' reprovados em ' + it.n + ' inspecionados (' + pct(it.x, it.n) + ')', color:COLD['Refugo']}; }), 110); };
        var SUPK = [['fCim','Cimento'],['fEps','EPS'],['fSp','Superplastificante'],['fInc','Incorporador de ar'],['fFib','Fibra'],['fPla','Placa cimentícia']], SUPT = [];
        SUPK.forEach(function(sk){ uniq(AI.map(function(r){ return r[sk[0]]; })).sort().forEach(function(f){ SUPT.push({k:sk[0], t:sk[1], f:f, q:AI.filter(function(r){ return r[sk[0]] === f; })}); }); });
        v.charts = [paretoChart(7), dispChart(5),
          lineChart(7), quadChart(5),
          supC('fCim', 'Reprova por fornecedor de cimento', '% dos painéis inspecionados · clique para filtrar'), supC('fEps', 'Reprova por fornecedor de EPS', '% dos painéis inspecionados · clique para filtrar'), supC('fPla', 'Reprova por fornecedor da placa', 'Só painéis com placa cimentícia (2P)'),
          tbl({title:'Qualidade por fornecedor', sub:'Clique numa linha para filtrar o painel pelo fornecedor', box:BOX(12)}, ['Insumo','Fornecedor','Inspecionados','Reprovados','Taxa de reprova','Refugo','Retrabalho','Uso no estado','Defeito principal'],
            SUPT.slice().sort(function(x, y){ return SUPK.map(function(z){ return z[0]; }).indexOf(x.k) - SUPK.map(function(z){ return z[0]; }).indexOf(y.k) || fails(y.q).length / y.q.length - fails(x.q).length / x.q.length; }),
            function(x){ var o = cnt(x.q, 'disp'), fd = cnt(fails(x.q), 'def'), td = Object.keys(fd).sort(function(a, b){ return fd[b] - fd[a]; })[0]; return [x.t, x.f.replace(/[\[\]]/g, ''), '' + x.q.length, '' + fails(x.q).length, pct(fails(x.q).length, x.q.length), '' + (o['Refugo'] || 0), '' + (o['Retrabalho'] || 0), '' + (o['Uso no estado'] || 0), td ? td.slice(0, 2) + ' (' + fd[td] + ')' : '—']; },
            function(x){ return {go:pick(x.k, x.f, x.t + ': ' + x.f.replace(/[\[\]]/g, '')), on:XF && XF.k === x.k && XF.v === x.f}; }),
          heatChart(12, 330, 40),
          tbl({title:'Painéis reprovados', sub:'Clique numa linha para filtrar pela bateria', box:BOX(12)}, ['Data','Turno','Bateria','Posição','Tipo','Defeito','Disposição','Traço'],
            FL.slice().sort(function(x, y){ return dnum(y.day) - dnum(x.day) || x.bat - y.bat || x.p - y.p || x.n - y.n; }),
            function(r){ var t = r.tid ? tById[r.tid] : null; return [r.day.slice(0, 5), 'T' + r.tur, pad(Number(r.bat)), 'P' + r.p + '.' + r.n, r.kind, r.def, r.disp, t ? tLabel(t) + ' · ' + t.dens + ' kg/m³' : '—']; },
            function(r){ return {go:pick('cid', r.cid, r.cl), on:XF && XF.k === 'cid' && XF.v === r.cid}; })];
      } else if (PG === 'baterias') {
        var NUMS = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];
        var bS = NUMS.map(function(b){ var q = AI.filter(function(r){ return r.bat === '' + b; }), f = fails(q).length; return {b:b, n:q.length, f:f, r:q.length ? f / q.length : -1}; }).filter(function(x){ return x.n; }).sort(function(x, y){ return y.r - x.r; });
        var bA = NUMS.map(function(b){ var o = capC(Bp.filter(function(c){ return c.bat === '' + b; })); return {b:b, cap:o.cap, inj:o.inj, r:o.cap ? o.inj / o.cap : -1}; }).filter(function(x){ return x.cap; }).sort(function(x, y){ return y.r - x.r; });
        var cpT = capC(Bp), andam = C.filter(function(c){ return ['Em montagem','Pronta p/ injeção','Em injeção','Em cura','Em inspeção V/D'].indexOf(c.status) >= 0; }).length;
        v.kpis = [kpi('Baterias produzidas', '' + Bp.length, uniq(Bp.map(function(c){ return c.bat; })).length + ' das 15 baterias usadas no período'), kpi('Baterias em andamento', '' + andam, 'da montagem até a inspeção V/D, agora'),
          kpi('Aguardando inspeção final', '' + C.filter(function(c){ return c.status === 'Aguardando final' || c.status === 'Etiquetas pendentes'; }).length, 'com etiquetas pendentes ou na fila da final'), kpi('Aproveitamento total', pct(cpT.inj, cpT.cap), cpT.inj + ' painéis em ' + cpT.cap + ' berços'),
          kpi('Bateria com mais falha', bS.length ? 'B' + pad(bS[0].b) : '—', bS.length ? pct(bS[0].f, bS[0].n) + ' de falha (' + bS[0].f + ' de ' + bS[0].n + ')' : '', COLD['Refugo']), kpi('Bateria com menos falha', bS.length ? 'B' + pad(bS[bS.length - 1].b) : '—', bS.length ? pct(bS[bS.length - 1].f, bS[bS.length - 1].n) + ' de falha' : '', COLD['Aprovado']),
          kpi('Maior aproveitamento', bA.length ? 'B' + pad(bA[0].b) : '—', bA.length ? pct(bA[0].inj, bA[0].cap) + ' dos berços injetados' : '', COLD['Aprovado']), kpi('Menor aproveitamento', bA.length ? 'B' + pad(bA[bA.length - 1].b) : '—', bA.length ? pct(bA[bA.length - 1].inj, bA[bA.length - 1].cap) + ' dos berços injetados' : '', COLD['Retrabalho'])];
        var aB = rowsF('bat'), cB = ciclosF('bat').filter(function(c){ return PROD_ST.indexOf(c.status) >= 0; });
        v.charts = [vChart({title:'Aproveitamento por bateria', sub:'% dos berços que viraram painel (nem toda bateria é montada 100%)', box:BOX(12, 330)}, 'bat', NUMS.map(function(b){ var o = capC(cB.filter(function(c){ return c.bat === '' + b; })), r = o.cap ? o.inj / o.cap * 100 : 0;
            return {v:'' + b, label:'Bateria ' + pad(b), xl:'Bateria ' + pad(b), segs:[[r, r && r < 90 ? '#d9a400' : SEQ]], tot:r, val:o.cap ? pct(o.inj, o.cap) : '', tip:'Bateria ' + pad(b) + ': ' + (o.cap ? o.inj + ' painéis em ' + o.cap + ' berços (' + pct(o.inj, o.cap) + ')' : 'não produzida no período')}; }), H),
          batChart(6),
          vChart({title:'Baterias produzidas por número', sub:'Quantas vezes cada bateria foi produzida', box:BOX(6, 330)}, 'bat', NUMS.map(function(b){ var n = cB.filter(function(c){ return c.bat === '' + b; }).length; return {v:'' + b, label:'' + b, xl:'Bateria ' + pad(b), segs:[[n, SEQ]], tot:n, val:n ? '' + n : '', tip:'Bateria ' + pad(b) + ': produzida ' + n + ' vez(es)'}; }), H),
          vChart({title:'Disposição por bateria', sub:'Painéis inspecionados', legend:legOf(DISPS, COLD), box:BOX(8, 330)}, 'bat', NUMS.map(function(b){ var q = insp(aB).filter(function(r){ return r.bat === '' + b; }); return {v:'' + b, label:'' + b, xl:'Bateria ' + pad(b), segs:dispSegs(q), tot:q.length, val:q.length ? '' + q.length : '', tip:tipD('Bateria ' + pad(b), q)}; }), H),
          statusChart(4),
          tbl({title:'Resumo por bateria', sub:'Clique numa linha para abrir a ficha da bateria', box:BOX(12)}, ['Bateria','Conjunto','Produzida (vezes)','Aproveitamento','Painéis','Aprovação','Refugo','Retrabalho','Uso no estado','Defeito principal','Última'],
            NUMS.filter(function(b){ return Cc.some(function(c){ return c.bat === '' + b; }); }),
            function(b){ var q = AI.filter(function(r){ return r.bat === '' + b; }), o = cnt(q, 'disp'), fd = cnt(fails(q), 'def'), td = Object.keys(fd).sort(function(x, y){ return fd[y] - fd[x]; })[0], cs = Cc.filter(function(c){ return c.bat === '' + b; }).sort(function(x, y){ return dnum(y.day) - dnum(x.day) || y.tur - x.tur; }), ap = capC(Bp.filter(function(c){ return c.bat === '' + b; }));
              return ['Bateria ' + pad(b), LET.charAt(b - 1), '' + Bp.filter(function(c){ return c.bat === '' + b; }).length, pct(ap.inj, ap.cap), '' + q.length, pct(o['Aprovado'] || 0, q.length), pct(o['Refugo'] || 0, q.length), pct(o['Retrabalho'] || 0, q.length), pct(o['Uso no estado'] || 0, q.length), td ? td.slice(0, 2) + ' (' + fd[td] + ')' : '—', cs.length ? cs[0].day.slice(0, 5) + ' T' + cs[0].tur + ' · ' + cs[0].status : '—']; },
            function(b){ var cs = Cc.filter(function(c){ return c.bat === '' + b; }); return {go:function(){ self.up(function(n){ if (cs.length === 1) { n.modal = 'ficha'; n.fichaId = cs[0].cid; } else { n.modal = 'fichaPick'; n.pickBat = '' + b; } }); }, on:false}; })];
      } else if (PG === 'financeiro') {
        var cpF = capC(Bp), ndR = perD.filter(function(d){ return A.some(function(r){ return r.day === d; }); }).length || 1;
        v.kpis = [kpi('Receita perdida', brl(FIN.rnr), 'painéis refugados × preço de Tabela', COLD['Refugo']), kpi('Receita não realizada', brl(cpF.vnm), (cpF.cap - cpF.mont) + ' berços não montados (' + cpF.nmQ + ' falha de montagem · ' + cpF.nmM + ' manutenção)', COLD['Retrabalho']),
          kpi('Receita perdida por dia', brl(FIN.rnr / ndR), 'média de ' + ndR + ' dia(s) com produção', COLD['Refugo']), kpi('Preço médio do refugo', FIN.m2Ref ? 'R$ ' + Math.round(FIN.rnr / FIN.m2Ref) : '—', 'R$ por m² refugado', COLD['Refugo']),
          kpi('Painéis refugados', '' + FIN.nRef, pct(FIN.nRef, AI.length) + ' dos inspecionados', COLD['Refugo']), kpi('M² refugados', m2(FIN.m2Ref).replace(' m²', ''), 'm² que deixaram de ser vendidos', COLD['Refugo']),
          kpi('M² em uso no estado', m2(FIN.m2Uso).replace(' m²', ''), FIN.nUso + ' painéis · não precificado', COLD['Uso no estado']), kpi('M² retrabalhados', m2(FIN.m2Ret).replace(' m²', ''), FIN.nRet + ' painéis · não precificado', COLD['Retrabalho'])];
        var aDF = rowsF('day');
        var byKey = function(k){ var o = {}; rowsF(k).forEach(function(r){ if (r.disp !== 'Refugo') return; o[r[k]] = (o[r[k]] || 0) + r.preco * r.area; }); return o; };
        var dO = byKey('def'), dL = Object.keys(dO).sort(function(x, y){ return dO[y] - dO[x]; }).slice(0, 8);
        var sO = byKey('sku'), sL = Object.keys(sO).sort(function(x, y){ return sO[y] - sO[x]; }).slice(0, 8);
        var kO = byKey('kind'), bO = byKey('bat');
        v.charts = [vChart({title:'Receita perdida por dia', sub:'R$ dos painéis refugados, pelo preço de Tabela', box:BOX(8, 330)}, 'day',
            perD.map(function(d){ var f1 = fin(aDF.filter(function(r){ return r.day === d; })); return {v:d, label:d.slice(0, 5), xl:'Dia ' + d.slice(0, 5), segs:[[f1.rnr, COLD['Refugo']]], tot:f1.rnr, val:f1.rnr ? brl(f1.rnr).replace('R$ ', '') : '', tip:d + ': ' + brl(f1.rnr) + ' em ' + f1.nRef + ' painel(is) refugado(s)'}; }), H),
          hChart({title:'Por tipo de painel', sub:'Receita perdida', box:BOX(4, 330)}, 'kind', ['2P','SP'].map(function(t){ return {v:t, label:t, n:kO[t] || 0, nl:brl(kO[t] || 0), color:COLK[t]}; }), 60),
          hChart({title:'Receita não realizada por motivo', sub:'Berços não montados × preço de Tabela do SKU do palete', box:BOX(12, 200)}, null, [['Falha de montagem', cpF.vQ, cpF.nmQ, COLD['Refugo']], ['Manutenção', cpF.vM, cpF.nmM, COLD['Retrabalho']], ['Sem motivo', cpF.vS, cpF.cap - cpF.mont - cpF.nmQ - cpF.nmM, '#9aa7b6']].filter(function(x){ return x[2] || x[0] !== 'Sem motivo'; }).map(function(x){ return {v:x[0], label:x[0], n:x[1], nl:brl(x[1]), ext:x[2] + ' berço(s)', color:x[3]}; }), 140),
          hChart({title:'Por defeito', sub:'Onde está o dinheiro perdido', box:BOX(6, 330)}, 'def', dL.map(function(k){ return {v:k, label:k, n:dO[k], nl:brl(dO[k])}; }), 190),
          hChart({title:'Por SKU', sub:'8 SKUs com mais perda', box:BOX(6, 330)}, 'sku', sL.map(function(k){ var f = skuF(k); return {v:k, label:k ? k + (f ? ' · ' + f.d : '') : 'SKU não informado', xl:'SKU ' + k, n:sO[k], nl:brl(sO[k])}; }), 220),
          vChart({title:'Por bateria', sub:'Receita perdida (R$)', box:BOX(12, 300)}, 'bat', [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(function(b){ var x = bO['' + b] || 0; return {v:'' + b, label:'Bateria ' + pad(b), xl:'Bateria ' + pad(b), segs:[[x, SEQ]], tot:x, val:x ? brl(x).replace('R$ ', '') : '', tip:'Bateria ' + pad(b) + ': ' + brl(x)}; }), 170),
          tbl({title:'Preços usados no cálculo', sub:'Coluna Tabela da Tabela Unificada abr/2026 (R$/m²). Comprimentos sem preço próprio usam o preço por m² do painel de 3 m da mesma espessura e tipo.', box:BOX(12)}, ['SKU','Descrição','m² por painel','Tabela (R$/m²)','Valor do painel','Refugados','M² refugados','Receita perdida'],
            uniq(A.map(function(r){ return r.sku; })).map(function(k){ var q = A.filter(function(r){ return r.sku === k; }); return {k:k, q:q, f:fin(q)}; }).sort(function(x, y){ return y.f.rnr - x.f.rnr; }),
            function(x){ var f = skuF(x.k), si = skuInfo(x.k); return [x.k || '—', f ? f.d : 'SKU não informado', si ? si.area.toFixed(2).replace('.', ',') : '—', si && si.preco ? 'R$ ' + si.preco : '—', si && si.preco ? brl(si.preco * si.area) : '—', '' + x.f.nRef, m2(x.f.m2Ref), brl(x.f.rnr)]; },
            function(x){ return {go:pick('sku', x.k, 'SKU ' + x.k), on:XF && XF.k === 'sku' && XF.v === x.k}; })];
      } else {
        var nE = function(t){ return num(t.densEps); }, nT = function(t){ return num(t.tTraco); };
        var bercos = 0; s.ciclos.forEach(function(c){ c.pos.forEach(function(x){ if (x.traco && Tq.some(function(t){ return t.id === x.traco; })) bercos++; }); });
        var avgF = function(a, f, d){ var q = a.map(f).filter(function(x){ return !isNaN(x); }); return q.length ? (q.reduce(function(x, y){ return x + y; }, 0) / q.length).toFixed(d).replace('.', ',') : '—'; };
        v.kpis = [kpi('Traços', '' + Tq.length, 'no período'), kpi('Traços por bateria', Bp.length ? (Tq.length / Bp.length).toFixed(1).replace('.', ',') : '—', 'traços ÷ ' + Bp.length + ' baterias produzidas'),
          kpi('Densidade média', avg(Tq, 'dens', 0), 'kg/m³ · faixa 430–600'), kpi('Flow médio', avg(Tq, 'flow', 1), 'cm · faixa 33–40'),
          kpi('Densidade média do EPS', avgF(Tq, nE, 1), 'kg/m³'), kpi('Média de berços por traço', Tq.length ? (bercos / Tq.length).toFixed(1).replace('.', ',') : '—', bercos + ' berços enchidos'),
          kpi('Traços fora da faixa', pct(tOut, Tq.length), tOut + ' traço(s) · ' + dOut + ' por densidade, ' + fOut + ' por flow', AMB), kpi('Temperatura média do traço', avgF(Tq, nT, 1) + ' °C', 'temperatura do traço na batida')];
        var tD = tracosF('day');
        var dayPts = function(f, dig, unit){ return perD.map(function(d){ var q = tD.filter(function(x){ return x.day === d; }).map(function(x){ return f(x.t); }).filter(function(x){ return !isNaN(x); }), m = q.length ? q.reduce(function(a, b){ return a + b; }, 0) / q.length : null;
          return {key:d, label:d.slice(0, 5), xl:'Dia ' + d.slice(0, 5), v:m, tip:d + ': média ' + (m === null ? '—' : m.toFixed(dig).replace('.', ',')) + ' ' + unit + ' em ' + q.length + ' traços'}; }); };
        v.charts = [gLine({title:'Densidade média por dia', sub:'kg/m³ · faixa 430–600', serie:'Densidade média', box:BOX(6, 360)}, 'day', dayPts(function(t){ return t.dens; }, 0, 'kg/m³'), '#2370cd', 'kg/m³', 0),
          gLine({title:'Variação da densidade do EPS', sub:'Média por dia, kg/m³', serie:'Densidade do EPS', box:BOX(6, 360)}, 'day', dayPts(nE, 1, 'kg/m³'), '#7a52b3', 'kg/m³', 1),
          histChart(6, 'dens', DBK, 'Densidade dos traços', 'kg/m³', '430–600 kg/m³'), histChart(6, 'flow', FBK, 'Flow dos traços', 'cm', '33–40 cm'),
          vChart({title:'Traços por dia', sub:'Dentro e fora da faixa', legend:[{label:'Dentro', dot:'width:10px;height:10px;border-radius:3px;background:' + SEQ}, {label:'Fora', dot:'width:10px;height:10px;border-radius:3px;background:' + AMB + ';border:1px dashed #8a5a00'}], box:BOX(6, 330)}, 'day',
            perD.map(function(d){ var q = tD.filter(function(x){ return x.day === d; }), fo2 = q.filter(function(x){ return out(x.t); }).length; return {v:d, label:d.slice(0, 5), xl:'Dia ' + d.slice(0, 5), segs:[[q.length - fo2, SEQ], [fo2, AMB, true]], tot:q.length, val:'' + q.length, tip:d + ': ' + q.length + ' traços, ' + fo2 + ' fora da faixa'}; }), H),
          gLine({title:'Temperatura média do traço por dia', sub:'°C', serie:'Temperatura', box:BOX(6, 330)}, 'day', dayPts(nT, 1, '°C'), '#c24141', '°C', 1),
          tbl({title:'Traços do período', sub:'Clique numa linha para ver onde o traço foi aplicado', box:BOX(12)}, ['Data','Turno','Hora','Traço','Densidade','Flow','Dens. EPS','Temp.','Operador','Onde foi aplicado','Situação'],
            Tq.slice().sort(function(x, y){ return dnum(y.data) - dnum(x.data) || (y.hora < x.hora ? -1 : 1); }),
            function(t){ var w = where(s, t.id); return [t.data.slice(0, 5), 'T' + t.turno, t.hora, tLabel(t), t.dens + ' kg/m³', dec(t.flow) + ' cm', (t.densEps || '—') + ' kg/m³', (t.tTraco || '—') + ' °C', t.user, w.length ? w.map(function(x){ return x.bat.replace('Bateria ', 'B') + ' ' + x.pos; }).join('; ') : '—', out(t) ? 'Fora da faixa' : 'OK']; },
            function(t){ return {go:pick('tid', '' + t.id, tLabel(t) + ' (' + t.data.slice(0, 5) + ')'), on:XF && XF.k === 'tid' && XF.v === '' + t.id}; })];
      }
    }
    // portão de acesso: login Microsoft e carga do SharePoint
    v.isGate = CL.phase !== 'ready'; v.isSetup = !v.isGate && !s.users.some(function(u){ return u.h && u.ativo && u.perfil === 'Administrador'; }); if (v.isGate || v.isSetup) { v.isHome = false; v.isLogin = false; v.isProd = false; v.isExped = false; v.isAdmin = false; v.isPainel = false; v.isUsuarios = false; v.isForn = false; v.isRegistro = false; v.isDados = false; v.logged = false; }
    v.gWait = CL.phase === 'start' || CL.phase === 'loading'; v.gSignin = CL.phase === 'signin'; v.gNo = CL.phase === 'noaccess'; v.gErr = CL.phase === 'error';
    v.gMsg = CL.phase === 'loading' ? (CL.msg || 'Carregando…') : 'Abrindo…'; v.gErrTxt = CL.err || '';
    v.gConta = CL.account ? CL.account.username : '';
    v.dev = s.dev || {email:'', pass:''}; v.setDevEmail = function(e){ var val = e.target.value; self.setState(function(q){ return {dev:{email:val, pass:(q.dev || {}).pass || ''}}; }); }; v.setDevPass = function(e){ var val = e.target.value; self.setState(function(q){ return {dev:{email:(q.dev || {}).email || '', pass:val}}; }); };
    v.entrarMs = function(){ var d = self.state.dev || {}; devSignIn(d.email, d.pass); self.setState({dev:{email:d.email || '', pass:''}}); }; v.trocarConta = function(){ if (confirm('Desconectar este aparelho? Será preciso a senha do aparelho para conectar de novo.')) signIn(); }; v.gSignErr = CL.phase === 'signin' && CL.err ? CL.err : ''; v.hasSignErr = !!v.gSignErr; v.recarregar = function(){ location.reload(); };
    v.meEmail = CL.account ? CL.account.username : '';
    v.su = s.su || {}; v.suErr = !!s.suErr; v.suErrTxt = s.suErr;
    var setSu = function(k){ return function(e){ var val = e.target.value; self.up(function(n){ n.su[k] = val; n.suErr = ''; }); }; };
    v.setSuNome = setSu('nome'); v.setSuLogin = setSu('login'); v.setSuPass = setSu('pass'); v.setSuPass2 = setSu('pass2');
    v.criarAdmin = function(){ var u = s.su, lgn = String(u.login || '').trim().toLowerCase();
      var err = !u.nome ? 'Informe o nome.' : (!lgn ? 'Informe o usuário.' : (s.users.some(function(x){ return x.login === lgn; }) ? 'Já existe um usuário com esse login.' : (String(u.pass).length < 4 ? 'A senha precisa ter pelo menos 4 caracteres.' : (u.pass !== u.pass2 ? 'As senhas não conferem.' : ''))));
      if (err) { self.up(function(n){ n.suErr = err; }); return; }
      self.up(function(n){ n.users.push({login:lgn, nome:u.nome, perfil:'Administrador', ultimo:'', ativo:true, h:pwHash(lgn, u.pass)}); n.acc.push({d:hoje(), h:hhmm(), u:lgn, onde:'Usuários', t:'Criou o primeiro administrador (' + lgn + ')'}); n.su = {nome:'', login:'', pass:'', pass2:''}; n.mode = 'home'; }, 'Administrador ' + lgn + ' criado. Entre no Admin para cadastrar os usuários da produção.'); };
    v.saveErr = cloudStatus(); v.hasSaveErr = !!v.saveErr; v.syncSt = 'border-radius:999px;padding:4px 10px;font-weight:600;' + (CL.pending && (!CL.online || CL.err) ? 'background:#f4c45a;color:#3d2a00' : (!CL.online ? 'background:#f4c45a;color:#3d2a00' : 'background:rgba(255,255,255,.12);color:#dbe4ef;border:1px solid #3d5a7c'));
    // dados e exportação
    if (v.isDados) {
      var pend = s.ciclos.filter(function(c){ return c.status === 'Concluída'; }), expo = s.ciclos.filter(function(c){ return c.status === 'Exportada'; }), andam = s.ciclos.length - pend.length - expo.length;
      v.dd = {nBat:'' + s.ciclos.length, nPend:'' + pend.length, nExp:'' + expo.length, nAnd:'' + andam, nTra:'' + s.tracos.length, nUsr:'' + s.users.length, size:CL.lastSync || '—', ver:'3.10.0'};
      v.noPend = !pend.length; v.noAll = !(pend.length + expo.length);
      v.expPend = v.exportar;
      v.expAll = function(){ var rx = exportXlsx(pend.concat(expo), s.tracos, 'completo'); self.up(function(n){ acc(n, 'Exportou o Excel completo da BD_Operacional', 'Dados'); }, typeof rx === 'string' ? rx : 'Excel completo gerado: ' + rx.b + ' linha(s) em BATERIA, ' + rx.f + ' em FALHAS e ' + rx.t + ' em TRAÇO.'); };
      var exN = window.Expedicao ? window.Expedicao.exportaveis(s) : {pend:0, tot:0};
      v.dd.nPalP = '' + exN.pend; v.dd.nPal = '' + exN.tot; v.noPalP = !exN.pend; v.noPal = !exN.tot;
      v.expExp = function(){ window.Expedicao.exportar(false); }; v.expExpAll = function(){ window.Expedicao.exportar(true); };
      v.backup = function(){ download('backup-apontamento_' + stamp() + '.json', JSON.stringify(dbOf(s)), 'application/json'); self.up(function(n){ acc(n, 'Baixou a cópia de segurança dos dados', 'Dados'); }, 'Cópia baixada.'); };
      v.importar = function(e){ var f = e.target.files && e.target.files[0]; if (!f) return; var rd = new FileReader();
        rd.onload = function(){ var d; try { d = JSON.parse(rd.result); } catch (er) { d = null; } e.target.value = '';
          if (!d || d.app !== 'apontamento-lightwall') { self.up(function(n){ n.impMsg = 'Arquivo inválido: use um backup gerado por este app.'; }); return; }
          var res; self.up(function(n){ res = mergeDB(n, d); acc(n, 'Importou dados de outro aparelho: ' + res.bat + ' bateria(s) nova(s), ' + res.batAt + ' atualizada(s), ' + res.tra + ' traço(s)', 'Dados'); n.impMsg = 'Importado: ' + res.bat + ' bateria(s) nova(s), ' + res.batAt + ' atualizada(s), ' + res.tra + ' traço(s), ' + res.usr + ' usuário(s).'; }); };
        rd.readAsText(f); };
      v.impMsg = s.impMsg; v.hasImp = !!s.impMsg;
    }
    // usuários
    var nReg = {}; s.ciclos.forEach(function(c){ c.log.forEach(function(g){ nReg[g.u] = (nReg[g.u] || 0) + 1; }); }); s.tracos.forEach(function(t){ nReg[t.user] = (nReg[t.user] || 0) + 1; });
    var PERFIS = ['Montagem','Injeção','Qualidade','Inspeção Final','Expedição','Faturamento','Administrador'];
    var ultimoAdm = function(u){ return u.perfil === 'Administrador' && u.ativo && !s.users.some(function(q){ return q.login !== u.login && q.perfil === 'Administrador' && q.ativo && q.h; }); };
    v.usrRows = s.users.map(function(u){ return {nome:u.nome, login:u.login, perfil:u.perfil, ultimo:u.ultimo || '—', n:'' + (nReg[u.login] || 0), sit:u.ativo ? 'Ativo' : 'Inativo', chip:chip(u.ativo ? 'Concluída' : 'Exportada'), self:u.login === s.user, togLabel:u.ativo ? 'Desativar' : 'Ativar',
      reset:function(){ self.up(function(n){ var x = n.users.find(function(q){ return q.login === u.login; }); x.h = pwHash(x.login, '1234'); acc(n, 'Redefiniu a senha de ' + u.login); }, 'Senha de ' + u.login + ' redefinida para 1234.'); },
      toggle:function(){ if (ultimoAdm(u)) { self.up(function(){}, 'Não dá para desativar o único administrador ativo.'); return; } self.up(function(n){ var x = n.users.find(function(q){ return q.login === u.login; }); x.ativo = !x.ativo; acc(n, (x.ativo ? 'Ativou ' : 'Desativou ') + u.login); }); },
      perfOpts:PERFIS.map(function(p){ return {v:p, l:p}; }), perfDis:u.login === s.user,
      setPerfil:function(e){ var val = e.target.value; if (val === u.perfil) return; if (u.perfil === 'Administrador' && ultimoAdm(u)) { self.up(function(){}, 'Ele é o único administrador ativo: crie ou ative outro antes de mudar o setor.'); return; }
        self.up(function(n){ var x = n.users.find(function(q){ return q.login === u.login; }); acc(n, 'Mudou o setor de ' + u.login + ': ' + x.perfil + ' → ' + val); x.perfil = val; }, 'Setor de ' + u.nome + ' alterado para ' + val + '.'); }}; });
    v.usrCount = s.users.filter(function(u){ return u.ativo; }).length + ' ativo(s) de ' + s.users.length;
    v.nu = s.nu; v.nuErr = !!s.nuErr; v.nuErrTxt = s.nuErr;
    var setN = function(k){ return function(e){ var val = e.target.value; self.up(function(n){ n.nu[k] = val; n.nuErr = ''; }); }; };
    Object.assign(v, {setNuNome:setN('nome'), setNuLogin:setN('login'), setNuPerfil:setN('perfil'), setNuPass:setN('pass'), setNuPass2:setN('pass2')});
    v.criarUsr = function(){ var u = s.nu, lgn = String(u.login || '').trim().toLowerCase();
      var err = !u.nome ? 'Informe o nome.' : (!lgn ? 'Informe o usuário.' : (s.users.some(function(x){ return x.login === lgn; }) ? 'Já existe um usuário com esse login.' : (String(u.pass).length < 4 ? 'A senha precisa ter pelo menos 4 caracteres.' : (u.pass !== u.pass2 ? 'As senhas não conferem.' : ''))));
      if (err) { self.up(function(n){ n.nuErr = err; }); return; }
      self.up(function(n){ n.users.push({login:lgn, nome:u.nome, perfil:u.perfil, ultimo:'', ativo:true, h:pwHash(lgn, u.pass)}); acc(n, 'Criou o usuário ' + lgn + ' (' + u.perfil + ')'); n.nu = {nome:'', login:'', perfil:'Qualidade', pass:'', pass2:''}; }, 'Usuário ' + lgn + ' criado.'); };
    // fornecedores
    v.nf = s.nf || {tipo:'cim', nome:''}; v.nfErr = !!s.nfErr; v.nfErrTxt = s.nfErr || ''; v.semFrn = CL.semFrn;
    v.fornTipos = FORN_TIPOS.map(function(t){ return {v:t[0], l:t[1]}; });
    v.setNfTipo = function(e){ var val = e.target.value; self.up(function(n){ n.nf = Object.assign({}, n.nf, {tipo:val}); n.nfErr = ''; }); };
    v.setNfNome = function(e){ var val = e.target.value; self.up(function(n){ n.nf = Object.assign({}, n.nf, {nome:val}); n.nfErr = ''; }); };
    v.criarForn = function(){ var nm = String((s.nf || {}).nome || '').trim().replace(/\s+/g, ' '), tp = (s.nf || {}).tipo || 'cim', tl = (FORN_TIPOS.find(function(t){ return t[0] === tp; }) || [tp, tp])[1];
      var err = !nm ? 'Informe o nome do fornecedor.' : ((s.forns || []).concat(((s.forns || []).some(function(f){ return f.tipo === tp; }) ? [] : (FORN_PADRAO[tp] || []).map(function(p){ return {tipo:tp, nome:p}; }))).some(function(f){ return f.tipo === tp && !f.excluido && f.nome.toLowerCase() === nm.toLowerCase(); }) ? 'Esse fornecedor já está cadastrado como ' + tl + '.' : '');
      if (err) { self.up(function(n){ n.nfErr = err; }); return; }
      self.up(function(n){ n.forns = n.forns || [];
        fornSemear(n, tp);
        n.forns.push({id:'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tipo:tp, nome:nm, ativo:true, criado:hoje()});
        acc(n, 'Cadastrou o fornecedor ' + nm + ' (' + tl + ')', 'Fornecedores'); n.nf = {tipo:tp, nome:''}; }, 'Fornecedor ' + nm + ' cadastrado em ' + tl + '.'); };
    var fornAcao = function(tp, nome, modal){ return function(){ self.up(function(n){ fornSemear(n, tp); var f = n.forns.find(function(q){ return q.tipo === tp && q.nome === nome && !q.excluido; }); if (!f) return; n.modal = modal; n.fe = {id:f.id, nome:f.nome, fix:false}; n.feErr = ''; }); }; };
    v.fornGrupos = FORN_TIPOS.map(function(t){ var todos = (s.forns || []).filter(function(f){ return f.tipo === t[0]; }), cad = todos.filter(function(f){ return !f.excluido; }).sort(function(x, y){ return x.nome.localeCompare(y.nome, 'pt-BR'); });
      var padrao = !todos.length;
      var itens = padrao ? (FORN_PADRAO[t[0]] || []).map(function(p){ return {nome:p, sit:'Lista padrão', chip:'font-size:11.5px;border-radius:999px;padding:2px 8px;background:#eef2f7;color:#4a5b70', temBtn:false, btn:'', tog:null, edit:fornAcao(t[0], p, 'fornEdit'), del:fornAcao(t[0], p, 'fornDel')}; })
        : cad.map(function(f){ return {nome:f.nome, sit:f.ativo !== false ? 'Ativo' : 'Inativo', chip:'font-size:11.5px;border-radius:999px;padding:2px 8px;' + (f.ativo !== false ? 'background:#dff3e7;color:#1f6b43' : 'background:#eceff3;color:#6b7a8c'), temBtn:true, btn:f.ativo !== false ? 'Desativar' : 'Ativar',
          tog:function(){ self.up(function(n){ var x = n.forns.find(function(q){ return q.id === f.id; }); x.ativo = x.ativo === false; acc(n, (x.ativo ? 'Ativou' : 'Desativou') + ' o fornecedor ' + x.nome + ' (' + t[1] + ')', 'Fornecedores'); }); }, edit:fornAcao(t[0], f.nome, 'fornEdit'), del:fornAcao(t[0], f.nome, 'fornDel')}; });
      return {label:t[1], n:padrao ? (itens.length ? 'lista padrão' : 'nenhum') : cad.filter(function(f){ return f.ativo !== false; }).length + ' ativo(s)', itens:itens, vazio:!itens.length}; });
    // editar / excluir fornecedor
    var feF = (s.modal === 'fornEdit' || s.modal === 'fornDel') && s.fe ? (s.forns || []).find(function(f){ return f.id === s.fe.id; }) : null;
    v.mFornEdit = !!feF && s.modal === 'fornEdit'; v.mFornDel = !!feF && s.modal === 'fornDel'; v.fe = {}; v.feErr = !!s.feErr; v.feErrTxt = s.feErr || '';
    if (feF) { var feT = (FORN_TIPOS.find(function(t){ return t[0] === feF.tipo; }) || ['', ''])[1], feU = fornUso(s, feF.tipo, feF.nome), feOnde = feF.tipo === 'pla' ? 'bateria(s)' : 'traço(s)';
      v.fe = {nome:s.fe.nome, tipo:feT, antigo:feF.nome, uso:feU, temUso:feU > 0, fix:!!s.fe.fix,
        usoTxt:feU ? feF.nome + ' já foi usado em ' + feU + ' ' + feOnde + '.' : feF.nome + ' ainda não foi usado em nenhum lançamento.',
        fixTxt:'Corrigir o nome também nos lançamentos já feitos (' + feU + ' ' + feOnde + '). Use só para erro de digitação; se é outro fornecedor, cadastre um novo.',
        delTxt:feU ? 'Os lançamentos já feitos (' + feU + ' ' + feOnde + ') continuam com o nome ' + feF.nome + ' e os indicadores não mudam. Ele só sai das listas de escolha.' : 'Ele sai das listas de escolha.'};
      v.setFeNome = function(e){ var val = e.target.value; self.up(function(n){ n.fe.nome = val; n.feErr = ''; }); };
      v.setFeFix = function(e){ var val = !!e.target.checked; self.up(function(n){ n.fe.fix = val; }); };
      v.cancelFe = function(){ self.up(function(n){ n.modal = null; n.fe = null; n.feErr = ''; }); };
      v.salvarFe = function(){ var nm = String(s.fe.nome || '').trim().replace(/\s+/g, ' ');
        var err = !nm ? 'Informe o nome.' : ((s.forns || []).some(function(f){ return f.id !== feF.id && !f.excluido && f.tipo === feF.tipo && f.nome.toLowerCase() === nm.toLowerCase(); }) ? 'Já existe ' + nm + ' em ' + feT + '.' : '');
        if (err) { self.up(function(n){ n.feErr = err; }); return; }
        var fix = !!s.fe.fix && nm !== feF.nome, nFix = 0;
        self.up(function(n){ var f = n.forns.find(function(q){ return q.id === feF.id; }), velho = f.nome; f.nome = nm;
          if (fix) { if (f.tipo === 'pla') n.ciclos.forEach(function(c){ if (c.forn === velho) { c.forn = nm; nFix++; } }); else { var k = INS_FORN[f.tipo]; n.tracos.forEach(function(t){ if (t[k] === velho) { t[k] = nm; nFix++; } }); } }
          acc(n, 'Editou o fornecedor ' + velho + (velho !== nm ? ' → ' + nm : '') + ' (' + feT + ')' + (fix ? '; corrigiu ' + nFix + ' lançamento(s)' : ''), 'Fornecedores'); n.modal = null; n.fe = null; }, 'Fornecedor salvo.'); };
      v.excluirFe = function(){ self.up(function(n){ var f = n.forns.find(function(q){ return q.id === feF.id; }); f.excluido = true; f.ativo = false; acc(n, 'Excluiu o fornecedor ' + f.nome + ' (' + feT + ')', 'Fornecedores'); n.modal = null; n.fe = null; }, 'Fornecedor ' + feF.nome + ' excluído das listas.'); };
    }
    // registro
    var RG = [];
    s.ciclos.forEach(function(c){ c.log.forEach(function(g){ RG.push({d:g.d || c.data, h:g.h, u:g.u, onde:'Bateria ' + pad(c.num) + ' (' + c.data.slice(0, 5) + ' T' + c.turno + ')', t:g.t, k:'bat'}); }); });
    s.tracos.forEach(function(t){ RG.push({d:t.data, h:t.hora, u:t.user, onde:tLabel(t) + ' (' + t.data.slice(0, 5) + ')', t:'Traço lançado: ' + t.dens + ' kg/m³, flow ' + t.flow + ' cm', k:'tra'}); });
    s.acc.forEach(function(a){ RG.push({d:a.d, h:a.h, u:a.u, onde:a.onde, t:a.t, k:'acc'}); });
    v.rf = s.rf; var rgD = []; RG.forEach(function(r){ if (rgD.indexOf(r.d) < 0) rgD.push(r.d); }); v.rgDates = rgD.sort(function(a, b){ return dnum(b) - dnum(a); });
    var rgF = RG.filter(function(r){ return (!s.rf.u || r.u === s.rf.u) && (!s.rf.d || r.d === s.rf.d) && (!s.rf.t || r.k === s.rf.t); }).sort(function(a, b){ return (dnum(b.d) * 10000 + Number(b.h.replace(':', ''))) - (dnum(a.d) * 10000 + Number(a.h.replace(':', ''))); });
    var RPER = 12, rgN = Math.max(1, Math.ceil(rgF.length / RPER)), rgp = Math.min(s.rgPage || 0, rgN - 1);
    v.rgRows = rgF.slice(rgp * RPER, rgp * RPER + RPER); v.rgCount = rgF.length + ' registro(s)'; v.rgPg = rgp + 1; v.rgPgN = rgN; v.rgPrevDis = rgp === 0; v.rgNextDis = rgp >= rgN - 1;
    v.rgPrev = function(){ self.up(function(n){ n.rgPage = Math.max(0, rgp - 1); }); }; v.rgNext = function(){ self.up(function(n){ n.rgPage = Math.min(rgN - 1, rgp + 1); }); };
    var setR = function(k){ return function(e){ var val = e.target.value; self.up(function(n){ n.rf[k] = val; n.rgPage = 0; }); }; };
    v.setRfU = setR('u'); v.setRfD = setR('d'); v.setRfT = setR('t');
    if (window.Expedicao) Expedicao.agenda();
    return v;
  }
}
