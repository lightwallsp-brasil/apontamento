/* Mini-runtime do app de apontamento: renderiza o template ({{...}}, sc-for, sc-if)
   com o estado do componente e atualiza a tela com morphdom. */
(function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var REN = { 'lw-table': 'table', 'lw-thead': 'thead', 'lw-tbody': 'tbody', 'lw-tr': 'tr', 'lw-td': 'td', 'lw-th': 'th', 'lw-select': 'select', 'lw-option': 'option', 'lw-p': 'p' };
  var HOLE = /^\{\{\s*([^{}]+?)\s*\}\}$/;
  var ANY = /\{\{\s*([^{}]+?)\s*\}\}/g;
  var BOOL = { disabled: 1, checked: 1, selected: 1, readonly: 1, multiple: 1, hidden: 1, required: 1 };

  function look(scope, expr) {
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    var parts = expr.split('.'), v = scope[parts[0]];
    for (var i = 1; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function str(v) { return v == null || v === false ? '' : String(v); }
  function interp(scope, s) { return s.replace(ANY, function (_, e) { return str(look(scope, e)); }); }

  function renderChildren(node, scope, out, svg) {
    for (var c = node.firstChild; c; c = c.nextSibling) renderNode(c, scope, out, svg);
  }
  function renderNode(node, scope, out, svg) {
    if (node.nodeType === 3) {
      var t = node.nodeValue;
      out.appendChild(document.createTextNode(t.indexOf('{{') >= 0 ? interp(scope, t) : t));
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'sc-for') {
      var list = look(scope, (node.getAttribute('list') || '').replace(/^\{\{\s*|\s*\}\}$/g, '')) || [];
      var as = node.getAttribute('as') || 'item';
      for (var i = 0; i < list.length; i++) { var sc = Object.create(scope); sc[as] = list[i]; sc[as + 'Index'] = i; renderChildren(node, sc, out, svg); }
      return;
    }
    if (tag === 'sc-if') {
      if (look(scope, (node.getAttribute('value') || '').replace(/^\{\{\s*|\s*\}\}$/g, ''))) renderChildren(node, scope, out, svg);
      return;
    }
    var real = REN[tag] || tag;
    var isSvg = svg || real === 'svg' || node.namespaceURI === SVGNS;
    var el = isSvg ? document.createElementNS(SVGNS, real) : document.createElement(real);
    var wantVal;
    for (var a = 0; a < node.attributes.length; a++) {
      var at = node.attributes[a], name = at.name, raw = at.value;
      if (name.indexOf('hint-placeholder') === 0) continue;
      var m = HOLE.exec(raw), val = m ? look(scope, m[1]) : (raw.indexOf('{{') >= 0 ? interp(scope, raw) : raw);
      if (/^on[a-z]+$/i.test(name) && m) {
        if (typeof val === 'function') (el.__h || (el.__h = {}))[name.slice(2).toLowerCase()] = val;
        continue;
      }
      if (name === 'value') wantVal = str(val);
      if (BOOL[name]) { if (val && val !== 'false') el.setAttribute(name, ''); continue; }
      if (val == null || val === false) continue;
      el.setAttribute(name, String(val));
    }
    renderChildren(node, scope, el, isSvg);
    if (wantVal !== undefined && (real === 'select')) {
      for (var o = el.firstElementChild; o; o = o.nextElementSibling) {
        var ov = o.hasAttribute('value') ? o.getAttribute('value') : o.textContent;
        if (ov === wantVal) o.setAttribute('selected', ''); else o.removeAttribute('selected');
      }
    }
    if (wantVal !== undefined && (real === 'input' || real === 'textarea')) el.value = wantVal;
    out.appendChild(el);
  }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (u) {
    var next = typeof u === 'function' ? u(this.state) : u;
    this.state = Object.assign({}, this.state, next);
    this.__schedule && this.__schedule();
  };
  DCLogic.prototype.forceUpdate = function () { this.__schedule && this.__schedule(); };
  window.DCLogic = DCLogic;

  window.mountDC = function (Component, tplEl, root) {
    var comp = new Component({});
    var tpl = tplEl.content;
    var queued = false;
    function draw() {
      queued = false;
      var vals = comp.renderVals();
      var frag = document.createElement('div');
      frag.setAttribute('id', root.id);
      renderChildren(tpl, vals, frag, false);
      window.morphdom(root, frag, {
        onBeforeElUpdated: function (from, to) {
          from.__h = to.__h;
          if (from === document.activeElement && (from.tagName === 'INPUT' || from.tagName === 'TEXTAREA') && from.type !== 'file') {
            if (from.value !== to.value) from.value = to.value;
            return true;
          }
          return true;
        },
        onNodeAdded: function (n) { return n; }
      });
      // morphdom não copia handlers de nós novos? copiamos via onBeforeElUpdated; nós adicionados já são os próprios "to".
    }
    comp.__schedule = function () { if (!queued) { queued = true; (window.requestAnimationFrame || setTimeout)(draw); } };
    function dispatch(type, e) {
      var el = e.target;
      while (el && el !== root.parentNode) {
        if (el.__h && el.__h[type]) { el.__h[type](e); return; }
        el = el.parentNode;
      }
    }
    root.addEventListener('click', function (e) { dispatch('click', e); });
    root.addEventListener('input', function (e) { var t = e.target; if (t.tagName === 'INPUT' && t.type !== 'file' && t.type !== 'checkbox' && t.type !== 'radio' || t.tagName === 'TEXTAREA') dispatch('change', e); });
    root.addEventListener('change', function (e) { var t = e.target; if (!(t.tagName === 'INPUT' && t.type !== 'file' && t.type !== 'checkbox' && t.type !== 'radio' || t.tagName === 'TEXTAREA')) dispatch('change', e); });
    draw();
    if (comp.componentDidMount) comp.componentDidMount();
    window.__app = comp;
    return comp;
  };
})();
