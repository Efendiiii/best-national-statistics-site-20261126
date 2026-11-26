// DataNusa — small SVG chart builders. No library: every chart is drawn
// from the embedded data with plain string building and inline SVG.
(function () {
  'use strict';

  // Format a number the Indonesian way: dot thousands, comma decimals.
  function fmtId(value, decimals) {
    var dec = decimals === undefined ? 0 : decimals;
    var fixed = Number(value).toFixed(dec);
    var parts = fixed.split('.');
    var intPart = parts[0];
    var out = '';
    var sign = '';
    if (intPart.charAt(0) === '-') {
      sign = '-';
      intPart = intPart.slice(1);
    }
    while (intPart.length > 3) {
      out = '.' + intPart.slice(-3) + out;
      intPart = intPart.slice(0, -3);
    }
    out = sign + intPart + out;
    if (dec > 0) out += ',' + parts[1];
    return out;
  }

  function esc(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Vertical bar chart. values: numbers, labels: strings. Options: width,
  // height, unit label shown at the top left, colour, decimals.
  function barChart(values, labels, options) {
    var opt = options || {};
    var w = opt.width || 640;
    var h = opt.height || 260;
    var padL = 58;
    var padB = 30;
    var padT = 26;
    var padR = 10;
    var innerW = w - padL - padR;
    var innerH = h - padT - padB;
    var max = Math.max.apply(null, values.concat([0]));
    var min = Math.min.apply(null, values.concat([0]));
    if (max === min) max = min + 1;
    var range = max - min;
    var top = max + range * 0.08;
    var bottom = min - range * 0.08;
    if (min >= 0 && bottom < 0) bottom = 0;
    var span = top - bottom;
    var slot = innerW / values.length;
    var barW = Math.min(34, slot * 0.62);
    var s = '';
    s += '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(opt.aria || 'Grafik batang') + '">';
    // Gridlines and y labels (4 steps).
    for (var g = 0; g <= 4; g++) {
      var gv = bottom + (span * g) / 4;
      var gy = padT + innerH - ((gv - bottom) / span) * innerH;
      s += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#e3ddd0" stroke-width="1"/>';
      s += '<text x="' + (padL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#6b655a">' + fmtId(gv, opt.decimals || 0) + '</text>';
    }
    // Zero line, slightly stronger.
    var zy = padT + innerH - ((0 - bottom) / span) * innerH;
    if (0 > bottom && 0 < top) {
      s += '<line x1="' + padL + '" y1="' + zy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + zy.toFixed(1) + '" stroke="#b9b2a2" stroke-width="1.2"/>';
    }
    // Bars.
    for (var i = 0; i < values.length; i++) {
      var v = values[i];
      var x = padL + slot * i + (slot - barW) / 2;
      var yTop = padT + innerH - ((v - bottom) / span) * innerH;
      var y0 = padT + innerH - ((0 - bottom) / span) * innerH;
      var rectY = Math.min(yTop, y0);
      var rectH = Math.abs(y0 - yTop);
      var fill = opt.highlightIndex === i ? '#c47f17' : (opt.color || '#0e5f58');
      s += '<rect x="' + x.toFixed(1) + '" y="' + rectY.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(rectH, 1.5).toFixed(1) + '" rx="3" fill="' + fill + '"/>';
      if (opt.showValues) {
        s += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (rectY - 5).toFixed(1) + '" text-anchor="middle" font-size="10.5" fill="#3d3831">' + fmtId(v, opt.decimals || 0) + '</text>';
      }
      s += '<text x="' + (padL + slot * i + slot / 2).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="11" fill="#6b655a">' + esc(labels[i]) + '</text>';
    }
    if (opt.unit) {
      s += '<text x="' + padL + '" y="14" font-size="11" fill="#6b655a">' + esc(opt.unit) + '</text>';
    }
    s += '</svg>';
    return s;
  }

  // Line chart with dots. values: numbers, labels: strings.
  function lineChart(values, labels, options) {
    var opt = options || {};
    var w = opt.width || 640;
    var h = opt.height || 260;
    var padL = 58;
    var padB = 30;
    var padT = 26;
    var padR = 14;
    var innerW = w - padL - padR;
    var innerH = h - padT - padB;
    var max = Math.max.apply(null, values);
    var min = Math.min.apply(null, values);
    if (max === min) max = min + 1;
    var range = max - min;
    var top = max + range * 0.12;
    var bottom = min - range * 0.12;
    var span = top - bottom;
    function px(i) { return padL + (innerW * i) / (values.length - 1); }
    function py(v) { return padT + innerH - ((v - bottom) / span) * innerH; }
    var s = '';
    s += '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(opt.aria || 'Grafik garis') + '">';
    for (var g = 0; g <= 4; g++) {
      var gv = bottom + (span * g) / 4;
      var gy = padT + innerH - ((gv - bottom) / span) * innerH;
      s += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#e3ddd0" stroke-width="1"/>';
      s += '<text x="' + (padL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#6b655a">' + fmtId(gv, opt.decimals || 0) + '</text>';
    }
    var zy = py(0);
    if (0 > bottom && 0 < top) {
      s += '<line x1="' + padL + '" y1="' + zy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + zy.toFixed(1) + '" stroke="#b9b2a2" stroke-width="1.2"/>';
    }
    var pts = [];
    for (var i = 0; i < values.length; i++) pts.push(px(i).toFixed(1) + ',' + py(values[i]).toFixed(1));
    s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + (opt.color || '#0e5f58') + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
    for (var j = 0; j < values.length; j++) {
      var isLast = j === values.length - 1;
      s += '<circle cx="' + px(j).toFixed(1) + '" cy="' + py(values[j]).toFixed(1) + '" r="' + (isLast ? 5 : 3.5) + '" fill="' + (isLast ? '#c47f17' : '#ffffff') + '" stroke="' + (opt.color || '#0e5f58') + '" stroke-width="2"/>';
      if (opt.showValues || isLast) {
        s += '<text x="' + px(j).toFixed(1) + '" y="' + (py(values[j]) - 10).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#3d3831">' + fmtId(values[j], opt.decimals || 0) + '</text>';
      }
      s += '<text x="' + px(j).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="11" fill="#6b655a">' + esc(labels[j]) + '</text>';
    }
    if (opt.unit) {
      s += '<text x="' + padL + '" y="14" font-size="11" fill="#6b655a">' + esc(opt.unit) + '</text>';
    }
    s += '</svg>';
    return s;
  }

  // Horizontal bar list. items: [{label, value}], sorted by the caller.
  function hbarList(items, options) {
    var opt = options || {};
    var max = 0;
    for (var i = 0; i < items.length; i++) if (items[i].value > max) max = items[i].value;
    var s = '<div class="hbar-list">';
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      var pct = max > 0 ? (it.value / max) * 100 : 0;
      s += '<div class="hbar-row"><span class="hbar-label">' + esc(it.label) + '</span>'
        + '<span class="hbar-track"><span class="hbar-fill" style="width:' + pct.toFixed(1) + '%"></span></span>'
        + '<span class="hbar-value">' + fmtId(it.value, opt.decimals === undefined ? 2 : opt.decimals) + (opt.suffix || '') + '</span></div>';
    }
    s += '</div>';
    return s;
  }

  window.DNCharts = {
    fmtId: fmtId,
    esc: esc,
    barChart: barChart,
    lineChart: lineChart,
    hbarList: hbarList
  };
})();
