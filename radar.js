/* OUDYSSIA — Centre de commande + Briefing du matin + Radar d'achats
   S'appuie sur les fonctions de app_v2.js (chargé avant). */
(function () {
  const PLATS = ['Vinted', 'TikTok', 'Site Oudyssia', 'Direct'];
  const SHORT = { 'Vinted': 'Vinted', 'TikTok': 'TikTok', 'Site Oudyssia': 'Site', 'Direct': 'Direct' };
  const DOT = { 'Vinted': '#60A5FA', 'TikTok': '#A78BFA', 'Site Oudyssia': '#C8A951', 'Direct': '#4ADE80' };
  const iso = d => d.toISOString().slice(0, 10);
  const today = () => iso(new Date());
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return iso(d); };
  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
  const calc = v => calcVente(v, ventes.indexOf(v));
  const heat = m => (window.MARCHE && MARCHE.marques && MARCHE.marques[m]) || 2;

  window.goPage = function (page) {
    const n = document.querySelector('.nav-item[data-page="' + page + '"]');
    if (n) n.click();
  };

  // ── Commande -> réception (2 étapes) ──
  function refresh() { renderDashboard(); const x = document.getElementById('page-radar'); if (x && x.classList.contains('active')) renderRadar(); }
  window.ccCommande = function (sku, q) {
    const p = getProduct(sku); if (!p) return;
    p.commande = { qty: q, date: today() };
    saveData('products', products); refresh();
    showToast(sku + ' marqué « commandé » ×' + q);
  };
  window.ccRecu = function (sku) {
    const p = getProduct(sku); if (!p || !p.commande) return;
    const rep = prompt('Quantité reçue pour ' + sku + ' ?', p.commande.qty);
    if (rep === null) return;
    const q = parseInt(rep, 10);
    if (!q || q <= 0) { showToast('Quantité invalide'); return; }
    p.reassort = (p.reassort || 0) + q; delete p.commande;
    saveData('products', products); refresh();
    showToast('+' + q + ' en stock pour ' + sku + ' ✓');
  };
  window.ccAnnule = function (sku) {
    const p = getProduct(sku); if (!p || !p.commande) return;
    delete p.commande; saveData('products', products); refresh();
    showToast('Commande annulée');
  };

  // ── Analyse interne : un score par produit ──
  function scores() {
    return products
      .filter(p => p.dispo_vinted === 'Oui' || p.dispo_site === 'Oui' || (p.prix_tiktok || 0) > 0)
      .map(p => calcReassortScore(p.sku)).filter(Boolean)
      .map(s => ({ s, d: calcDecision(s), p: getProduct(s.sku) }));
  }

  function radarScore(x) {
    const s = x.s, p = x.p;
    const rotation = Math.min(40, s.recentQty * 13);
    const marge = Math.min(25, Math.max(0, s.unitProfit) / 1.2);
    const rupture = (s.stock <= 1 && s.totalQty > 0) ? 15 : 0;
    const marche = heat(p.marque) * 4;
    return Math.round(rotation + marge + rupture + marche);
  }

  function marquesStats() {
    const m = {};
    products.forEach(p => {
      const k = p.marque || '—';
      m[k] = m[k] || { marque: k, units: 0, net: 0, stock: 0, nb: 0 };
      m[k].nb++; m[k].stock += Math.max(0, getStockActuel(p.sku));
    });
    ventes.filter(v => v.type !== 'Retour').forEach(v => {
      const p = getProduct(v.sku); if (!p) return;
      const c = calc(v); if (!c) return;
      const k = p.marque || '—';
      m[k].units += v.qte || 1; m[k].net += c.margeNette;
    });
    return Object.values(m).map(x => ({ ...x, sell: (x.units + x.stock) > 0 ? x.units / (x.units + x.stock) : 0 }))
      .sort((a, b) => b.net - a.net);
  }

  // ── Centre de commande (haut du dashboard) ──
  function renderCC() {
    const el = document.getElementById('cc-top'); if (!el) return;
    const m = dashboardMois;
    const monthV = ventes.filter(v => v.date && v.date.startsWith(m) && v.type !== 'Retour');

    const desks = PLATS.map(pl => {
      let ca = 0, net = 0, u = 0;
      monthV.filter(v => v.plateforme === pl).forEach(v => { const c = calc(v); if (c) { ca += c.ca; net += c.margeNette; u += v.qte || 1; } });
      const ds = ventes.filter(v => v.plateforme === pl && v.type !== 'Retour' && v.date).map(v => v.date).sort();
      const ld = ds.length ? daysBetween(ds[ds.length - 1], today()) : null;
      const label = ld === null ? '—' : ld === 0 ? 'AUJ.' : ld + ' J';
      const cls = ld === null ? '' : ld <= 1 ? 'ok' : ld <= 5 ? 'warn' : 'late';
      return '<div class="cc-desk"><div class="cc-desk-h"><span class="cc-dot" style="background:' + DOT[pl] + '"></span><b>' + SHORT[pl] + '</b><span class="cc-chip ' + cls + '">' + label + '</span></div>' +
        '<div class="cc-desk-v">' + fmt(net) + '</div><div class="cc-desk-s">net · ' + u + ' u. · CA ' + fmt(ca) + '</div></div>';
    }).join('');

    const nodes = [['ventes', 'Ventes', '◆'], ['produits', 'Produits', '◉'], ['achats', 'Achats', '◇'], ['finance', 'Finance', '▣'], ['reassorts', 'Réassorts', '△'], ['radar', 'Radar', '✦']]
      .map((n, i) => '<button class="cc-node" style="--a:' + (i * 60) + 'deg" onclick="goPage(\'' + n[0] + '\')"><span>' + n[2] + '</span><em>' + n[1] + '</em></button>').join('');
    const score = (document.getElementById('global-score') || {}).textContent || '—';

    // Briefing
    const y = yesterday();
    let yCA = 0, yNet = 0, yN = 0;
    ventes.filter(v => v.date === y && v.type !== 'Retour').forEach(v => { const c = calc(v); if (c) { yCA += c.ca; yNet += c.margeNette; yN += v.qte || 1; } });
    const all = scores();
    const cmd = all.filter(x => x.s.suggestedQty > 0 && x.s.canRestock && !x.p.commande).sort((a, b) => radarScore(b) - radarScore(a)).slice(0, 5);
    const prix = all.filter(x => x.d.decision.indexOf('Baisser') >= 0).slice(0, 3);
    const stop = all.filter(x => x.d.decision.indexOf('Arrêter') >= 0).slice(0, 3);
    const budget = cmd.reduce((t, x) => t + x.s.suggestedQty * (x.p.achat || 0), 0);
    const pend = products.filter(p => p.commande);
    const pendHtml = pend.length ? '<div class="cc-sec">En attente de réception</div>' + pend.map(p => '<div class="cc-row"><span class="cc-sku">' + p.sku + '</span><span class="cc-nm">' + p.nom + '</span><span class="cc-q">×' + p.commande.qty + '</span><span class="cc-bud">' + daysBetween(p.commande.date, today()) + ' j</span><button class="cc-btn" onclick="ccRecu(\'' + p.sku + '\')">Reçu ✓</button><button class="cc-x" onclick="ccAnnule(\'' + p.sku + '\')">✕</button></div>').join('') : '';

    const rowsCmd = cmd.length ? cmd.map(x => '<div class="cc-row"><span class="cc-sku">' + x.s.sku + '</span><span class="cc-nm">' + x.p.nom + '</span><span class="cc-q">×' + x.s.suggestedQty + '</span><span class="cc-bud">' + fmt(x.s.suggestedQty * (x.p.achat || 0)) + '</span><button class="cc-btn" onclick="ccCommande(\'' + x.s.sku + '\',' + x.s.suggestedQty + ')">Commander</button></div>').join('')
      : '<div class="cc-empty">Rien à commander aujourd\'hui ✅</div>';
    const list = (arr, ic) => arr.length ? arr.map(x => '<div class="cc-row"><span class="cc-sku">' + x.s.sku + '</span><span class="cc-nm">' + x.p.nom + '</span><span class="cc-why">' + ic + ' ' + x.d.decisionReason + '</span></div>').join('') : '<div class="cc-empty">Aucun</div>';

    el.innerHTML =
      '<div class="cc-grid">' +
        '<div class="cc-hubwrap"><div class="cc-hub"><div class="cc-core"><small>MARGE</small><b>' + score + '</b><i>AUTOPILOT</i></div>' + nodes + '</div></div>' +
        '<div class="cc-desks">' + desks + '</div>' +
        '<div class="cc-brief">' +
          '<div class="cc-brief-h"><b>Briefing du jour</b><span class="cc-chip ok">1 TAP</span></div>' +
          '<div class="cc-yday">Hier : <b>' + yN + '</b> vente(s) · CA <b>' + fmt(yCA) + '</b> · net <b>' + fmt(yNet) + '</b></div>' +
          pendHtml + '<div class="cc-sec">À commander <em>budget ' + fmt(budget) + '</em></div><div class="cc-help">Commander = tu passes commande. Reçu ✓ (étape suivante) = le colis est arrivé, le stock augmente.</div>' + rowsCmd +
          '<div class="cc-sec">Prix à revoir</div>' + list(prix, '🟡') +
          '<div class="cc-sec">À arrêter</div>' + list(stop, '🔴') +
        '</div>' +
      '</div>';
  }

  // ── Page Radar ──
  window.renderRadar = function () {
    const el = document.getElementById('radar-content'); if (!el) return;
    const M = window.MARCHE || { candidats: [], tendances: [], marques: {}, maj: '—', resume: '' };
    const all = scores().map(x => ({ ...x, r: radarScore(x) }));
    const cmd = all.filter(x => x.s.suggestedQty > 0 && x.s.canRestock && !x.p.commande).sort((a, b) => b.r - a.r);
    const budget = cmd.reduce((t, x) => t + x.s.suggestedQty * (x.p.achat || 0), 0);
    const ms = marquesStats();

    const owned = c => products.find(p => c.match.some(k => (p.nom || '').toLowerCase().indexOf(k) >= 0));
    const cands = (M.candidats || []).filter(c => c.date && daysBetween(c.date, today()) >= 0 && daysBetween(c.date, today()) <= 30).map(c => {
      const o = owned(c); const st = ms.find(x => x.marque === c.marque);
      return { c, o, st };
    }).sort((a, b) => (!!a.o - !!b.o) || (b.c.prio - a.c.prio));
    const aSourcer = cands.filter(x => !x.o).length;
    const t0 = today(), tm = {};
    ventes.filter(v => v.type !== 'Retour' && v.date).forEach(v => {
      const d = daysBetween(v.date, t0); if (d < 0 || d >= 60) return;
      const k = tm[v.sku] = tm[v.sku] || { sku: v.sku, now: 0, prev: 0 };
      if (d < 30) k.now += v.qte || 1; else k.prev += v.qte || 1;
    });
    const tr = Object.values(tm).map(x => ({ ...x, p: getProduct(x.sku), d: x.now - x.prev })).filter(x => x.p && (x.now + x.prev) >= 2);
    const li = (arr, s) => arr.length ? arr.map(x => '<div class="cc-row"><span class="cc-sku">' + x.sku + '</span><span class="cc-nm">' + x.p.nom + '</span><span class="cc-q">' + s + Math.abs(x.d) + '</span><span class="cc-bud">stock ' + Math.max(0, getStockActuel(x.sku)) + '</span></div>').join('') : '<div class="cc-empty">—</div>';
    const trendPanel = '<div class="cc-panel"><h3>Ça bouge chez toi — 30 j vs 30 j d\'avant</h3><div class="cc-sec">▲ Ça monte</div>' + li(tr.filter(x => x.d > 0).sort((a, b) => b.d - a.d).slice(0, 5), '+') + '<div class="cc-sec">▼ Ça ralentit</div>' + li(tr.filter(x => x.d < 0).sort((a, b) => a.d - b.d).slice(0, 5), '−') + '</div>';

    const kpi = (l, v, s) => '<div class="kpi-card"><div class="kpi-label">' + l + '</div><div class="kpi-value">' + v + '</div><div class="kpi-sub">' + s + '</div></div>';

    const tCmd = cmd.length ? '<table class="data-table"><thead><tr><th>SKU</th><th>Parfum</th><th>Stock</th><th>30 j</th><th>Qté</th><th>Budget</th><th>Score</th><th></th></tr></thead><tbody>' +
      cmd.map(x => '<tr><td class="text-gold">' + x.s.sku + '</td><td>' + x.p.nom + '</td><td>' + x.s.stock + '</td><td>' + x.s.recentQty + '</td><td class="fw-600">×' + x.s.suggestedQty + '</td><td>' + fmt(x.s.suggestedQty * (x.p.achat || 0)) + '</td><td>' + x.r + '</td><td><button class="cc-btn" onclick="ccCommande(\'' + x.s.sku + '\',' + x.s.suggestedQty + ')">Commander</button></td></tr>').join('') + '</tbody></table>'
      : '<div class="cc-empty">Aucun réassort conseillé pour le moment ✅</div>';

    const tMarques = '<table class="data-table"><thead><tr><th>Marque</th><th>Réf.</th><th>Vendus</th><th>Net</th><th>Écoulement</th><th>Marché</th><th>Verdict</th></tr></thead><tbody>' +
      ms.slice(0, 8).map(x => { const h = heat(x.marque); const v = (x.sell >= 0.5 && h >= 3) ? '<span class="cc-chip ok">Renforcer</span>' : x.units === 0 ? '<span class="cc-chip late">Dormante</span>' : '<span class="cc-chip warn">Surveiller</span>';
        return '<tr><td><b>' + x.marque + '</b></td><td>' + x.nb + '</td><td>' + x.units + '</td><td class="' + (x.net > 0 ? 'text-green' : 'text-red') + '">' + fmt(x.net) + '</td><td>' + Math.round(x.sell * 100) + ' %</td><td>' + '●'.repeat(h) + '<span class="text-dim">' + '●'.repeat(5 - h) + '</span></td><td>' + v + '</td></tr>'; }).join('') + '</tbody></table>';

    const tChips = (M.tendances || []).map(t => '<span class="cc-tag">' + t.tag + ' <i>' + '▮'.repeat(t.force) + '</i></span>').join('');
    const tMarche = !cands.length ? '<div class="cc-empty">Aucun signal daté de moins de 30 jours. Demande une « veille marché ».</div>' : '<div class="cc-grid-cards">' + cands.map(x => {
      const c = x.c;
      const fit = x.st && x.st.net > 0 ? 'Ta marque rapporte ' + fmt(x.st.net) + ' net' : x.st ? 'Marque déjà au catalogue' : 'Nouvelle marque pour toi';
      return '<div class="cc-cand' + (x.o ? ' own' : '') + '"><div class="cc-cand-h"><b>' + c.nom + '</b><span class="cc-chip ' + (x.o ? 'ok' : 'warn') + '">' + (x.o ? 'EN STOCK ' + x.o.sku : 'À SOURCER') + '</span></div>' +
        '<div class="cc-cand-s">' + c.signal + ' <span class="text-dim">(' + c.preuve + ', ' + c.date.split('-').reverse().join('/') + ')</span></div><div class="cc-cand-f">' + fit + ' · priorité ' + '★'.repeat(c.prio) + '</div><div>' + c.tags.map(t => '<span class="cc-tag">' + t + '</span>').join('') + '</div></div>';
    }).join('') + '</div>';

    el.innerHTML =
      '<div class="kpi-grid">' + kpi('Budget conseillé', fmt(budget), cmd.length + ' réassort(s)') + kpi('À sourcer', aSourcer, 'idées marché') + kpi('Marques à renforcer', ms.filter(x => x.sell >= 0.5 && heat(x.marque) >= 3).length, 'écoulement ≥ 50 %') + kpi('Veille marché', M.maj, 'mise à jour à la demande') + '</div>' +
      '<div class="cc-panel"><h3>À racheter — d\'après tes ventes</h3>' + tCmd + '</div>' +
      '<div class="cc-panel"><h3>Marques : tes ventes × le marché</h3>' + tMarques + '</div>' +
      trendPanel + '<div class="cc-panel"><h3>Marché — 30 derniers jours</h3><p class="cc-note">' + M.resume + '</p><div>' + tChips + '</div>' + tMarche +
      '<p class="cc-note">Ces signaux viennent d\'une veille ponctuelle (fichier marche.js), pas d\'un flux en direct. Demande une « veille marché » pour les rafraîchir.</p></div>';
  };

  // ── Branchements ──
  const baseDash = window.renderDashboard;
  window.renderDashboard = function () { baseDash(); try { renderCC(); } catch (e) { console.error('CC', e); } };
  pageRenderers.dashboard = window.renderDashboard;
  pageRenderers.radar = window.renderRadar;
  pageTitles.radar = 'Radar d\'achats';
  document.addEventListener('DOMContentLoaded', () => { try { renderCC(); } catch (e) {} });
})();
