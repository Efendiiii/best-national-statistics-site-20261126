// DataNusa — router, page rendering, controls and CSV export.
// All content comes from window.DATANUSA (app/data.js); nothing is fetched.
(function () {
  'use strict';

  var D = window.DATANUSA;
  var C = window.DNCharts;
  var YEARS = D.YEARS;
  var N = D.NATIONAL;

  var pageEl = null;
  var homeYear = 2024;
  var gdpMode = 'nominal'; // 'nominal' | 'growth'
  var provQuery = '';
  var provSort = 'pop-desc'; // 'pop-desc' | 'pop-asc' | 'name'

  function yearIndex(year) {
    return YEARS.indexOf(year);
  }

  function kpiCard(label, value, unit, source) {
    return '<article class="kpi"><p class="kpi-label">' + C.esc(label) + '</p>'
      + '<p class="kpi-value">' + C.esc(value) + ' <span class="kpi-unit">' + C.esc(unit) + '</span></p>'
      + '<p class="kpi-source">' + C.esc(source) + '</p></article>';
  }

  function sectionHead(title, note) {
    return '<div class="section-head"><h2>' + C.esc(title) + '</h2>'
      + (note ? '<p class="section-note">' + C.esc(note) + '</p>' : '') + '</div>';
  }

  // ---- CSV export (built in the browser from the embedded data) ----
  function downloadCsv(filename, rows) {
    var lines = [];
    for (var i = 0; i < rows.length; i++) {
      var cells = [];
      for (var j = 0; j < rows[i].length; j++) {
        var cell = String(rows[i][j]);
        if (/[",\n]/.test(cell)) cell = '"' + cell.replace(/"/g, '""') + '"';
        cells.push(cell);
      }
      lines.push(cells.join(','));
    }
    var blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function nationalCsvRows() {
    var rows = [['Tahun', 'Penduduk (ribu jiwa)', 'PDB harga berlaku (Rp triliun)', 'Pertumbuhan PDB (%)', 'PDB per kapita (US$)', 'Inflasi (% y-on-y)', 'Pengangguran terbuka (%)', 'Kemiskinan (%)', 'Ekspor (US$ miliar)', 'Impor (US$ miliar)']];
    for (var i = 0; i < YEARS.length; i++) {
      rows.push([YEARS[i], N.populationThousands[i], N.gdpNominalTrillion[i], N.gdpGrowth[i], N.gdpPerCapitaUsd[i], N.inflation[i], N.unemployment[i], N.poverty[i], N.exportsUsdBn[i], N.importsUsdBn[i]]);
    }
    return rows;
  }

  function provinceCsvRows() {
    var rows = [['Provinsi', 'Pulau', 'Penduduk 2024 (ribu jiwa)', 'Kepadatan 2024 (jiwa/km2)']];
    var sorted = D.PROVINCES.slice().sort(function (a, b) { return b.pop - a.pop; });
    for (var i = 0; i < sorted.length; i++) {
      rows.push([sorted[i].name, sorted[i].island, sorted[i].pop, sorted[i].density === null ? '' : sorted[i].density]);
    }
    return rows;
  }

  // ---- Home ----
  function renderHome() {
    var i = yearIndex(homeYear);
    var popM = N.populationThousands[i] / 1000;
    var html = '';
    html += '<section class="hero"><p class="eyebrow">Portal Statistik Nasional · Indonesia</p>'
      + '<h1>Indonesia dalam angka, 2015–2024</h1>'
      + '<p class="lede">Penduduk, ekonomi, dan wilayah — angka resmi BPS dan Bank Dunia, '
      + 'disusun agar bisa dibaca sekilas dan ditelusuri sampai ke sumbernya. '
      + 'Semua data tersimpan di situs ini; tidak ada yang dimuat dari internet.</p></section>';

    html += '<section class="controls" aria-label="Pilih tahun"><label for="year-select">Tahun data</label>'
      + '<select id="year-select">';
    for (var y = 0; y < YEARS.length; y++) {
      html += '<option value="' + YEARS[y] + '"' + (YEARS[y] === homeYear ? ' selected' : '') + '>' + YEARS[y] + '</option>';
    }
    html += '</select><span class="control-hint">Kartu di bawah mengikuti tahun yang dipilih.</span></section>';

    html += '<section class="kpi-grid" aria-label="Indikator utama ' + homeYear + '">';
    html += kpiCard('Penduduk', C.fmtId(popM, 1), 'juta jiwa', 'BPS, ' + homeYear);
    html += kpiCard('PDB harga berlaku', 'Rp ' + C.fmtId(N.gdpNominalTrillion[i], 1), 'triliun', 'BPS, ' + homeYear);
    html += kpiCard('Pertumbuhan ekonomi', C.fmtId(N.gdpGrowth[i], 2), '% (y-on-y)', 'BPS, ' + homeYear);
    html += kpiCard('PDB per kapita', 'US$ ' + C.fmtId(N.gdpPerCapitaUsd[i]), '', 'Bank Dunia, ' + homeYear);
    html += kpiCard('Inflasi', C.fmtId(N.inflation[i], 2), '% (y-on-y)', 'BPS, ' + homeYear);
    html += kpiCard('Kemiskinan', C.fmtId(N.poverty[i], 2), '% penduduk', 'BPS, ' + homeYear);
    html += '</section>';

    html += '<section class="panel">' + sectionHead('Penduduk 2015–2024', 'Ribu jiwa · BPS, estimasi pertengahan tahun (2020: Sensus Penduduk).')
      + C.barChart(N.populationThousands, YEARS.map(String), { unit: 'Ribu jiwa', decimals: 0, highlightIndex: 9, aria: 'Grafik batang penduduk Indonesia 2015 sampai 2024' }) + '</section>';

    html += '<section class="panel">' + sectionHead('Produk Domestik Bruto', 'BPS. Pilih tampilan nominal atau pertumbuhan tahunan.')
      + '<div class="toggle" role="group" aria-label="Mode grafik PDB">'
      + '<button type="button" id="gdp-nominal" class="toggle-btn' + (gdpMode === 'nominal' ? ' active' : '') + '">Nominal (Rp triliun)</button>'
      + '<button type="button" id="gdp-growth" class="toggle-btn' + (gdpMode === 'growth' ? ' active' : '') + '">Pertumbuhan (%)</button>'
      + '</div><div id="gdp-chart">';
    if (gdpMode === 'nominal') {
      html += C.lineChart(N.gdpNominalTrillion, YEARS.map(String), { unit: 'Rp triliun, harga berlaku', decimals: 1, aria: 'Grafik garis PDB nominal 2015 sampai 2024' });
    } else {
      html += C.barChart(N.gdpGrowth, YEARS.map(String), { unit: 'Persen, year-on-year', decimals: 2, highlightIndex: 9, aria: 'Grafik batang pertumbuhan PDB 2015 sampai 2024' });
    }
    html += '</div></section>';

    var top5 = D.PROVINCES.slice().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 5);
    html += '<section class="panel">' + sectionHead('Provinsi terpadat, 2024', 'Ribu jiwa · BPS, estimasi pertengahan tahun.')
      + C.hbarList(top5.map(function (p) { return { label: p.name, value: p.pop }; }), { decimals: 1, suffix: ' rb' })
      + '<p class="more-link"><a href="#/wilayah">Lihat semua 38 provinsi →</a></p></section>';

    html += '<section class="panel">' + sectionHead('Rilis terbaru', 'Apa yang baru dari angka resmi.')
      + '<ul class="release-list">';
    for (var r = 0; r < D.RELEASES.length; r++) {
      html += '<li><span class="release-text">' + C.esc(D.RELEASES[r].text) + '</span><span class="release-source">' + C.esc(D.RELEASES[r].source) + '</span></li>';
    }
    html += '</ul></section>';

    html += '<section class="panel source-strip"><p>Seluruh angka di halaman ini disertai sumber dan tahun. '
      + 'Daftar lengkap sumber ada di <a href="#/data">Data &amp; Metodologi</a>.</p></section>';
    return html;
  }

  // ---- Ekonomi ----
  function renderEkonomi() {
    var html = '';
    html += '<section class="hero slim"><p class="eyebrow">Ekonomi</p><h1>Seberapa besar, seberapa cepat</h1>'
      + '<p class="lede">PDB, sektor, harga, lapangan kerja, dan perdagangan luar negeri — sepuluh tahun terakhir, dari sumber yang sama yang dipakai perencana kebijakan.</p></section>';

    html += '<section class="panel">' + sectionHead('PDB menurut lapangan usaha, 2024', 'Pangsa terhadap PDB harga berlaku · BPS.')
      + C.hbarList(D.SECTORS_2024.map(function (s) { return { label: s.name, value: s.share }; }), { decimals: 2, suffix: '%' })
      + '<p class="section-note">Lima lapangan usaha terbesar menyumbang 63,90 persen PDB. Pertumbuhan tercepat 2024: Jasa Lainnya 9,80%, Transportasi &amp; Pergudangan 8,69%. Sumber: BPS.</p></section>';

    html += '<section class="panel">' + sectionHead('Pertumbuhan ekonomi 2015–2024', 'Persen year-on-year · BPS. Kontraksi 2020 adalah pandemi COVID-19.')
      + C.barChart(N.gdpGrowth, YEARS.map(String), { unit: 'Persen', decimals: 2, highlightIndex: 9, aria: 'Grafik batang pertumbuhan ekonomi 2015 sampai 2024' }) + '</section>';

    html += '<section class="panel">' + sectionHead('Inflasi dan pengangguran', 'Persen · BPS. Inflasi: IHK Desember year-on-year. Pengangguran: tingkat pengangguran terbuka, Agustus.')
      + '<div class="chart-duo"><div>' + C.lineChart(N.inflation, YEARS.map(String), { unit: 'Inflasi (%)', decimals: 2, color: '#b3541e', aria: 'Grafik garis inflasi 2015 sampai 2024' }) + '</div>'
      + '<div>' + C.lineChart(N.unemployment, YEARS.map(String), { unit: 'Pengangguran terbuka (%)', decimals: 2, color: '#5b4a8a', aria: 'Grafik garis pengangguran 2015 sampai 2024' }) + '</div></div></section>';

    html += '<section class="panel">' + sectionHead('Perdagangan luar negeri', 'US$ miliar · BPS. Ekspor dan impor barang, 2015–2024.')
      + '<table class="data-table"><thead><tr><th>Tahun</th><th>Ekspor</th><th>Impor</th><th>Surplus</th></tr></thead><tbody>';
    for (var i = 0; i < YEARS.length; i++) {
      var surplus = N.exportsUsdBn[i] - N.importsUsdBn[i];
      html += '<tr><td>' + YEARS[i] + '</td><td>' + C.fmtId(N.exportsUsdBn[i], 1) + '</td><td>' + C.fmtId(N.importsUsdBn[i], 1) + '</td><td>' + (surplus >= 0 ? '+' : '') + C.fmtId(surplus, 1) + '</td></tr>';
    }
    html += '</tbody></table><p class="section-note">Surplus perdagangan terbesar: 2022, US$54,4 miliar. Sumber: BPS.</p></section>';

    html += '<section class="panel"><button type="button" class="btn" id="csv-nasional">Unduh data nasional (CSV)</button>'
      + '<p class="section-note">Berkas dibuat di peramban dari data yang tersimpan di situs ini.</p></section>';
    return html;
  }

  // ---- Penduduk ----
  function renderPenduduk() {
    var html = '';
    html += '<section class="hero slim"><p class="eyebrow">Penduduk</p><h1>281,6 juta jiwa, satu negara</h1>'
      + '<p class="lede">Siapa tinggal di mana, berapa usia mereka, dan bagaimana beban ketergantungan berubah — dari sensus dan proyeksi BPS.</p></section>';

    html += '<section class="kpi-grid" aria-label="Demografi 2024">';
    html += kpiCard('Penduduk 2024', '281,6', 'juta jiwa', 'BPS, estimasi pertengahan 2024');
    html += kpiCard('Rasio ketergantungan', '45,1', 'per 100 usia kerja', 'BPS, 2024');
    html += kpiCard('Rasio jenis kelamin', '100,7', 'laki-laki per 100 perempuan', 'BPS, 2024');
    html += kpiCard('Harapan hidup', '74,1', 'tahun', 'BPS, 2024');
    html += kpiCard('Penduduk perkotaan', '58,6', '% penduduk', 'BPS, 2024');
    html += kpiCard('Pertumbuhan penduduk', '1,0', '% per tahun', 'BPS, 2023–2024');
    html += '</section>';

    html += '<section class="panel">' + sectionHead('Struktur umur, 2024', 'Persen penduduk · BPS, proyeksi. Dua dari tiga penduduk berada pada usia kerja.')
      + C.hbarList(D.AGE_2024.map(function (a) { return { label: a.group, value: a.share }; }), { decimals: 1, suffix: '%' })
      + '<p class="section-note">Rasio ketergantungan 45,1 berarti setiap 100 penduduk usia kerja menanggung 45 penduduk usia belum/tidak produktif. Sumber: BPS, 2024.</p></section>';

    html += '<section class="panel">' + sectionHead('Penduduk 2015–2024', 'Juta jiwa · BPS.')
      + C.lineChart(N.populationThousands.map(function (v) { return v / 1000; }), YEARS.map(String), { unit: 'Juta jiwa', decimals: 1, aria: 'Grafik garis penduduk 2015 sampai 2024' }) + '</section>';

    html += '<section class="panel">' + sectionHead('Tabel penduduk', 'Ribu jiwa · BPS.')
      + '<table class="data-table"><thead><tr><th>Tahun</th><th>Penduduk</th><th>Pertumbuhan</th></tr></thead><tbody>';
    for (var i = 0; i < YEARS.length; i++) {
      var growth = i === 0 ? '—' : C.fmtId(((N.populationThousands[i] / N.populationThousands[i - 1]) - 1) * 100, 2) + '%';
      html += '<tr><td>' + YEARS[i] + '</td><td>' + C.fmtId(N.populationThousands[i]) + '</td><td>' + growth + '</td></tr>';
    }
    html += '</tbody></table><p class="section-note">Laju pertumbuhan melambat dari 1,35% (2015–2016) menjadi 1,01% (2023–2024). Sumber: BPS.</p></section>';

    html += '<section class="panel"><button type="button" class="btn" id="csv-nasional-2">Unduh data nasional (CSV)</button></section>';
    return html;
  }

  // ---- Wilayah ----
  function provinceRows(list) {
    var total = 0;
    for (var t = 0; t < D.PROVINCES.length; t++) total += D.PROVINCES[t].pop;
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      html += '<tr><td>' + C.esc(p.name) + '</td><td>' + C.esc(p.island) + '</td>'
        + '<td class="num">' + C.fmtId(p.pop, 1) + '</td>'
        + '<td class="num">' + C.fmtId((p.pop / total) * 100, 2) + '%</td>'
        + '<td class="num">' + (p.density === null ? '—' : C.fmtId(p.density)) + '</td></tr>';
    }
    return html;
  }

  function filteredProvinces() {
    var q = provQuery.trim().toLowerCase();
    var list = D.PROVINCES.filter(function (p) {
      return q === '' || p.name.toLowerCase().indexOf(q) !== -1 || p.island.toLowerCase().indexOf(q) !== -1;
    });
    if (provSort === 'name') list.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
    else if (provSort === 'pop-asc') list.sort(function (a, b) { return a.pop - b.pop; });
    else list.sort(function (a, b) { return b.pop - a.pop; });
    return list;
  }

  function renderWilayah() {
    var list = filteredProvinces();
    var top10 = D.PROVINCES.slice().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 10);
    var html = '';
    html += '<section class="hero slim"><p class="eyebrow">Wilayah</p><h1>38 provinsi, satu peta angka</h1>'
      + '<p class="lede">Lebih dari separuh penduduk tinggal di Jawa. Cari provinsi, urutkan tabelnya, dan bandingkan — semua angka dari BPS, estimasi pertengahan 2024.</p></section>';

    html += '<section class="panel">' + sectionHead('Sepuluh provinsi terpadat, 2024', 'Ribu jiwa · BPS.')
      + C.hbarList(top10.map(function (p) { return { label: p.name, value: p.pop }; }), { decimals: 1, suffix: ' rb' }) + '</section>';

    html += '<section class="panel">' + sectionHead('Semua provinsi', 'Penduduk dalam ribu jiwa · BPS, 2024. Jumlah ke-38 provinsi (281.604 ribu, setelah pembulatan) sama dengan total nasional.')
      + '<div class="controls"><label for="prov-search">Cari provinsi</label>'
      + '<input id="prov-search" type="search" placeholder="Nama provinsi atau pulau…" value="' + C.esc(provQuery) + '">'
      + '<label for="prov-sort">Urutkan</label>'
      + '<select id="prov-sort">'
      + '<option value="pop-desc"' + (provSort === 'pop-desc' ? ' selected' : '') + '>Penduduk: terbanyak dulu</option>'
      + '<option value="pop-asc"' + (provSort === 'pop-asc' ? ' selected' : '') + '>Penduduk: tersedikit dulu</option>'
      + '<option value="name"' + (provSort === 'name' ? ' selected' : '') + '>Nama: A ke Z</option>'
      + '</select></div>'
      + '<p class="result-count" id="prov-count">' + list.length + ' dari 38 provinsi</p>'
      + '<div class="table-wrap"><table class="data-table"><thead><tr><th>Provinsi</th><th>Pulau</th><th>Penduduk (ribu)</th><th>Pangsa</th><th>Kepadatan (jiwa/km²)</th></tr></thead>'
      + '<tbody id="prov-body">' + provinceRows(list) + '</tbody></table></div>'
      + '<p class="section-note">Tanda “—” pada kepadatan berarti BPS tidak memuat angka itu dalam rilis yang dipakai tabel ini. Sumber: BPS, Proyeksi Penduduk Interim 2020–2023.</p>'
      + '<button type="button" class="btn" id="csv-provinsi">Unduh data provinsi (CSV)</button></section>';
    return html;
  }

  // ---- Data & Metodologi ----
  function renderData() {
    var html = '';
    html += '<section class="hero slim"><p class="eyebrow">Data &amp; Metodologi</p><h1>Dari mana angka-angka ini</h1>'
      + '<p class="lede">Setiap angka di DataNusa bisa dilacak ke dataset dan tahunnya. '
      + 'Tidak ada angka yang dibuat-buat, tidak ada yang dimuat dari server lain: '
      + 'seluruh data tersimpan di berkas situs ini.</p></section>';

    html += '<section class="panel">' + sectionHead('Katalog sumber', 'Semua dataset yang dipakai situs ini.')
      + '<div class="table-wrap"><table class="data-table"><thead><tr><th>Dataset</th><th>Sumber</th><th>Tahun</th><th>Catatan</th></tr></thead><tbody>';
    for (var i = 0; i < D.SOURCES.length; i++) {
      var s = D.SOURCES[i];
      html += '<tr><td>' + C.esc(s.dataset) + '</td><td>' + C.esc(s.source) + '</td><td>' + C.esc(s.years) + '</td><td>' + C.esc(s.note) + '</td></tr>';
    }
    html += '</tbody></table></div></section>';

    html += '<section class="panel">' + sectionHead('Cara membaca angka', '')
      + '<ul class="method-list">'
      + '<li><strong>Pembulatan.</strong> Angka dibulatkan seperti yang diterbitkan sumbernya; jumlah provinsi yang dibulatkan dapat berbeda sedikit dari total nasional.</li>'
      + '<li><strong>Harga berlaku vs konstan.</strong> PDB nominal memakai harga tahun berjalan; pertumbuhan memakai harga konstan 2010.</li>'
      + '<li><strong>Per kapita.</strong> PDB per kapita dalam US$ memakai kurs dan angka Bank Dunia; nilai 2024 (US$4.960,3) sesuai rilis BPS.</li>'
      + '<li><strong>Pengangguran &amp; kemiskinan.</strong> Pengangguran diukur tiap Agustus (Sakernas); kemiskinan tiap September.</li>'
      + '<li><strong>Tanpa jaringan.</strong> Situs ini tidak memuat apa pun dari internet saat dibuka — tidak ada pelacak, tidak ada cookie.</li>'
      + '</ul></section>';

    html += '<section class="panel">' + sectionHead('Unduh dataset', 'Berkas CSV dibuat di peramban Anda dari data yang tersimpan di situs ini.')
      + '<div class="btn-row"><button type="button" class="btn" id="csv-nasional-3">Data nasional 2015–2024 (CSV)</button>'
      + '<button type="button" class="btn" id="csv-provinsi-2">Data provinsi 2024 (CSV)</button></div></section>';
    return html;
  }

  // ---- Router ----
  var ROUTES = {
    '': renderHome,
    'ekonomi': renderEkonomi,
    'penduduk': renderPenduduk,
    'wilayah': renderWilayah,
    'data': renderData
  };

  function currentRoute() {
    var hash = window.location.hash || '#/';
    var path = hash.replace(/^#\/?/, '').split('?')[0];
    return ROUTES[path] ? path : '';
  }

  function markNav(route) {
    var links = document.querySelectorAll('.nav-link');
    for (var i = 0; i < links.length; i++) {
      var target = links[i].getAttribute('data-route');
      if (target === route) links[i].setAttribute('aria-current', 'page');
      else links[i].removeAttribute('aria-current');
    }
  }

  function bindControls(route) {
    var yearSelect = document.getElementById('year-select');
    if (yearSelect) {
      yearSelect.addEventListener('change', function () {
        homeYear = Number(yearSelect.value);
        render();
      });
    }
    var nominalBtn = document.getElementById('gdp-nominal');
    var growthBtn = document.getElementById('gdp-growth');
    if (nominalBtn && growthBtn) {
      nominalBtn.addEventListener('click', function () { gdpMode = 'nominal'; render(); });
      growthBtn.addEventListener('click', function () { gdpMode = 'growth'; render(); });
    }
    var search = document.getElementById('prov-search');
    if (search) {
      search.addEventListener('input', function () {
        provQuery = search.value;
        var list = filteredProvinces();
        var body = document.getElementById('prov-body');
        var count = document.getElementById('prov-count');
        if (body) body.innerHTML = provinceRows(list);
        if (count) count.textContent = list.length + ' dari 38 provinsi';
      });
      search.addEventListener('keydown', function (e) { e.stopPropagation(); });
    }
    var sort = document.getElementById('prov-sort');
    if (sort) {
      sort.addEventListener('change', function () {
        provSort = sort.value;
        var list = filteredProvinces();
        var body = document.getElementById('prov-body');
        var count = document.getElementById('prov-count');
        if (body) body.innerHTML = provinceRows(list);
        if (count) count.textContent = list.length + ' dari 38 provinsi';
      });
    }
    var csvHandlers = [
      ['csv-nasional', function () { downloadCsv('datanusa-nasional-2015-2024.csv', nationalCsvRows()); }],
      ['csv-nasional-2', function () { downloadCsv('datanusa-nasional-2015-2024.csv', nationalCsvRows()); }],
      ['csv-nasional-3', function () { downloadCsv('datanusa-nasional-2015-2024.csv', nationalCsvRows()); }],
      ['csv-provinsi', function () { downloadCsv('datanusa-provinsi-2024.csv', provinceCsvRows()); }],
      ['csv-provinsi-2', function () { downloadCsv('datanusa-provinsi-2024.csv', provinceCsvRows()); }]
    ];
    for (var i = 0; i < csvHandlers.length; i++) {
      var el = document.getElementById(csvHandlers[i][0]);
      if (el) el.addEventListener('click', csvHandlers[i][1]);
    }
    if (route === 'wilayah' && search) {
      // Keep the caret in the search box when the table re-renders.
      search.focus();
      var len = search.value.length;
      search.setSelectionRange(len, len);
    }
  }

  function render() {
    var route = currentRoute();
    var fn = ROUTES[route];
    pageEl.innerHTML = fn();
    markNav(route);
    bindControls(route);
    window.scrollTo(0, 0);
    window.__shotReady = true;
  }

  function init() {
    pageEl = document.getElementById('page');
    window.addEventListener('hashchange', render);
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
