/* ==========================================================================
   Aung Pann Tine — Lightweight Offline SVG Charts
   ========================================================================== */

window.APT = window.APT || {};

(function (APT) {
  function renderBarChart(items, options) {
    const opts = Object.assign({ height: 220, color: '#0d7a72', formatVal: v => v }, options);
    if (!items || !items.length) {
      return '<div class="empty-state"><p>ပြသရန် အချက်အလက် မရှိသေးပါ။</p></div>';
    }
    const maxVal = Math.max(1, ...items.map(i => Number(i.value) || 0));
    const width = Math.max(420, items.length * 92);
    const padL = 46, padR = 16, padT = 26, padB = 40;
    const chartW = width - padL - padR;
    const chartH = opts.height - padT - padB;
    const step = chartW / items.length;
    const barW = Math.min(44, step * 0.56);

    let gridSvg = '';
    for (let i = 0; i <= 4; i++) {
      const y = padT + (chartH / 4) * i;
      const val = Math.round(maxVal * (1 - i / 4));
      gridSvg += `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#e5edf6" stroke-dasharray="3,3" />`;
      gridSvg += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#76889c">${opts.shortVal ? opts.shortVal(val) : val}</text>`;
    }

    let barsSvg = '';
    items.forEach((item, idx) => {
      const val = Number(item.value) || 0;
      const h = (val / maxVal) * chartH;
      const x = padL + idx * step + (step - barW) / 2;
      const y = padT + chartH - h;
      const fill = item.color || opts.color;
      barsSvg += `
        <g>
          <rect x="${x}" y="${y}" width="${barW}" height="${Math.max(2, h)}" rx="6" fill="${fill}" opacity="0.92">
            <title>${APT.store.escapeHtml(item.label)}: ${APT.store.escapeHtml(opts.formatVal(val))}</title>
          </rect>
          <text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f2942">${APT.store.escapeHtml(opts.shortVal ? opts.shortVal(val) : String(val))}</text>
          <text x="${x + barW / 2}" y="${opts.height - 14}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#4a5e73">${APT.store.escapeHtml(item.label)}</text>
        </g>`;
    });

    return `<svg viewBox="0 0 ${width} ${opts.height}" width="100%" style="max-height:${opts.height}px;display:block;">${gridSvg}${barsSvg}</svg>`;
  }

  function renderLineChart(points, options) {
    const opts = Object.assign({ height: 230, maxVal: 100, passMark: 40 }, options);
    if (!points || !points.length) {
      return '<div class="empty-state"><p>စာမေးပွဲအမှတ် မှတ်တမ်း မရှိသေးပါ။</p></div>';
    }
    const width = Math.max(460, points.length * 86);
    const padL = 42, padR = 24, padT = 26, padB = 42;
    const chartW = width - padL - padR;
    const chartH = opts.height - padT - padB;
    const maxV = opts.maxVal || 100;

    let grid = '';
    [0, 25, 50, 75, 100].forEach(pct => {
      const y = padT + chartH - (pct / 100) * chartH;
      grid += `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#e5edf6" />`;
      grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#76889c">${pct}%</text>`;
    });

    const passY = padT + chartH - ((opts.passMark || 40) / maxV) * chartH;
    grid += `<line x1="${padL}" y1="${passY}" x2="${width - padR}" y2="${passY}" stroke="#e11d48" stroke-width="1.2" stroke-dasharray="5,4" opacity="0.65" />`;
    grid += `<text x="${width - padR}" y="${passY - 4}" text-anchor="end" font-size="10" fill="#e11d48">အောင်မှတ် (${opts.passMark}%)</text>`;

    const coords = points.map((pt, i) => {
      const x = points.length === 1 ? padL + chartW / 2 : padL + (i / (points.length - 1)) * chartW;
      const y = padT + chartH - (Math.min(maxV, Number(pt.value) || 0) / maxV) * chartH;
      return Object.assign({ x, y }, pt);
    });

    const polyPoints = coords.map(c => `${c.x},${c.y}`).join(' ');
    const areaPoints = `${coords[0].x},${padT + chartH} ${polyPoints} ${coords[coords.length - 1].x},${padT + chartH}`;

    let dots = '';
    coords.forEach(c => {
      const dotColor = c.value >= 80 ? '#15803d' : (c.value >= (opts.passMark || 40) ? '#1d64b8' : '#c81e3a');
      dots += `
        <g>
          <circle cx="${c.x}" cy="${c.y}" r="6" fill="#ffffff" stroke="${dotColor}" stroke-width="3">
            <title>${APT.store.escapeHtml(c.label)}: ${c.value}%</title>
          </circle>
          <text x="${c.x}" y="${c.y - 11}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${dotColor}">${c.value}%</text>
          <text x="${c.x}" y="${opts.height - 14}" text-anchor="middle" font-size="11" font-weight="600" fill="#4a5e73">${APT.store.escapeHtml(c.label)}</text>
        </g>`;
    });

    return `
      <svg viewBox="0 0 ${width} ${opts.height}" width="100%" style="max-height:${opts.height}px;display:block;">
        <defs>
          <linearGradient id="aptAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0d7a72" stop-opacity="0.24" />
            <stop offset="100%" stop-color="#0d7a72" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${grid}
        ${coords.length > 1 ? `<polygon points="${areaPoints}" fill="url(#aptAreaGrad)" />` : ''}
        ${coords.length > 1 ? `<polyline points="${polyPoints}" fill="none" stroke="#0d7a72" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />` : ''}
        ${dots}
      </svg>`;
  }

  function renderDonutChart(segments, centerLabel, centerSub) {
    const total = segments.reduce((sum, s) => sum + (Number(s.value) || 0), 0);
    if (!total) {
      return '<div class="empty-state"><p>အချက်အလက် မရှိသေးပါ။</p></div>';
    }
    const r = 64, cx = 86, cy = 86;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    let arcs = '';
    segments.forEach(seg => {
      const val = Number(seg.value) || 0;
      if (!val) return;
      const frac = val / total;
      const dash = frac * circ;
      arcs += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${seg.color}" stroke-width="22" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"><title>${APT.store.escapeHtml(seg.label)}: ${val}</title></circle>`;
      offset += dash;
    });

    const legend = segments.map(s => `
      <div class="legend-item">
        <span class="legend-dot" style="background:${s.color}"></span>
        <span>${APT.store.escapeHtml(s.label)}: <strong>${s.displayValue !== undefined ? APT.store.escapeHtml(s.displayValue) : s.value}</strong></span>
      </div>`).join('');

    return `
      <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;">
        <svg viewBox="0 0 172 172" width="166" height="166" style="flex-shrink:0;">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#edf2f7" stroke-width="22" />
          ${arcs}
          <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="18" font-weight="800" fill="#0f2942">${APT.store.escapeHtml(centerLabel)}</text>
          <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="#76889c">${APT.store.escapeHtml(centerSub || '')}</text>
        </svg>
        <div class="stack-16" style="gap:8px;flex:1;min-width:150px;">${legend}</div>
      </div>`;
  }

  APT.charts = { renderBarChart, renderLineChart, renderDonutChart };
})(window.APT);
