/* Expedição: monta paletes com painéis concluídos, gera QR code, histórico por dia e ficha para o Faturamento.
   Lê baterias e traços do estado do app (window.__app) e grava na tabela "paletes" do Supabase. */
window.Expedicao = (function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (t) { return String(t === undefined || t === null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var nBr = function (x, k) { return Number(x || 0).toFixed(k === undefined ? 2 : k).replace('.', ','); };
  var nPn = function (n) { return n + (n === 1 ? ' painel' : ' painéis'); };
  var iso = function (br) { return br.split('/').reverse().join('-'); };
  var COR = {'Aprovado':'ok', 'Uso no estado':'az', 'Retrabalho':'am', 'Refugo':'vm'};
  var ST = {fechado:['Aguardando faturamento', 'am'], faturado:['Faturado', 'ok'], desfeito:['Desfeito', '']};
  var MAX = 40, RASC = 'lw-exp-rascunho';
  var app = function () { return window.__app; };
  var S = function () { return app().state; };

  // ---------- dados ----------
  var memo = {c:null, l:[], m:{}};
  function paineis(s) {
    if (memo.c === s.ciclos) return memo.l;
    var l = [];
    s.ciclos.forEach(function (c) {
      if (c.status !== 'Concluída' && c.status !== 'Exportada') return;
      c.pos.forEach(function (x) {
        if (!x.mont || !x.traco) return;
        var k = skuF((c.sku || [])[x.p - 1]), inf = k ? skuInfo(k.id) : null;
        l.push({k:c.id + '|' + x.p + '|' + x.n, cid:c.id, p:x.p, n:x.n, lote:loteB(c, x.p - 1, x.n), sku:k ? k.id : '', desc:k ? k.d : 'SKU não informado', m2:inf ? inf.area : 0,
          modelo:palKind(c, x.p - 1), data:c.injD || c.data, turno:c.injT || c.turno, bat:c.num, res:x.res === 'ok' ? 'Aprovado' : (x.res === 'rep' ? (x.disp || 'Refugo') : 'Pendente')});
      });
    });
    l.sort(function (a, b) { return dnum(a.data) - dnum(b.data) || a.turno - b.turno || a.bat - b.bat || a.p - b.p || a.n - b.n; });
    memo = {c:s.ciclos, l:l, m:{}}; l.forEach(function (x, i) { x.i = i; memo.m[x.k] = x; });
    return l;
  }
  function ondeEsta(s) { var m = {}; s.paletes.forEach(function (p) { if (p.status !== 'desfeito') p.itens.forEach(function (i) { m[i.k] = p; }); }); return m; }
  function livre(x, m) { return !m[x.k] && (x.res === 'Aprovado' || x.res === 'Uso no estado'); }
  function nDisp(s) { var m = ondeEsta(s); return paineis(s).filter(function (x) { return x.res === 'Aprovado' && !m[x.k]; }).length; }
  // a baixa fica na mesma tabela dos paletes, com tipo 'baixa': tira o painel da lista, mas não entra em paletes, m² expedido nem Excel
  function eBaixa(p) { return p.tipo === 'baixa'; }
  function soPaletes(s) { return s.paletes.filter(function (p) { return !eBaixa(p); }); }
  function nPal(s) { return ativos(soPaletes(s)).length; }
  function nBaixa(s) { return ativos(s.paletes.filter(eBaixa)).reduce(function (t, p) { return t + p.itens.length; }, 0); }
  function porSku(itens) { var g = {}, o = []; itens.forEach(function (i) { var k = i.sku || i.desc; if (!g[k]) { g[k] = {sku:i.sku || '—', d:i.desc, q:0, m2:0}; o.push(g[k]); } g[k].q++; g[k].m2 += i.m2 || 0; }); return o.sort(function (a, b) { return a.sku < b.sku ? -1 : 1; }); }
  function area(itens) { return itens.reduce(function (t, i) { return t + (i.m2 || 0); }, 0); }

  // ---------- QR code ----------
  var qrs = {};
  function qr(id) { if (!qrs[id]) { var q = window.qrcode(0, 'M'); q.addData(location.origin + location.pathname.replace(/index\.html$/, '') + '#' + id); q.make(); qrs[id] = {q:q, src:q.createDataURL(6, 24)}; } return qrs[id]; }
  function qrImg(id) { return '<img src="' + qr(id).src + '" alt="QR code do palete ' + esc(id) + '">'; }

  // ---------- avisos ----------
  var tAv; function aviso(t) { var e = $('exp-aviso'); if (!e) { e = document.createElement('div'); e.id = 'exp-aviso'; e.setAttribute('role', 'status'); document.body.appendChild(e); } e.textContent = t; e.hidden = false; clearTimeout(tAv); tAv = setTimeout(function () { e.hidden = true; }, 3800); }

  // ---------- montar palete ----------
  var R = {sel:[], meta:10, pedido:''}, ord = 'data', sen = 1, salvando = false, conf = false, F = {q:'', data:'', bat:'', turno:'', modelo:'', sku:'', sit:''};
  try { var r0 = JSON.parse(localStorage.getItem(RASC) || 'null'); if (r0 && Array.isArray(r0.sel)) R = {sel:r0.sel, meta:r0.meta || 10, pedido:r0.pedido || ''}; } catch (e) {}
  function guarda() { try { localStorage.setItem(RASC, JSON.stringify(R)); } catch (e) {} }
  function selItens() { paineis(S()); return R.sel.map(function (k) { return memo.m[k]; }).filter(Boolean); }
  var COLS = [['lote', 'Lote do painel'], ['data', 'Data'], ['bat', 'Bateria'], ['turno', 'Turno'], ['modelo', 'Modelo']];
  var VAL = {lote:function (x) { return x.lote; }, data:function (x) { return dnum(x.data); }, bat:function (x) { return x.bat; }, turno:function (x) { return x.turno; }, modelo:function (x) { return x.modelo; }};
  function celulas(x, chips) {
    return '<td class="l"><div class="lt">' + esc(x.lote) + '</div><div class="mut sm">' + esc((x.sku ? x.sku + ' · ' : '') + x.desc) + ' ' + (chips || '') + '</div><div class="mut sm cel">' + esc(x.data) + ' · Bateria ' + pad(x.bat) + ' · Turno ' + esc(x.turno) + ' · ' + esc(x.modelo) + '</div></td><td class="x">' + esc(x.data) + '</td><td class="x">' + pad(x.bat) + '</td><td class="x">' + esc(x.turno) + '</td><td class="x">' + esc(x.modelo) + '</td><td><button class="lk" data-f="' + esc(x.k) + '">Ficha</button></td>';
  }
  function opcoes(id, todos, vals, rot, v) { var u = []; vals.forEach(function (x) { if (x !== '' && u.indexOf(x) < 0) u.push(x); }); $(id).innerHTML = '<option value="">' + todos + '</option>' + u.map(function (x) { return '<option value="' + esc(x) + '">' + esc(rot(x)) + '</option>'; }).join(''); $(id).value = v; if ($(id).value !== v) { $(id).value = ''; return ''; } return v; }
  function esqueletoMontar() {
    $('exp').innerHTML = '<div class="duas"><div class="col"><h1>Painéis concluídos</h1><div class="filt">' +
      '<label class="lb">Buscar ou bipar o lote<input class="in" id="x-q" autocomplete="off"></label><label class="lb">Data<select class="in" id="x-data"></select></label><label class="lb">Bateria<select class="in" id="x-bat"></select></label><label class="lb">Turno<select class="in" id="x-turno"></select></label><label class="lb">Modelo<select class="in" id="x-modelo"></select></label><label class="lb">Produto<select class="in" id="x-sku"></select></label>' +
      '<label class="lb">Situação<select class="in" id="x-sit"><option value="">Todos</option><option value="disp">Disponíveis</option><option value="uso">Uso no estado</option><option value="pal">Já em palete</option><option value="baixa">Com baixa</option><option value="bloq">Refugo e retrabalho</option></select></label></div>' +
      '<div class="card rol" id="x-lista" style="flex:1"></div><div class="fx sp" style="flex-wrap:nowrap"><span class="mut sm" id="x-res"></span><button class="btn2" id="x-baixa" style="flex-shrink:0">Dar baixa…</button></div></div>' +
      '<div class="card lado"><div class="fx sp" style="flex-wrap:nowrap"><div><h2>Palete em montagem</h2><div class="cnt" id="x-cnt"></div></div><label class="lb" style="width:96px">Quantidade<input class="in" id="x-meta" type="number" min="1" max="' + MAX + '" inputmode="numeric"></label></div>' +
      '<div><div class="pilha" id="x-pilha"></div><div class="mad"></div></div><div class="sm" id="x-comp"></div><label class="lb">Cliente ou pedido (opcional)<input class="in" id="x-ped" maxlength="60" autocomplete="off"></label>' +
      '<div class="msg" id="x-sem" hidden>A tabela de paletes ainda não foi criada no banco. Dá para selecionar, mas não para fechar o palete.</div><button class="btn" id="x-fechar" style="flex-shrink:0"></button><div class="fx" style="flex-wrap:nowrap"><button class="btn2" id="x-auto" style="flex:1;font-size:13px">Completar com os mais antigos</button><button class="btn2" id="x-limpar" style="font-size:13px">Limpar</button></div></div></div>';
    $('x-q').value = F.q; $('x-sit').value = F.sit; $('x-meta').value = R.meta; $('x-ped').value = R.pedido;
    $('x-q').oninput = function () { F.q = this.value; lista(); };
    $('x-q').onkeydown = function (e) { if (e.key !== 'Enter') return; bipar(this.value); this.value = ''; F.q = ''; lista(); };
    ['data', 'bat', 'turno', 'modelo', 'sku', 'sit'].forEach(function (k) { $('x-' + k).onchange = function () { F[k] = this.value; lista(); }; });
    $('x-meta').oninput = function () { var v = Math.round(Number(this.value)); if (v >= 1 && v <= MAX) { R.meta = v; montar(); } };
    $('x-meta').onblur = function () { this.value = R.meta; };
    $('x-ped').oninput = function () { R.pedido = this.value; guarda(); };
    $('x-limpar').onclick = function () { R.sel = []; montar(); };
    $('x-auto').onclick = completar; $('x-fechar').onclick = fechar; $('x-baixa').onclick = dlgBaixa;
    $('x-pilha').onclick = function (e) { var b = e.target.closest('[data-t]'); if (b) alterna(b.dataset.t); };
    $('x-lista').onclick = function (e) { var f = e.target.closest('[data-f]'), o = e.target.closest('[data-o]'), t = e.target.closest('tr[data-k]:not(.off)');
      if (f) return ficha(f.dataset.f); if (o) { sen = ord === o.dataset.o ? -sen : 1; ord = o.dataset.o; return lista(); } if (t) alterna(t.dataset.k); };
  }
  function filtros() {
    var l = paineis(S()), asc = function (a, b) { return a - b; };
    F.data = opcoes('x-data', 'Todas', l.map(function (x) { return x.data; }), String, F.data);
    F.bat = opcoes('x-bat', 'Todas', l.map(function (x) { return x.bat; }).sort(asc), function (b) { return 'Bateria ' + pad(Number(b)); }, F.bat);
    F.turno = opcoes('x-turno', 'Todos', l.map(function (x) { return x.turno; }).sort(asc), function (t) { return 'Turno ' + t; }, F.turno);
    F.modelo = opcoes('x-modelo', 'Todos', l.map(function (x) { return x.modelo; }).sort(), String, F.modelo);
    F.sku = opcoes('x-sku', 'Todos', l.map(function (x) { return x.sku; }).sort(), function (k) { return k + ' · ' + skuF(k).d; }, F.sku);
  }
  var LIM = 400;
  function filtrados(s, m) {
    var q = F.q.trim().toLowerCase();
    return paineis(s).filter(function (x) {
      return (!q || x.lote.toLowerCase().indexOf(q) >= 0) && (!F.data || x.data === F.data) && (!F.bat || '' + x.bat === F.bat) && (!F.turno || '' + x.turno === F.turno) && (!F.modelo || x.modelo === F.modelo) && (!F.sku || x.sku === F.sku) &&
        (F.sit === '' || (F.sit === 'disp' ? !m[x.k] && x.res === 'Aprovado' : F.sit === 'uso' ? !m[x.k] && x.res === 'Uso no estado' : F.sit === 'pal' ? !!m[x.k] && !eBaixa(m[x.k]) : F.sit === 'baixa' ? !!m[x.k] && eBaixa(m[x.k]) : x.res === 'Refugo' || x.res === 'Retrabalho'));
    });
  }
  function lista() {
    var s = S(), m = ondeEsta(s), f = VAL[ord];
    var xs = filtrados(s, m).sort(function (a, b) { var la = livre(a, m), lb = livre(b, m); if (la !== lb) return la ? -1 : 1; var u = f(a), w = f(b); return u < w ? -sen : u > w ? sen : a.i - b.i; });
    var el = $('x-lista'), top = el.scrollTop;
    el.innerHTML = '<table class="tp"><thead><tr><th></th>' + COLS.map(function (c) { return '<th aria-sort="' + (ord === c[0] ? (sen > 0 ? 'ascending' : 'descending') : 'none') + '"><button data-o="' + c[0] + '">' + c[1] + (ord === c[0] ? (sen > 0 ? ' ▲' : ' ▼') : '') + '</button></th>'; }).join('') + '<th></th></tr></thead><tbody>' +
      xs.slice(0, LIM).map(function (x) { var on = R.sel.indexOf(x.k) >= 0;
        return '<tr data-k="' + esc(x.k) + '" class="' + (on ? 'on' : '') + (livre(x, m) ? '' : ' off') + '"><td><button class="ck" role="checkbox" aria-checked="' + on + '" aria-label="Selecionar ' + esc(x.lote) + '">✓</button></td>' + celulas(x, m[x.k] ? '<span class="chip">' + (eBaixa(m[x.k]) ? 'Baixa · ' + esc(m[x.k].motivo) : esc(m[x.k].id)) + '</span>' : (x.res !== 'Aprovado' ? '<span class="chip ' + (COR[x.res] || '') + '">' + esc(x.res) + '</span>' : '<span class="chip ok">Disponível</span>')) + '</tr>'; }).join('') +
      '</tbody></table>' + (xs.length ? '' : '<p class="mut" style="padding:18px">' + (paineis(s).length ? 'Nenhum painel com esses filtros.' : 'Ainda não há baterias concluídas. Os painéis aparecem aqui depois da Inspeção Final.') + '</p>');
    el.scrollTop = top;
    $('x-res').textContent = nPn(xs.length) + ' na lista' + (xs.length > LIM ? ', mostrando os primeiros ' + LIM + '. Use os filtros para achar os outros.' : '. Toque no título de uma coluna para ordenar.');
  }
  function pilha() {
    var it = selItens(), n = it.length, h = '';
    $('x-cnt').innerHTML = n + ' <small>de ' + R.meta + '</small>';
    for (var i = 0; i < Math.max(R.meta, n); i++) { var x = it[i];
      if (x) h += '<div class="pnl ' + (x.modelo.indexOf('SP') === 0 ? 'SP' : '') + '"><span>' + (i + 1) + '. ' + esc(x.lote) + '</span><button data-t="' + esc(x.k) + '" aria-label="Tirar ' + esc(x.lote) + '">×</button></div>';
      else if (R.meta <= 12 || i === n) h += '<div class="pnl v">' + (i + 1) + '</div>'; }
    $('x-pilha').innerHTML = h;
    var g = porSku(it);
    $('x-comp').innerHTML = (n ? g.map(function (q) { return '<div><b>' + q.q + '</b> × ' + esc(q.d) + '</div>'; }).join('') + '<div class="mut">' + nBr(area(it)) + ' m² no palete</div>' : '<div class="mut">Toque nos painéis da lista ou bipe a etiqueta.</div>') + (g.length > 1 ? '<div class="msg" style="margin-top:6px">Este palete mistura produtos diferentes.</div>' : '');
    var b = $('x-fechar'); $('x-sem').hidden = !CL.semPal;
    b.disabled = !n || n > R.meta || salvando || CL.semPal;
    b.textContent = salvando ? 'Fechando…' : n > R.meta ? 'Tire ' + nPn(n - R.meta) : conf ? 'Confirmar palete com ' + nPn(n) : n && n < R.meta ? 'Fechar incompleto (' + n + ' de ' + R.meta + ')' : 'Fechar palete e gerar QR code';
  }
  function limpaSel() { var m = ondeEsta(S()); paineis(S()); var a = R.sel.length; R.sel = R.sel.filter(function (k) { return memo.m[k] && livre(memo.m[k], m); }); return a - R.sel.length; }
  function montar() { conf = false; lista(); pilha(); guarda(); }
  function alterna(k) {
    if (salvando) return false;
    var i = R.sel.indexOf(k); if (i >= 0) { R.sel.splice(i, 1); montar(); return true; }
    var x = memo.m[k], m = ondeEsta(S());
    if (!livre(x, m)) { aviso(m[k] ? (eBaixa(m[k]) ? 'Este painel já teve baixa: ' : 'Este painel já está no palete ') + m[k].id + '.' : 'Painel em ' + x.res.toLowerCase() + ' não pode ser expedido.'); return false; }
    if (R.sel.length >= R.meta) { aviso('O palete já tem ' + nPn(R.meta) + '. Feche ou aumente a quantidade.'); return false; }
    R.sel.push(k); montar(); return true;
  }
  function bipar(t) {
    t = t.trim().toLowerCase(); if (!t) return;
    var a = paineis(S()).filter(function (x) { return x.lote.toLowerCase() === t; }), m = ondeEsta(S());
    if (!a.length) return aviso('Lote não encontrado entre os painéis concluídos.');
    var x = a.filter(function (y) { return livre(y, m) && R.sel.indexOf(y.k) < 0; })[0] || a[0];
    if (R.sel.indexOf(x.k) >= 0) return aviso('Este painel já está neste palete.');
    if (alterna(x.k)) aviso(x.lote + ' entrou no palete.');
  }
  function completar() {
    var m = ondeEsta(S()), xs = paineis(S()).filter(function (x) { return x.res === 'Aprovado' && !m[x.k] && R.sel.indexOf(x.k) < 0; }), it = selItens();
    var alvo = F.sku || (it[0] ? it[0].sku : (xs[0] || {}).sku);
    xs.forEach(function (x) { if (x.sku === alvo && R.sel.length < R.meta) R.sel.push(x.k); });
    montar(); if (R.sel.length < R.meta) aviso('Não há painéis disponíveis suficientes deste produto.');
  }

  // ---------- gravação ----------
  function espera() { return new Promise(function (ok) { (function v() { if (CL.busy) setTimeout(v, 100); else ok(); })(); }); }
  function atualiza() { return espera().then(pullAll).then(function () { if (!CL.online) throw new Error('Sem conexão. O palete só é gravado com internet, para o mesmo painel não entrar em dois.'); if (CL.semPal) throw new Error('A tabela de paletes ainda não foi criada no banco.'); }); }
  function poe(p) { app().setState(function (s) { var a = s.paletes.filter(function (q) { return q.id !== p.id; }); a.push(p); return {paletes:a}; }); }
  function registra(t) { app().up(function (n) { n.acc.push({d:hoje(), h:hhmm(), u:n.user || '—', onde:'Expedição', t:t}); }); }
  function insere(p, tent) {
    var a = p.data.split('/'), pre = (eBaixa(p) ? 'BX-' : 'EXP-') + a[0] + a[1] + a[2].slice(2) + '-', mx = 0;
    S().paletes.forEach(function (q) { if (q.id.indexOf(pre) === 0) mx = Math.max(mx, Number(q.id.slice(pre.length)) || 0); });
    p.id = pre + pad(mx + 1);
    // insert puro: se outro aparelho já usou o número, o banco recusa (409) e tentamos o próximo
    return api('POST', TB.pal, [{id:p.id, dados:p, deleted:false}], 'return=minimal').catch(function (e) { if (e.status !== 409 || tent <= 0) throw e; return atualiza().then(function () { return insere(p, tent - 1); }); });
  }
  function fechar() {
    if (salvando) return;
    var n = selItens().length;
    if (n < R.meta && !conf) { conf = true; pilha(); return; }
    salvando = true; conf = false; pilha();
    var p;
    atualiza().then(function () {
      var fora = limpaSel(); if (fora) throw new Error(nPn(fora) + ' não está(ão) mais disponível(is) e saiu(íram) do palete. Confira e feche de novo.');
      p = {id:'', data:hoje(), hora:hhmm(), user:S().user, meta:R.meta, pedido:R.pedido.trim(), status:'fechado', nf:'', itens:selItens().map(function (x) { return {k:x.k, cid:x.cid, lote:x.lote, sku:x.sku, desc:x.desc, m2:x.m2, modelo:x.modelo, data:x.data, turno:x.turno, bat:x.bat, res:x.res}; })};
      return insere(p, 5);
    }).then(function () {
      salvando = false; R.sel = []; R.pedido = ''; guarda(); if ($('x-ped')) $('x-ped').value = '';
      poe(p); registra('Palete ' + p.id + ' fechado com ' + nPn(p.itens.length)); aberto = p.id; app().up(function (s) { s.expTab = 'palet'; }); aviso('Palete ' + p.id + ' fechado com ' + nPn(p.itens.length) + '.');
    }).catch(function (e) { salvando = false; aviso(e.message || 'Não consegui gravar o palete.'); if (vis === 'exped') montar(); });
  }
  function mudar(id, dif, ok, reg) {
    if (salvando) return; salvando = true;
    atualiza().then(function () {
      var p = S().paletes.filter(function (q) { return q.id === id; })[0];
      if (!p || p.status !== 'fechado') throw new Error('Este palete já foi alterado em outro aparelho.');
      var novo = Object.assign({}, p, dif);
      return api('POST', TB.pal + '?on_conflict=id', [{id:id, dados:novo, deleted:false}], 'resolution=merge-duplicates,return=minimal').then(function () { poe(novo); });
    }).then(function () { salvando = false; registra(reg); aviso(ok); desenha(true); }).catch(function (e) { salvando = false; aviso(e.message || 'Não consegui gravar.'); desenha(true); });
  }

  // ---------- baixa (painel que saiu da fábrica sem passar pelo palete do app) ----------
  var MOTIVOS = ['Já saiu da fábrica', 'Descarte', 'Uso interno', 'Outro'], LOTE_BX = 2000, bxAberta = {}, bxQ = '';
  function dlgBaixa() {
    if (salvando) return; if (CL.semPal) return aviso('A tabela de paletes ainda não foi criada no banco.');
    var B = {esc:R.sel.length ? 'sel' : 'fil', ate:'', motivo:'', obs:''}, pronto = false, ks = [], d = $('exp-dlg');
    // o que vai sair: os selecionados ou todos os disponíveis da lista com os filtros atuais
    function alvo() { var s = S(), m = ondeEsta(s); return (B.esc === 'sel' ? selItens() : filtrados(s, m)).filter(function (x) { return livre(x, m) && (B.esc === 'sel' || !B.ate || iso(x.data) <= B.ate); }); }
    d.innerHTML = '<div class="cx" role="dialog" aria-label="Dar baixa em painéis"><div class="fx sp"><h2>Dar baixa em painéis</h2><button class="btn2" data-x>Cancelar</button></div><p class="mut" style="margin:8px 0 12px">Os painéis saem da lista e não contam como expedidos. Dá para desfazer em Baixas.</p><div class="bx">' +
      '<label class="rd"><input type="radio" name="bx" value="sel"> <span id="b-sel"></span></label><label class="rd"><input type="radio" name="bx" value="fil"> <span id="b-fil"></span></label>' +
      '<label class="lb" id="b-late">Só os injetados até (opcional)<input class="in" type="date" id="b-ate"></label><label class="lb">Motivo<select class="in" id="b-mot"><option value="">Selecione…</option>' + MOTIVOS.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></label>' +
      '<label class="lb">Observação<input class="in" id="b-obs" maxlength="120" autocomplete="off"></label><div class="sm" id="b-res"></div><button class="btn" id="b-ok"></button></div></div>';
    function pinta() {
      var a = alvo(), e = B.esc; B.esc = 'sel'; var ns = alvo().length; B.esc = 'fil'; var nf = alvo().length; B.esc = e;
      $('b-sel').textContent = 'Os ' + ns + ' selecionados no palete em montagem'; $('b-fil').textContent = 'Todos os ' + nf + ' disponíveis da lista, com os filtros atuais';
      d.querySelectorAll('[name=bx]').forEach(function (r) { r.checked = r.value === B.esc; if (r.value === 'sel') r.disabled = !ns; }); $('b-late').hidden = B.esc === 'sel';
      $('b-res').innerHTML = porSku(a).map(function (g) { return '<div><b>' + g.q + '</b> × ' + esc(g.d) + '</div>'; }).join('') + '<div class="mut">' + nBr(area(a)) + ' m²</div>';
      var falta = !a.length || !B.motivo || (B.motivo === 'Outro' && !B.obs.trim()), b = $('b-ok'); b.disabled = falta || salvando;
      b.textContent = salvando ? 'Gravando…' : !B.motivo ? 'Escolha o motivo' : B.motivo === 'Outro' && !B.obs.trim() ? 'Descreva o motivo na observação' : pronto ? 'Confirmar: dar baixa em ' + nPn(ks.length) : 'Dar baixa em ' + nPn(a.length);
    }
    $('b-ate').onchange = function () { B.ate = this.value; pronto = false; pinta(); }; $('b-mot').onchange = function () { B.motivo = this.value; pronto = false; pinta(); }; $('b-obs').oninput = function () { B.obs = this.value; pronto = false; pinta(); };
    d.querySelectorAll('[name=bx]').forEach(function (r) { r.onchange = function () { B.esc = this.value; pronto = false; pinta(); }; });
    $('b-ok').onclick = function () { if (!pronto) { pinta(); if (this.disabled) return; ks = alvo().map(function (x) { return x.k; }); pronto = true; return pinta(); }
      salvando = true; pinta();
      darBaixa(ks, B).then(function (n) { salvando = false; d.hidden = true; aviso('Baixa registrada: ' + nPn(n) + '.'); desenha(true); }, function (e) { salvando = false; pronto = false; if (!d.hidden && $('b-ok')) pinta(); aviso(e.message || 'Não consegui gravar a baixa.'); desenha(true); }); };
    d.onclick = function (e) { if (!salvando && (e.target === this || e.target.closest('[data-x]'))) this.hidden = true; };
    d.hidden = false; pinta(); d.querySelector('[data-x]').focus();
  }
  function darBaixa(ks, B) {
    return atualiza().then(function () {
      var s = S(), m = ondeEsta(s); paineis(s);
      var it = ks.map(function (k) { return memo.m[k]; }).filter(function (x) { return x && livre(x, m); });
      if (it.length !== ks.length) throw new Error(nPn(ks.length - it.length) + ' já não está(ão) disponível(is). Confira a quantidade e tente de novo.');
      var feitos = 0;
      function parte() { if (feitos >= it.length) return feitos;
        var p = {id:'', tipo:'baixa', data:hoje(), hora:hhmm(), user:S().user, motivo:B.motivo, obs:B.obs.trim(), status:'fechado', nf:'', itens:it.slice(feitos, feitos + LOTE_BX).map(function (x) { return {k:x.k, cid:x.cid, lote:x.lote, sku:x.sku, desc:x.desc, m2:x.m2, modelo:x.modelo, data:x.data, turno:x.turno, bat:x.bat, res:x.res}; })};
        return insere(p, 5).then(function () { poe(p); registra('Baixa ' + p.id + ' em ' + nPn(p.itens.length) + ' (' + p.motivo + (p.obs ? ': ' + p.obs : '') + ')'); feitos += p.itens.length; return parte(); }); }
      return parte();
    });
  }
  function telaBaixas() {
    if (!$('x-bxs')) {
      $('exp').innerHTML = '<div class="col" style="height:100%"><h1>Baixas</h1><div class="fx sp"><span class="mut" id="x-nbx"></span><label class="lb" style="width:320px">Lote do painel<input class="in" id="x-bxq" autocomplete="off"></label></div><div class="rol" id="x-bxs" style="flex:1;margin:0 -8px;padding:0 8px 12px"></div></div>';
      $('x-bxq').value = bxQ; $('x-bxq').oninput = function () { bxQ = this.value; listaBaixas(); };
      $('x-bxs').onclick = function (e) { var v = e.target.closest('[data-v]'), u = e.target.closest('[data-u]'); if (v) { bxAberta[v.dataset.v] = !bxAberta[v.dataset.v]; listaBaixas(); }
        if (u) { if (!u.dataset.c) { u.dataset.c = 1; u.textContent = 'Confirmar: devolver à lista'; return; } mudar(u.dataset.u, {status:'desfeito', desU:S().user, desD:hoje()}, 'Baixa desfeita. Os painéis voltaram para a lista.', 'Baixa ' + u.dataset.u + ' desfeita'); } };
    }
    listaBaixas();
  }
  function listaBaixas() {
    var ts = termos(bxQ), l = S().paletes.filter(function (p) { return eBaixa(p) && (!ts.length || achados(p, ts).length); }).sort(function (a, b) { var x = iso(a.data) + a.hora + a.id, y = iso(b.data) + b.hora + b.id; return x < y ? 1 : -1; }), v = [].concat.apply([], ativos(l).map(function (p) { return p.itens; }));
    $('x-nbx').textContent = ativos(l).length + ' baixa(s), ' + nPn(v.length) + ', ' + nBr(area(v)) + ' m²';
    $('x-bxs').innerHTML = l.length ? '<div class="card">' + l.map(function (p) { var des = p.status === 'desfeito', ab = bxAberta[p.id], it = ts.length ? achados(p, ts) : p.itens;
      return '<div class="pal bxl"><div><div class="lt">' + esc(p.id) + ' <span class="chip ' + (des ? '' : 'am') + '">' + (des ? 'Desfeita' : esc(p.motivo)) + '</span></div><div class="mut sm">' + esc(p.data) + ' às ' + esc(p.hora) + ' · ' + esc(p.user) + ' · ' + nPn(p.itens.length) + ' · ' + nBr(area(p.itens)) + ' m²' + (p.obs ? ' · ' + esc(p.obs) : '') + (des && p.desU ? ' · desfeita por ' + esc(p.desU) + ' em ' + esc(p.desD) : '') + '</div><div class="sm">' + porSku(p.itens).map(function (g) { return g.q + ' × ' + esc(g.d); }).join('<br>') + '</div>' +
        (ab || ts.length ? '<div class="ach">' + it.slice(0, LIM).map(function (x) { return esc(x.lote); }).join('<br>') + (it.length > LIM ? '<br>e mais ' + (it.length - LIM) + '. Busque pelo lote.' : '') + '</div>' : '') + '</div><div class="fx"><button class="btn2" data-v="' + esc(p.id) + '">' + (ab ? 'Esconder lotes' : 'Ver lotes') + '</button>' + (des ? '' : '<button class="btn2 del" data-u="' + esc(p.id) + '">Desfazer</button>') + '</div></div>'; }).join('') + '</div>' : '<p class="mut">' + (ts.length ? 'Nenhuma baixa com esse lote.' : 'Nenhuma baixa registrada. Em Montar palete, use o botão “Dar baixa”.') + '</p>';
  }

  // ---------- paletes ----------
  var aberto = null, P = {de:'', ate:'', cod:'', lote:''}, nfTxt = '';
  function ativos(l) { return l.filter(function (p) { return p.status !== 'desfeito'; }); }
  function chipSt(p) { return '<span class="chip ' + ST[p.status][1] + '">' + ST[p.status][0] + (p.nf ? ' · NF ' + esc(p.nf) : '') + '</span>'; }
  // busca: período, código de expedição e lote (parte do lote serve; vários separados por ; ou ,)
  var LIMP = 60;
  function termos(t) { return t.toLowerCase().split(/[;,\n]/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function achados(p, ts) { return p.itens.filter(function (i) { var l = i.lote.toLowerCase(); return ts.some(function (t) { return l.indexOf(t) >= 0; }); }); }
  function busca() {
    var cod = P.cod.trim().toUpperCase().replace(/^.*#/, ''), ts = termos(P.lote);
    return soPaletes(S()).filter(function (p) { var d = iso(p.data); return (!P.de || d >= P.de) && (!P.ate || d <= P.ate) && (!cod || p.id.indexOf(cod) >= 0) && (!ts.length || achados(p, ts).length > 0); })
      .sort(function (a, b) { var x = iso(a.data) + a.hora + a.id, y = iso(b.data) + b.hora + b.id; return x < y ? 1 : -1; });
  }
  function telaPaletes() {
    if (!$('x-pals')) {
      $('exp').innerHTML = '<div class="col" style="height:100%"><h1>Paletes</h1><div class="fbus"><label class="lb">Data inicial<input class="in" type="date" id="x-de"></label><label class="lb">Data final<input class="in" type="date" id="x-ate"></label><label class="lb">Código de expedição<input class="in" id="x-cod" autocomplete="off" placeholder="EXP-221226-01"></label><label class="lb">Lote do painel<input class="in" id="x-lote" autocomplete="off" placeholder="3-B05-21.12.26-T2 P2.10 - 2P"></label><button class="btn2" id="x-lp">Limpar</button></div>' +
        '<div class="fx sp"><span class="mut" id="x-nres"></span><button class="btn2" id="x-pdfs">Fichas em PDF</button></div><div class="rol" id="x-pals" style="flex:1;margin:0 -8px;padding:0 8px 12px"></div></div>';
      [['de', 'x-de'], ['ate', 'x-ate'], ['cod', 'x-cod'], ['lote', 'x-lote']].forEach(function (c) { $(c[1]).value = P[c[0]]; $(c[1]).oninput = function () { P[c[0]] = this.value; listaPaletes(); }; });
      $('x-lp').onclick = function () { P = {de:'', ate:'', cod:'', lote:''}; ['x-de', 'x-ate', 'x-cod', 'x-lote'].forEach(function (i) { $(i).value = ''; }); listaPaletes(); };
      $('x-pdfs').onclick = function () { pdf(function () { return fichas(ativos(busca())); }, 'Fichas_expedicao.pdf'); };
      $('exp').onclick = function (e) { var a = e.target.closest('[data-p]'), d = e.target.closest('[data-dia]'); if (a) { aberto = a.dataset.p; nfTxt = ''; desenha(true); } if (d) pdf(function () { return fichas(ativos(busca()).filter(function (p) { return iso(p.data) === d.dataset.dia; })); }, 'Fichas_expedicao_' + d.dataset.dia + '.pdf'); };
    }
    listaPaletes();
  }
  function listaPaletes() {
    var g = {}, l = busca(), v = ativos(l), ts = termos(P.lote), it = [].concat.apply([], v.map(function (p) { return p.itens; })), filtro = !!(P.de || P.ate || P.cod.trim() || ts.length);
    l.slice(0, LIMP).forEach(function (p) { var d = iso(p.data); (g[d] = g[d] || []).push(p); });
    $('x-nres').textContent = v.length + (v.length === 1 ? ' palete' : ' paletes') + (filtro ? (v.length === 1 ? ' encontrado' : ' encontrados') : '') + ', ' + nPn(it.length) + ', ' + nBr(area(it)) + ' m²' + (l.length > v.length ? ', mais ' + (l.length - v.length) + ' desfeito(s)' : '') + (l.length > LIMP ? '. Mostrando os ' + LIMP + ' mais novos.' : '');
    $('x-pdfs').hidden = !filtro || !v.length;
    $('x-pals').innerHTML = Object.keys(g).map(function (d) { var va = ativos(g[d]), i2 = [].concat.apply([], va.map(function (p) { return p.itens; }));
      return '<div class="fx sp dia"><h2>' + esc(g[d][0].data) + ' <span class="mut sm">' + va.length + ' palete(s), ' + nPn(i2.length) + '</span></h2>' + (va.length && !filtro ? '<button class="btn2" data-dia="' + d + '">Fichas do dia em PDF</button>' : '') + '</div><div class="card">' +
        g[d].map(function (p) { var ac = ts.length ? achados(p, ts) : [];
          return '<div class="pal">' + qrImg(p.id) + '<div><div class="lt">' + esc(p.id) + ' ' + chipSt(p) + '</div><div class="mut sm">' + esc(p.hora) + ' · ' + nPn(p.itens.length) + (p.pedido ? ' · ' + esc(p.pedido) : '') + ' · ' + esc(p.user) + '</div><div class="sm">' + porSku(p.itens).map(function (q) { return q.q + ' × ' + esc(q.d); }).join('<br>') + '</div>' +
            (ac.length ? '<div class="ach"><b>' + (ac.length === 1 ? '1 painel' : ac.length + ' painéis') + ' da busca:</b> ' + ac.map(function (x) { return '<button class="lkm" data-f="' + esc(x.k) + '" data-pf="' + esc(p.id) + '">' + esc(x.lote) + '</button>'; }).join(' ') + '</div>' : '') + '</div><button class="btn2" data-p="' + esc(p.id) + '">Abrir palete</button></div>'; }).join('') + '</div>'; }).join('') || '<p class="mut">' + (filtro ? 'Nenhum palete encontrado com essa busca.' : 'Nenhum palete criado ainda.') + '</p>';
    $('x-pals').onclick = function (e) { var f = e.target.closest('[data-f]'); if (f) ficha(f.dataset.f, S().paletes.filter(function (p) { return p.id === f.dataset.pf; })[0]); };
  }
  function telaPalete(el, id, leitura, voltar) {
    var p = S().paletes.filter(function (q) { return q.id === id; })[0], volta = '<button class="btn2" data-a="volta">' + (leitura ? 'Fechar' : '← Voltar') + '</button>', corpo;
    if (!p) corpo = volta + '<h1 style="margin-top:12px">Palete ' + esc(id) + ' não encontrado</h1><p class="mut">Confira o QR code ou procure em Paletes.</p>';
    else corpo = '<div class="fx">' + volta + '<h1>' + esc(p.id) + '</h1>' + chipSt(p) + '</div><div class="mut" style="margin-top:6px">Fechado em ' + esc(p.data) + ' às ' + esc(p.hora) + ' por ' + esc(p.user) + ' · ' + nPn(p.itens.length) + ' · ' + nBr(area(p.itens)) + ' m²' + (p.pedido ? ' · ' + esc(p.pedido) : '') + '</div>' +
      '<div class="det"><div><div class="card qr">' + qrImg(p.id) + '<div class="mut sm">Leia com a câmera para abrir esta lista</div></div><div class="acoes"><button class="btn" data-a="ficha">Ficha para o Faturamento (PDF)</button><button class="btn2" data-a="etq">Etiqueta do palete (PDF)</button><button class="btn2" data-a="copiar">Copiar números dos lotes</button>' +
      (p.status === 'fechado' && !leitura ? '<label class="lb">Número da NF<input class="in" id="x-nf" inputmode="numeric" maxlength="20" autocomplete="off"></label><button class="btn2" data-a="nf">Marcar como faturado</button><button class="btn2 del" data-a="desf">Desfazer palete</button>' : '') + '</div></div>' +
      '<div class="col" style="gap:14px"><div class="card"><table><thead><tr><th>Produto</th><th>Descrição</th><th class="n">Qtd.</th><th class="n">m²</th></tr></thead><tbody>' + porSku(p.itens).map(function (g) { return '<tr><td>' + esc(g.sku) + '</td><td class="l">' + esc(g.d) + '</td><td class="n">' + g.q + '</td><td class="n">' + nBr(g.m2) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="card"><div class="cab">Painéis dentro do palete</div><table class="tp"><thead><tr><th>Nº</th>' + COLS.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' + p.itens.map(function (x, i) { return '<tr><td class="mut">' + (i + 1) + '</td>' + celulas(x) + '</tr>'; }).join('') + '</tbody></table></div></div></div>';
    el.innerHTML = leitura ? '<div class="topo"><img src="logo.png" alt="Lightwall"></div><div class="pg">' + corpo + '</div>' : '<div class="rol" style="height:100%;margin:0 -8px;padding:0 8px 12px">' + corpo + '</div>';
    if ($('x-nf') && !leitura) { $('x-nf').value = nfTxt; $('x-nf').oninput = function () { nfTxt = this.value; }; }
    el.onclick = function (e) {
      var f = e.target.closest('[data-f]'), b = e.target.closest('[data-a]'); if (f) return ficha(f.dataset.f, p); if (!b) return; var a = b.dataset.a;
      if (a === 'volta') voltar();
      if (a === 'ficha') pdf(function () { return fichas([p]); }, 'Ficha_' + p.id + '.pdf');
      if (a === 'etq') pdf(function () { return etiqueta(p); }, 'Etiqueta_' + p.id + '.pdf');
      if (a === 'copiar') navigator.clipboard.writeText(p.itens.map(function (x) { return x.lote; }).join('\n')).then(function () { aviso('Lotes copiados.'); }, function () { aviso('O navegador não deixou copiar.'); });
      if (a === 'nf') { var v = nfTxt.trim(); if (!v) return aviso('Digite o número da NF.'); mudar(p.id, {status:'faturado', nf:v, fatD:hoje(), fatU:S().user}, 'Palete marcado como faturado.', 'Palete ' + p.id + ' faturado na NF ' + v); }
      if (a === 'desf') { if (!b.dataset.c) { b.dataset.c = 1; b.textContent = 'Confirmar: devolver painéis à lista'; return; } mudar(p.id, {status:'desfeito'}, 'Palete desfeito. Os painéis voltaram para a lista.', 'Palete ' + p.id + ' desfeito'); }
    };
  }

  // ---------- ficha do painel ----------
  function ficha(k, pal) {
    var s = S(); paineis(s);
    var x = memo.m[k] || (pal && pal.itens.filter(function (i) { return i.k === k; })[0]); if (!x) return;
    var a = k.split('|'), c = s.ciclos.filter(function (q) { return q.id === a[0]; })[0], po = c && c.pos.filter(function (q) { return q.p === +a[1] && q.n === +a[2]; })[0], t = po && s.tracos.filter(function (q) { return q.id === po.traco; })[0], onde = ondeEsta(s)[k];
    var I = function (r, v) { return '<div><dt>' + r + '</dt><dd>' + esc(v === '' || v === undefined || v === null ? '—' : v) + '</dd></div>'; };
    $('exp-dlg').innerHTML = '<div class="cx" role="dialog" aria-label="Ficha do painel"><div class="fx sp"><h2>' + esc(x.lote) + '</h2><button class="btn2" data-x>Fechar</button></div><div style="margin-top:6px"><span class="chip ' + (COR[x.res] || '') + '">' + esc(x.res) + '</span> ' + (onde ? '<span class="chip az">' + (eBaixa(onde) ? 'Baixa · ' + esc(onde.motivo) : 'Palete ' + esc(onde.id)) + '</span>' : '') + '</div><dl>' +
      I('Produto', x.sku) + I('Descrição', x.desc) + I('Área', nBr(x.m2, 3) + ' m²') + I('Injeção', x.data + ', turno ' + x.turno) + I('Bateria', pad(x.bat) + (c ? ', conjunto ' + c.conj : '')) + I('Posição na bateria', 'Palete ' + a[1] + ', painel ' + a[2]) +
      (t ? I('Traço', t.n + ' de ' + t.data) + I('Densidade', t.dens + ' kg/m³') + I('Flow', dec(t.flow) + ' cm') : '') + (c ? I('Desmolde', (c.desmH || '—') + (c.temp ? ' · ' + c.temp + ' °C' : '')) + I('Tempo de cura', curaTxt(c)) : '') + (po && po.def ? I('Defeito', po.def) : '') + '</dl>' +
      (c && c.dims && c.dims[+a[1] - 1] ? '<h2>Dimensional do palete da bateria</h2><dl>' + dimsFor(c.esp).map(function (d) { var v = c.dims[+a[1] - 1][d.k]; return I(d.l, v ? v + ' mm' : ''); }).join('') + '</dl>' : '') + '</div>';
    $('exp-dlg').hidden = false;
    $('exp-dlg').onclick = function (e) { if (e.target === this || e.target.closest('[data-x]')) this.hidden = true; };
    $('exp-dlg').querySelector('[data-x]').focus();
  }

  // ---------- PDF ----------
  var carregando = null, logo = new Image(); logo.src = 'logo.png';
  function lib() { if (window.jspdf) return Promise.resolve(); if (!carregando) carregando = new Promise(function (ok, erro) { var e = document.createElement('script'); e.src = 'js/jspdf.umd.min.js'; e.onload = ok; e.onerror = function () { carregando = null; erro(); }; document.head.appendChild(e); }); return carregando; }
  function pdf(faz, nome) { lib().then(function () { download(nome, faz().output('blob')); aviso('PDF gerado: ' + nome); }).catch(function () { aviso('Não consegui gerar o PDF. Confira a conexão e tente de novo.'); }); }
  function escreve(d) { return function (t, x, y, k, b, o) { d.setFont('helvetica', b ? 'bold' : 'normal'); d.setFontSize(k || 10); d.text(String(t), x, y, o || {}); }; }
  function desQr(d, id, x, y, tam) { var q = qr(id).q, n = q.getModuleCount(), u = tam / n; d.setFillColor(0); for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) { var w = 1; while (c + w < n && q.isDark(r, c + w)) w++; d.rect(x + c * u, y + r * u, w * u + .02, u + .02, 'F'); c += w - 1; } }
  var DIR = {align:'right'}, MEIO = {align:'center'};
  function fichas(ps) {
    var d = new window.jspdf.jsPDF({unit:'mm', format:'a4'}), T = escreve(d), y;
    var cab = function (cs) { d.setFillColor(230, 237, 245); d.rect(14, y - 4.6, 182, 6.6, 'F'); cs.forEach(function (c) { T(c[0], c[1], y, 9, 1, c[2]); }); y += 6.6; };
    var lin = function () { d.setDrawColor(215); d.line(14, y - 4.4, 196, y - 4.4); };
    ps.forEach(function (p, i) {
      if (i) d.addPage();
      d.setFillColor(14, 42, 76); d.rect(0, 0, 210, 20, 'F'); if (logo.naturalWidth) d.addImage(logo, 'PNG', 14, 4, 12 * logo.naturalWidth / logo.naturalHeight, 12);
      d.setTextColor(255); T('Ficha de expedição para faturamento', 196, 12.5, 12, 1, DIR); d.setTextColor(0);
      T(p.id, 14, 34, 22, 1); T('Fechado em ' + p.data + ' às ' + p.hora + ' por ' + p.user, 14, 41); T(nPn(p.itens.length) + ', ' + nBr(area(p.itens)) + ' m²', 14, 47);
      T('Cliente ou pedido: ' + (p.pedido || '________________________________'), 14, 53); T('NF: ' + (p.nf || '____________________'), 14, 59); desQr(d, p.id, 164, 25, 32);
      y = 70; cab([['Produto (SAP)', 16], ['Descrição', 48], ['Qtd.', 160, DIR], ['m²', 194, DIR]]);
      porSku(p.itens).forEach(function (g) { T(g.sku, 16, y); T(g.d, 48, y); T(g.q, 160, y, 10, 1, DIR); T(nBr(g.m2), 194, y, 10, 0, DIR); y += 6; lin(); });
      y += 5; var cl = [['Nº', 16], ['Número do lote', 26], ['Produto', 92], ['Injeção', 124], ['Baixa', 194, DIR]]; cab(cl);
      p.itens.forEach(function (x, j) { if (y > 268) { d.addPage(); y = 20; cab(cl); } T(j + 1, 16, y); T(x.lote, 26, y, 10, 1); T(x.sku || '—', 92, y); T(x.data, 124, y); d.setDrawColor(90); d.rect(189, y - 3.6, 4.4, 4.4); y += 6; lin(); });
      y += 12; if (y > 278) { d.addPage(); y = 30; } d.setDrawColor(90); d.line(14, y, 95, y); d.line(115, y, 196, y); T('Expedição (nome e data)', 14, y + 5, 9); T('Faturamento (nome e data)', 115, y + 5, 9);
    });
    return d;
  }
  function etiqueta(p) {
    var d = new window.jspdf.jsPDF({unit:'mm', format:[100, 150]}), T = escreve(d);
    T(p.id, 50, 12, 20, 1, MEIO); desQr(d, p.id, 22, 17, 56); T(nPn(p.itens.length) + ' · ' + nBr(area(p.itens)) + ' m² · ' + p.data, 50, 80, 10, 1, MEIO);
    var y = 86; porSku(p.itens).slice(0, 5).forEach(function (g) { T(g.q + ' x ' + g.sku + ' ' + g.d, 50, y, 8, 0, MEIO); y += 4; });
    y += 3; var m = Math.ceil(p.itens.length / 2), h = Math.min(4.6, (145 - y) / m); p.itens.forEach(function (x, i) { T(x.lote, i < m ? 6 : 52, y + (i % m) * h, m > 14 ? 6.5 : 7.5); });
    return d;
  }

  // ---------- exportação (Excel próprio da Expedição) ----------
  var SITX = {fechado:'Aguardando faturamento', faturado:'Faturado', desfeito:'Desfeito'};
  var H_PAL = ['CÓDIGO EXPEDIÇÃO', 'DATA EXPEDIÇÃO', 'HORA', 'FÁBRICA', 'CLIENTE / PEDIDO', 'QTD PAINÉIS', 'CAPACIDADE DO PALETE', 'M²', 'MODELO', 'PRODUTOS', 'SITUAÇÃO', 'NF', 'DATA FATURAMENTO', 'MONTADO POR', 'FATURADO POR'];
  var H_PNL = ['CÓDIGO EXPEDIÇÃO', 'DATA EXPEDIÇÃO', 'POSIÇÃO NO PALETE', 'LOTE DO PAINEL', 'SKU', 'PRODUTO', 'MODELO', 'M²', 'DATA INJEÇÃO', 'TURNO INJEÇÃO', 'BATERIA', 'RESULTADO INSPEÇÃO', 'FÁBRICA', 'CLIENTE / PEDIDO', 'SITUAÇÃO', 'NF', 'DATA FATURAMENTO'];
  function marca(p) { return p.status + '|' + (p.nf || ''); } // o que já saiu no Excel; se o palete muda, volta a ficar pendente
  function pendente(p) { return p.ex !== marca(p) && !(p.status === 'desfeito' && !p.ex); }
  function exportaveis(s) { var l = soPaletes(s); return {pend:l.filter(pendente).length, tot:l.length}; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function linhasExp(l) {
    var A = [], B = [];
    l.slice().sort(function (a, b) { return a.id.slice(8, 10) + a.id.slice(6, 8) + a.id.slice(4, 6) + a.id < b.id.slice(8, 10) + b.id.slice(6, 8) + b.id.slice(4, 6) + b.id ? -1 : 1; }).forEach(function (p) {
      var mods = []; p.itens.forEach(function (i) { if (mods.indexOf(i.modelo) < 0) mods.push(i.modelo); });
      A.push([p.id, dObj(p.data), hObj(p.hora), FAB, p.pedido || null, p.itens.length, p.meta || null, r2(area(p.itens)), mods.join(' + '), porSku(p.itens).map(function (g) { return g.q + ' x ' + g.d; }).join('; '), SITX[p.status], p.nf || null, dObj(p.fatD), p.user || null, p.fatU || null]);
      p.itens.forEach(function (i, j) { B.push([p.id, dObj(p.data), j + 1, i.lote, i.sku || null, i.desc, i.modelo, i.m2, dObj(i.data), Number(i.turno) || null, i.bat, i.res, FAB, p.pedido || null, SITX[p.status], p.nf || null, dObj(p.fatD)]); });
    });
    return {A:A, B:B};
  }
  // grava a marca só se o palete continua como saiu no arquivo; assim não apaga um faturamento feito ao mesmo tempo em outro aparelho
  function marcaExportados(l) {
    var fila = l.slice(), falha = 0;
    function um() { var p = fila.shift(); if (!p) return Promise.resolve();
      var novo = Object.assign({}, p, {ex:marca(p)});
      return api('PATCH', TB.pal + '?id=eq.' + encodeURIComponent(p.id) + '&' + encodeURIComponent('dados->>status') + '=eq.' + p.status + '&' + encodeURIComponent('dados->>nf') + '=eq.' + encodeURIComponent(p.nf || ''), {dados:novo}, 'return=representation')
        .then(function (r) { if (r && r.length) poe(novo); else falha++; }, function () { falha++; }).then(um); }
    return Promise.all([um(), um(), um(), um()]).then(function () { return falha; });
  }
  function exportar(todos) {
    if (salvando) return; if (!window.XLSX) return aviso('A biblioteca de Excel não carregou.');
    salvando = true; aviso('Gerando o Excel da expedição…');
    atualiza().then(function () {
      var l = soPaletes(S()).filter(function (p) { return todos || pendente(p); }); if (!l.length) throw new Error('Nenhum palete novo para exportar.');
      var X = window.XLSX, wb = X.utils.book_new(), r = linhasExp(l), d = new Date();
      X.utils.book_append_sheet(wb, sheetOf(H_PAL, r.A), 'PALETES'); X.utils.book_append_sheet(wb, sheetOf(H_PNL, r.B), 'PAINEIS');
      download('BD_expedicao_' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '_' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + (todos ? '_completo' : '') + '.xlsx', X.write(wb, {bookType:'xlsx', type:'array'}), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      registra('Exportou o Excel ' + (todos ? 'completo ' : '') + 'da expedição: ' + r.A.length + ' palete(s) e ' + nPn(r.B.length));
      return marcaExportados(l.filter(pendente)).then(function (f) { aviso('Excel gerado: ' + r.A.length + ' palete(s) e ' + nPn(r.B.length) + '.' + (f ? ' ' + f + ' palete(s) continua(m) pendente(s) e sai(em) de novo na próxima.' : '')); });
    }).then(function () { salvando = false; }, function (e) { salvando = false; aviso(e.message || 'Não consegui exportar.'); });
  }

  // ---------- indicadores no Admin (usa os gráficos do painel administrativo) ----------
  var META_M2 = 25000; // meta mensal do quadro "Expedição acumulada (m²)" da Logística, nov/2026
  function isoHoje(n) { var d = new Date(); d.setDate(d.getDate() - (n || 0)); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dias(a, b) { return Math.round((Date.parse(iso(b)) - Date.parse(iso(a))) / 864e5); }
  function mil(x) { return milhar(nBr(x, 0)); }
  function painel(v, G) {
    var s = S(), D = s.dfE, XF = G.XF, hj = isoHoje(), am = hj.slice(0, 7);
    // dia de referência: a data da NF para o que foi expedido; a do fechamento do palete para o que ainda espera a NF
    var L = []; ativos(soPaletes(s)).forEach(function (p) { p.itens.forEach(function (i) { L.push({pal:p.id, p:p, day:p.status === 'faturado' && p.fatD ? p.fatD : p.data, sit:p.status === 'faturado' ? 'Faturado' : 'Aguardando faturamento', cli:p.pedido || 'Não informado', sku:i.sku || '', desc:i.desc, mod:i.modelo, m2:i.m2 || 0, inj:i.data}); }); });
    var DIM = ['mod', 'sku', 'cli', 'sit'], todosD = G.uniq(L.map(function (r) { return r.day; })).sort(function (a, b) { return dnum(a) - dnum(b); });
    var noPer = function (br) { var d = iso(br); return D.per === 'hoje' ? d === hj : D.per === 'ontem' ? d === isoHoje(1) : D.per === '7' ? d > isoHoje(7) && d <= hj : D.per === 'mes' ? d.slice(0, 7) === am : D.per === 'pers' ? (!D.ini || d >= iso(D.ini)) && (!D.fim || d <= iso(D.fim)) : true; };
    var fil = function (r) { return DIM.every(function (k) { return !D[k] || r[k] === D[k]; }); };
    var B = L.filter(function (r) { return noPer(r.day) && fil(r); });
    var F = function (ex) { return B.filter(function (r) { return !XF || XF.k === ex || r[XF.k] === XF.v; }); };
    var pals = function (a) { return G.uniq(a.map(function (r) { return r.pal; })); }, m2 = function (a) { return a.reduce(function (t, r) { return t + r.m2; }, 0); }, qual = function (k, x) { return function (r) { return r[k] === x; }; };
    var soma = function (a, k) { var o = {}; a.forEach(function (r) { o[r[k]] = (o[r[k]] || 0) + r.m2; }); return Object.keys(o).map(function (x) { return [x, o[x]]; }).sort(function (x, y) { return y[1] - x[1]; }); };
    // filtros
    var set = function (k) { return function (e) { var val = e.target.value; app().up(function (n) { n.dfE[k] = val; n.tPage = 0; if (k === 'per' && val !== 'pers') { n.dfE.ini = ''; n.dfE.fim = ''; } }); }; };
    var sl = function (k, label, opts, dis) { return {label:label, val:D[k] || '', opts:opts, dis:!!dis, st:D[k] && k !== 'per' ? 'border-color:#1d5fa0;background:#eef5fd;font-weight:600' : '', set:set(k)}; };
    var dO = todosD.map(function (d) { return {v:d, l:d}; }), skuL = {}; L.forEach(function (r) { skuL[r.sku] = r.desc; });
    v.slicers = [sl('per', 'Período', [{v:'hoje', l:'Hoje'}, {v:'ontem', l:'Ontem'}, {v:'7', l:'Últimos 7 dias'}, {v:'mes', l:'Este mês'}, {v:'tudo', l:'Tudo'}, {v:'pers', l:'Personalizado'}]),
      sl('ini', 'De', G.O(dO, 'Início'), D.per !== 'pers'), sl('fim', 'Até', G.O(dO.slice().reverse(), 'Fim'), D.per !== 'pers'), sl('mod', 'Tipo de painel', G.O(G.uniq(L.map(function (r) { return r.mod; })).sort())),
      sl('sku', 'Produto', G.O(Object.keys(skuL).filter(Boolean).sort().map(function (k) { return {v:k, l:k + ' · ' + skuL[k]}; }))), sl('cli', 'Cliente ou pedido', G.O(G.uniq(L.map(function (r) { return r.cli; })).sort())), sl('sit', 'Situação', G.O(['Aguardando faturamento', 'Faturado'], 'Todas'))];
    v.nFiltros = DIM.filter(function (k) { return D[k]; }).length + (D.per !== 'mes' ? 1 : 0) + (XF ? 1 : 0); v.semFiltro = !v.nFiltros;
    v.limparF = function () { app().up(function (n) { n.dfE = {per:'mes', ini:'', fim:'', mod:'', sku:'', cli:'', sit:''}; n.xf = null; n.tPage = 0; }); };
    var dP = G.uniq(B.map(function (r) { return r.day; })).sort(function (a, b) { return dnum(a) - dnum(b); });
    v.pgScope = dP.length ? 'Período: ' + dP[0].slice(0, 5) + (dP.length > 1 ? ' a ' + dP[dP.length - 1].slice(0, 5) : '') + ' · ' + dP.length + ' dia(s) com palete' : 'Nenhum palete no período';
    // indicadores
    var A = F(null), fat = A.filter(qual('sit', 'Faturado')), pf = pals(fat), nfs = G.uniq(fat.map(function (r) { return String(r.p.nf || '').trim(); })), dE = G.uniq(fat.map(function (r) { return r.day; })).length;
    var agu = L.filter(function (r) { return r.sit !== 'Faturado' && fil(r) && (!XF || XF.k === 'day' || r[XF.k] === XF.v); }), tc = fat.reduce(function (t, r) { return t + dias(r.inj, r.day); }, 0);
    var inc = pf.filter(function (i) { var p = fat.filter(qual('pal', i))[0].p; return p.itens.length < p.meta; }).length;
    var onde = ondeEsta(s), est = paineis(s).filter(function (x) { return x.res === 'Aprovado' && !onde[x.k] && (!D.mod || x.modelo === D.mod) && (!D.sku || x.sku === D.sku); });
    var VERDE = '#3d9a68', AMAR = '#d9a400', AZUL = '#2370cd';
    // acumulado do mês: conta o que tem NF, na data do faturamento, como no quadro da Logística
    var mes = D.per === 'pers' && (D.fim || D.ini) ? iso(D.fim || D.ini).slice(0, 7) : D.per === 'ontem' ? isoHoje(1).slice(0, 7) : am, mt = mes.split('-'), ult = new Date(+mt[0], +mt[1], 0).getDate(), ate = mes === am ? Number(hj.slice(8)) : ult, porD = {}, ac = 0;
    L.filter(fil).forEach(function (r) { if (r.sit !== 'Faturado' || !r.p.fatD || iso(r.p.fatD).slice(0, 7) !== mes) return; var d = Number(r.p.fatD.slice(0, 2)); porD[d] = (porD[d] || 0) + r.m2; });
    var pts = []; for (var i = 1; i <= ate; i++) { ac += porD[i] || 0; pts.push({d:i, dia:porD[i] || 0, ac:ac}); }
    v.kpis = [G.kpi('M² expedido/faturado', mil(m2(fat)), dE ? 'm² com NF · ' + mil(m2(fat) / dE) + ' m² por dia, em ' + dE + ' dia(s)' : 'm² com NF no período', VERDE), G.kpi('NFs faturadas', '' + nfs.length, 'notas diferentes no período', VERDE),
      G.kpi('Painéis expedidos', '' + fat.length, 'painéis com NF no período', VERDE), G.kpi('Média de painéis por palete', pf.length ? nBr(fat.length / pf.length, 1) : '—', 'nos paletes expedidos · ' + inc + ' incompleto(s)'),
      G.kpi('Tempo médio em estoque', fat.length ? nBr(tc / fat.length, 1) + ' dia(s)' : '—', 'por painel, da injeção até a NF'), G.kpi('Paletes expedidos', '' + pf.length, 'paletes com NF no período'),
      G.kpi('Aguardando faturamento', '' + pals(agu).length, 'palete(s) sem NF, agora · ' + mil(m2(agu)) + ' m²', AMAR), G.kpi('Pronto para expedir', '' + est.length, 'painéis aprovados fora de palete, agora · ' + mil(est.reduce(function (t, x) { return t + x.m2; }, 0)) + ' m²', VERDE)];
    // gráficos
    var mx = Math.max(META_M2, ac) * 1.12, X = function (d) { return ult > 1 ? 3 + (d - 1) * 94 / (ult - 1) : 50; }, Y = function (y) { return 100 - y / mx * 100; };
    var acum = G.base({title:'Expedição acumulada no mês (m²)', sub:mt[1] + '/' + mt[0] + ' · paletes com NF, pela data do faturamento · ' + mil(ac) + ' m² de ' + mil(META_M2) + ' m² (' + pct(ac, META_M2) + ' da meta)', box:G.BOX(12, 340), isLine:true, color:AZUL,
      legend:[{label:'Acumulado', dot:'width:14px;height:3px;border-radius:2px;background:' + AZUL}, {label:'Meta do mês', dot:'width:14px;height:0;border-top:2px dashed #7b8796'}], note:'Meta de ' + mil(META_M2) + ' m² do quadro da Logística de nov/2026.'});
    acum.pts = pts.map(function (q) { return (X(q.d) * 10).toFixed(1) + ',' + (Y(q.ac) * 2).toFixed(1); }).join(' '); acum.avgPts = '30,' + (Y(META_M2) * 2).toFixed(1) + ' 970,' + (Y(META_M2) * 2).toFixed(1);
    acum.grid = [0, .5, 1].map(function (g) { return {label:mil(META_M2 * g), st:'position:absolute;left:0;right:0;top:' + Y(META_M2 * g) + '%;border-top:1px ' + (g ? 'dashed #e3e8ef' : 'solid #c9d2de') + ';font-size:10.5px;color:#7b8796'}; });
    acum.dots = pts.filter(function (q) { return q.dia || q.d === ate; }).map(function (q) { return {val:q.d === ate ? mil(q.ac) : '', tip:pad(q.d) + '/' + mt[1] + ': ' + mil(q.dia) + ' m² no dia, ' + mil(q.ac) + ' m² acumulados', click:null,
      st:'position:absolute;left:calc(' + X(q.d) + '% - 7px);top:calc(' + Y(q.ac) + '% - 7px);width:14px;height:14px;border-radius:50%;border:3px solid #fff;background:' + AZUL + ';box-shadow:0 1px 4px rgba(16,38,66,.35);padding:0', lst:'position:absolute;left:calc(' + X(q.d) + '% - 30px);width:60px;text-align:center;top:calc(' + Y(q.ac) + '% - 28px);font-size:11.5px;font-weight:700;color:#0f2238'}; });
    acum.xl = []; for (i = 1; i <= ult; i++) acum.xl.push({label:'' + i, st:'position:absolute;left:calc(' + X(i) + '% - 12px);width:24px;text-align:center;font-size:11px;color:#566a82'});
    var dd = F('day'), dG = dP.slice(-31), COLS2 = {'Faturado':VERDE, 'Aguardando faturamento':AMAR};
    var porDia = G.vChart({title:'M² por dia', sub:'Expedido pela data da NF; aguardando pela data do palete' + (dP.length > 31 ? ' · últimos 31 dias com palete' : ''), legend:G.legOf(['Faturado', 'Aguardando faturamento'], COLS2), box:G.BOX(8, 330)}, 'day', dG.map(function (d) { var q = dd.filter(qual('day', d)), f = m2(q.filter(qual('sit', 'Faturado'))), t = m2(q);
      return {v:d, label:dG.length > 16 ? d.slice(0, 2) : d.slice(0, 5), xl:'Dia ' + d.slice(0, 5), segs:[[f, VERDE], [t - f, AMAR]], tot:t, val:mil(t), tip:d + ': ' + pals(q).length + ' palete(s), ' + nPn(q.length) + ', ' + mil(t) + ' m²'}; }), G.H);
    var barra = function (k, title, sub, span, a, rot, lw, cor) { var t = m2(a), sm = soma(a, k).slice(0, 8); return G.hChart({title:title, sub:sub, box:G.BOX(span, 330)}, k, sm.map(function (x) { return {v:x[0], label:rot(x[0]), n:x[1], nl:mil(x[1]) + '\u00a0m²', ext:pct(x[1], t), color:cor ? cor[x[0]] : AZUL, tip:rot(x[0]) + ': ' + mil(x[1]) + ' m²'}; }), lw); };
    var FX = [['Até 3 dias', 0, 3], ['4 a 7 dias', 4, 7], ['8 a 15 dias', 8, 15], ['16 a 30 dias', 16, 30], ['Mais de 30 dias', 31, 1e9]], es = {}; est.forEach(function (x) { es[x.sku] = (es[x.sku] || 0) + 1; }); est.forEach(function (x) { skuL[x.sku] = x.desc; });
    var nome = function (k) { return k ? k + ' · ' + (skuL[k] || '') : 'SKU não informado'; }, id = function (x) { return x; }, hBr = hj.split('-').reverse().join('/');
    v.charts = [acum, porDia, barra('sit', 'Situação dos paletes', 'm² no período', 4, F('sit'), function (x) { return x === 'Faturado' ? x : 'Aguardando NF'; }, 105, COLS2),
      barra('sku', 'M² por produto', '8 produtos com mais m² em paletes', 7, F('sku'), nome, 260), barra('cli', 'M² por cliente ou pedido', '8 maiores, pelo campo preenchido na montagem do palete', 5, F('cli'), id, 150),
      G.hChart({title:'Estoque pronto por produto', sub:'Painéis aprovados fora de palete, agora · não depende do período', box:G.BOX(7, 330)}, null, Object.keys(es).sort(function (a, b) { return es[b] - es[a]; }).slice(0, 8).map(function (k) { return {v:k, label:nome(k), n:es[k], ext:pct(es[k], est.length), color:VERDE}; }), 260),
      G.hChart({title:'Idade do estoque pronto', sub:'Dias desde a injeção, agora', box:G.BOX(5, 330)}, null, FX.map(function (f, j) { var n = est.filter(function (x) { var d = Math.max(0, dias(x.data, hBr)); return d >= f[1] && d <= f[2]; }).length; return {v:f[0], label:f[0], n:n, ext:pct(n, est.length), color:j > 2 ? AMAR : VERDE}; }), 120),
      G.tbl({title:'Paletes do período', sub:'Clique numa linha para ver só aquele palete nos gráficos', box:G.BOX(12)}, ['Código', 'Palete em', 'Cliente ou pedido', 'Painéis', 'm²', 'Produtos', 'Situação', 'NF', 'NF em', 'Montado por'], pals(F('pal')).map(function (i2) { return B.filter(qual('pal', i2))[0].p; }).sort(function (a, b) { return iso(a.data) + a.hora + a.id < iso(b.data) + b.hora + b.id ? 1 : -1; }),
        function (p) { return [p.id, p.data.slice(0, 5) + ' ' + p.hora, p.pedido || '—', p.itens.length + ' de ' + p.meta, nBr(area(p.itens)), porSku(p.itens).map(function (g) { return g.q + ' × ' + g.d; }).join('; '), SITX[p.status], p.nf || '—', p.fatD ? p.fatD.slice(0, 5) : '—', p.user]; },
        function (p) { return {go:G.pick('pal', p.id, 'Palete ' + p.id), on:XF && XF.k === 'pal' && XF.v === p.id}; })];
  }

  // ---------- telas ----------
  var vis = '', refs = [], ass = '', marcado = false;
  // a sincronização troca os objetos a cada poucos segundos; só redesenha quando o conteúdo mudou de verdade
  function mudouDados(s) {
    if (refs[0] === s.ciclos && refs[1] === s.paletes && refs[2] === CL.semPal) return false;
    refs = [s.ciclos, s.paletes, CL.semPal];
    var n = JSON.stringify(s.paletes) + CL.semPal + paineis(s).map(function (x) { return x.k + x.res + x.lote + x.sku; }).join();
    if (n === ass) return false; ass = n; return true;
  }
  function hashId() { var m = /^#(EXP-\d{6}-\d+)$/i.exec(location.hash); return m ? m[1].toUpperCase() : ''; }
  function desenha(forca) {
    var a = app(); if (!a) return; var s = a.state, h = hashId(), pronto = CL.phase === 'ready';
    // página do QR code: abre em qualquer aparelho já conectado, sem pedir o usuário do app
    var q = $('exp-qr'); if (!pronto || (!h && q.hidden && s.mode !== 'exped' && !vis)) return;
    var mudou = mudouDados(s);
    if (h && pronto) { if (q.hidden || q.dataset.id !== h || mudou || forca) { q.hidden = false; q.dataset.id = h; telaPalete(q, h, true, function () { history.replaceState(null, '', location.pathname + location.search); desenha(true); }); } }
    else if (!q.hidden) { q.hidden = true; q.innerHTML = ''; }
    var novo = pronto && s.mode === 'exped' && !!s.user ? s.expTab : '';
    if (novo !== vis) { if (novo === 'exped' || !novo) { aberto = null; } vis = novo; $('exp').hidden = !vis; $('exp').innerHTML = ''; $('exp').onclick = null; if (vis === 'exped') { esqueletoMontar(); } forca = true; }
    if (vis && (mudou || forca)) {
      if (vis === 'exped') { if (!salvando) { var fora = limpaSel(); if (fora) { conf = false; aviso(nPn(fora) + ' saiu do palete porque não está mais disponível.'); } } filtros(); lista(); pilha(); }
      else if (aberto) { var foco = document.activeElement && document.activeElement.id === 'x-nf'; telaPalete($('exp'), aberto, false, function () { aberto = null; desenha(true); }); if (foco && $('x-nf')) $('x-nf').focus(); }
      else if (vis === 'baixa') { var arma = $('exp').querySelector('[data-u][data-c]'); if (!arma || forca) telaBaixas(); }
      else telaPaletes();
    }
  }
  function agenda() { if (marcado) return; marcado = true; setTimeout(function () { marcado = false; desenha(false); }, 0); }
  window.addEventListener('hashchange', function () { desenha(true); });
  ['exp', 'exp-qr', 'exp-dlg'].forEach(function (i) { $(i).className = 'ex'; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('exp-dlg').hidden = true; });
  return {agenda:agenda, lista:function () { aberto = null; desenha(true); }, nDisp:nDisp, nPal:nPal, nBaixa:nBaixa, painel:painel, exportar:exportar, exportaveis:exportaveis};
})();
