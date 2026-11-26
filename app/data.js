// DataNusa — data tables.
// Every figure below is a published figure from BPS (Statistics Indonesia)
// or the World Bank, for the year named next to it. Values are rounded as
// published; provincial populations are BPS mid-year (June) estimates for
// 2024, and their rounded sum (281,604 thousand) matches the national total.
(function () {
  'use strict';

  var YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];

  // National yearly series. Units are named in the key comments.
  var NATIONAL = {
    // Thousands of people, BPS mid-year estimates (2020: Population Census).
    populationThousands: [255462, 258705, 261891, 265015, 268075, 270204, 272249, 275774, 278696, 281604],
    // Rp trillion, current prices, BPS.
    gdpNominalTrillion: [11526.3, 12401.7, 13588.8, 14838.8, 15832.7, 15434.2, 16970.8, 19588.5, 20892.4, 22139.0],
    // Percent year on year, BPS.
    gdpGrowth: [4.88, 5.03, 5.07, 5.17, 5.02, -2.07, 3.70, 5.31, 5.05, 5.03],
    // Current US dollars, World Bank World Development Indicators.
    gdpPerCapitaUsd: [3336, 3607, 3893, 3932, 4136, 3922, 4350, 4784, 4920, 4960],
    // Percent, CPI December year on year, BPS.
    inflation: [3.35, 3.02, 3.61, 3.13, 2.72, 1.68, 1.87, 5.51, 2.61, 1.57],
    // Percent, open unemployment rate (August Sakernas), BPS.
    unemployment: [6.18, 5.61, 5.50, 5.34, 5.28, 7.07, 6.49, 5.86, 5.32, 4.91],
    // Percent of population, BPS (September round).
    poverty: [11.13, 10.70, 10.12, 9.82, 9.22, 10.19, 9.71, 9.57, 9.36, 8.57],
    // US$ billion, BPS foreign trade statistics.
    exportsUsdBn: [150.4, 144.4, 168.8, 180.2, 167.7, 163.2, 231.6, 291.9, 258.8, 264.7],
    importsUsdBn: [142.7, 135.7, 156.9, 188.7, 171.3, 141.6, 196.2, 237.5, 221.9, 233.7]
  };

  // GDP by industry, 2024. Share of GDP in percent and growth in percent, BPS.
  var SECTORS_2024 = [
    { name: 'Industri Pengolahan', share: 18.98, growth: 4.43 },
    { name: 'Perdagangan Besar & Eceran', share: 13.07, growth: 4.86 },
    { name: 'Pertanian, Kehutanan & Perikanan', share: 12.61, growth: 0.67 },
    { name: 'Konstruksi', share: 10.09, growth: 7.02 },
    { name: 'Pertambangan & Penggalian', share: 9.15, growth: 4.90 },
    { name: 'Transportasi & Pergudangan', share: 5.42, growth: 8.69 },
    { name: 'Informasi & Komunikasi', share: 4.41, growth: 6.98 },
    { name: 'Jasa Keuangan & Asuransi', share: 4.06, growth: 5.71 },
    { name: 'Administrasi Pemerintahan', share: 3.89, growth: 3.89 },
    { name: 'Jasa Pendidikan', share: 3.35, growth: 4.61 },
    { name: 'Sektor lainnya (gabungan)', share: 14.97, growth: 5.90 }
  ];

  // Age structure, 2024, percent of population, BPS projection.
  var AGE_2024 = [
    { group: '0–14 tahun', share: 24.1 },
    { group: '15–64 tahun', share: 68.9 },
    { group: '65 tahun ke atas', share: 7.0 }
  ];

  // Demographic headline figures, 2024, BPS.
  var DEMOGRAPHY_2024 = {
    dependencyRatio: 45.1, // dependents per 100 working-age people
    sexRatio: 100.7, // males per 100 females
    lifeExpectancy: 74.1, // years
    urbanShare: 58.6 // percent living in urban areas
  };

  // All 38 provinces. Population in thousands, BPS mid-year estimate 2024.
  // Density in people per km2, BPS 2024 (null where BPS did not publish one
  // in the release this table was taken from).
  var PROVINCES = [
    { name: 'Aceh', island: 'Sumatera', pop: 5554.8, density: 98 },
    { name: 'Sumatera Utara', island: 'Sumatera', pop: 15588.5, density: 215 },
    { name: 'Sumatera Barat', island: 'Sumatera', pop: 5836.2, density: 139 },
    { name: 'Riau', island: 'Sumatera', pop: 6728.1, density: null },
    { name: 'Jambi', island: 'Sumatera', pop: 3724.3, density: 76 },
    { name: 'Sumatera Selatan', island: 'Sumatera', pop: 8837.3, density: 102 },
    { name: 'Bengkulu', island: 'Sumatera', pop: 2112.2, density: 105 },
    { name: 'Lampung', island: 'Sumatera', pop: 9419.6, density: 281 },
    { name: 'Kepulauan Bangka Belitung', island: 'Sumatera', pop: 1531.5, density: 92 },
    { name: 'Kepulauan Riau', island: 'Sumatera', pop: 2183.3, density: 264 },
    { name: 'DKI Jakarta', island: 'Jawa', pop: 10684.9, density: 16165 },
    { name: 'Jawa Barat', island: 'Jawa', pop: 50345.2, density: 1359 },
    { name: 'Jawa Tengah', island: 'Jawa', pop: 37892.3, density: 1104 },
    { name: 'DI Yogyakarta', island: 'Jawa', pop: 3759.5, density: 1186 },
    { name: 'Jawa Timur', island: 'Jawa', pop: 41814.5, density: 870 },
    { name: 'Banten', island: 'Jawa', pop: 12431.4, density: 1329 },
    { name: 'Bali', island: 'Bali & Nusa Tenggara', pop: 4433.3, density: 793 },
    { name: 'Nusa Tenggara Barat', island: 'Bali & Nusa Tenggara', pop: 5646.0, density: 287 },
    { name: 'Nusa Tenggara Timur', island: 'Bali & Nusa Tenggara', pop: 5656.0, density: 122 },
    { name: 'Kalimantan Barat', island: 'Kalimantan', pop: 5695.5, density: null },
    { name: 'Kalimantan Tengah', island: 'Kalimantan', pop: 2809.7, density: null },
    { name: 'Kalimantan Selatan', island: 'Kalimantan', pop: 4273.4, density: 115 },
    { name: 'Kalimantan Timur', island: 'Kalimantan', pop: 4045.9, density: null },
    { name: 'Kalimantan Utara', island: 'Kalimantan', pop: 739.8, density: null },
    { name: 'Sulawesi Utara', island: 'Sulawesi', pop: 2701.8, density: 186 },
    { name: 'Sulawesi Tengah', island: 'Sulawesi', pop: 3121.8, density: null },
    { name: 'Sulawesi Selatan', island: 'Sulawesi', pop: 9463.4, density: 209 },
    { name: 'Sulawesi Tenggara', island: 'Sulawesi', pop: 2793.1, density: 77 },
    { name: 'Gorontalo', island: 'Sulawesi', pop: 1227.8, density: 102 },
    { name: 'Sulawesi Barat', island: 'Sulawesi', pop: 1503.2, density: 91 },
    { name: 'Maluku', island: 'Maluku', pop: 1945.6, density: null },
    { name: 'Maluku Utara', island: 'Maluku', pop: 1355.6, density: null },
    { name: 'Papua Barat', island: 'Papua', pop: 578.7, density: null },
    { name: 'Papua', island: 'Papua', pop: 1060.6, density: null },
    { name: 'Papua Selatan', island: 'Papua', pop: 542.1, density: null },
    { name: 'Papua Tengah', island: 'Papua', pop: 1472.9, density: null },
    { name: 'Papua Pegunungan', island: 'Papua', pop: 1467.0, density: null },
    { name: 'Papua Barat Daya', island: 'Papua', pop: 627.1, density: null }
  ];

  // What was published, and when — shown on the home page and the data page.
  var RELEASES = [
    { text: 'Ekonomi 2024 tumbuh 5,03 persen (c-to-c)', source: 'BPS, Berita Resmi Statistik, Februari 2025' },
    { text: 'Penduduk 281,6 juta jiwa pada pertengahan 2024', source: 'BPS, Proyeksi Penduduk Interim 2020–2023' },
    { text: 'Inflasi 2024 sebesar 1,57 persen (y-on-y)', source: 'BPS, Berita Resmi Statistik, Januari 2025' },
    { text: 'Tingkat kemiskinan 8,57 persen pada 2024', source: 'BPS, Profil Kemiskinan, 2024' },
    { text: 'Ekspor 2024 mencapai US$264,7 miliar', source: 'BPS, Statistik Perdagangan Luar Negeri, 2025' },
    { text: 'PDB per kapita 2024 sebesar US$4.960,3', source: 'BPS, PDB per Kapita, 2024' }
  ];

  // Source catalogue for the Data & Metodologi page.
  var SOURCES = [
    { dataset: 'Jumlah penduduk 2015–2024', source: 'BPS — Proyeksi Penduduk & Sensus Penduduk 2020', years: '2015–2024', note: 'Estimasi pertengahan tahun; 2020 hasil sensus.' },
    { dataset: 'Penduduk menurut provinsi 2024', source: 'BPS — Proyeksi Penduduk Interim 2020–2023', years: '2024', note: '38 provinsi; jumlah dibulatkan ke ribuan.' },
    { dataset: 'PDB harga berlaku & pertumbuhan', source: 'BPS — Produk Domestik Bruto', years: '2015–2024', note: 'Atas dasar harga berlaku; pertumbuhan c-to-c.' },
    { dataset: 'PDB menurut lapangan usaha', source: 'BPS — PDB menurut Lapangan Usaha', years: '2024', note: 'Pangsa terhadap PDB harga berlaku.' },
    { dataset: 'PDB per kapita (US$)', source: 'Bank Dunia — World Development Indicators', years: '2015–2024', note: 'US$ berlaku; 2024 sesuai rilis BPS.' },
    { dataset: 'Inflasi (IHK)', source: 'BPS — Indeks Harga Konsumen', years: '2015–2024', note: 'Inflasi Desember year-on-year.' },
    { dataset: 'Pengangguran terbuka', source: 'BPS — Survei Angkatan Kerja Nasional (Sakernas)', years: '2015–2024', note: 'Keadaan Agustus tiap tahun.' },
    { dataset: 'Tingkat kemiskinan', source: 'BPS — Profil Kemiskinan', years: '2015–2024', note: 'Pengukuran September tiap tahun.' },
    { dataset: 'Ekspor & impor', source: 'BPS — Statistik Perdagangan Luar Negeri', years: '2015–2024', note: 'Nilai FOB ekspor, CIF impor, US$ miliar.' },
    { dataset: 'Struktur umur, rasio ketergantungan, harapan hidup', source: 'BPS — Proyeksi Penduduk & Indikator Kesejahteraan', years: '2024', note: 'Angka dibulatkan satu desimal.' }
  ];

  window.DATANUSA = {
    YEARS: YEARS,
    NATIONAL: NATIONAL,
    SECTORS_2024: SECTORS_2024,
    AGE_2024: AGE_2024,
    DEMOGRAPHY_2024: DEMOGRAPHY_2024,
    PROVINCES: PROVINCES,
    RELEASES: RELEASES,
    SOURCES: SOURCES
  };
})();
