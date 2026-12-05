/* =====================================================
   BERANDA (Tahap 3): "Rekap Laporan" — panduan serah-terima shift.
   Ketidakhadiran personel SELALU dihitung per orang per hari (Tahap 0.1
   — tidak ada lagi toggle mode). "Lihat Semua Rekap" sengaja nonaktif
   (placeholder) sampai Tahap 4 (rekap.html) selesai — lihat
   RENCANA-PENGEMBANGAN.md untuk alasannya.
   ===================================================== */
(function () {
  'use strict';
  const D = window.AVS_DATA, A = window.AVS, E = A.esc, IC = A.IC, svg = A.svg;
  const $ = (id) => document.getElementById(id);
  const HARI_INI = new Date();
  const WARNA_ALASAN = { 'Cuti Tahunan': '#157A82', 'Sakit': '#C93B2E', 'Izin': '#D98A22', 'Dinas Luar': '#1D3A5C', 'Cuti Alasan Penting': '#4F8A3D', 'Cuti Melahirkan': '#8E5BA8', 'Tanpa Keterangan': '#7A8496', 'Lainnya': '#B9C4D6' };
  const BULAN_PENDEK = A.BULAN_PENDEK, BULAN = A.BULAN;

  let personel = [], fasilitas = [], logbook = [], kejadian = [];
  let bulanTerpilih = { y: HARI_INI.getFullYear(), m: HARI_INI.getMonth() };
  let kepatuhanCache = { total: 0, personelBelum: 0, fasilitasBelum: 0, logbookBelum: 0, daftar: [] };
  let kejadianCache = { lk: { daftar: [] }, bast: { daftar: [] } }; // dipakai lagi oleh bukaKejadianPenuh/bukaBastPenuh
  const SVG_MATA = '<svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5C21.27 7.61 17 4.5 12 4.5zm0 12.5c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>';

  function toast(msg, tipe, ms) { const t = $('toast'); t.textContent = msg; t.className = 'show ' + (tipe || 'ok'); clearTimeout(toast.t); toast.t = setTimeout(() => { t.className = ''; }, ms || 4200); }

  /* =========================================================
     BAGIAN 1 — SHIFT SEBELUMNYA (3 kartu)
     ========================================================= */
  function cariAbsenShift(rec) {
    const out = [];
    (rec && rec.kategoriKekuatan || []).forEach((k) => (k.absen || []).forEach((p) => { if (p && String(p.nama || '').trim()) out.push({ nama: p.nama, alasan: p.alasan === 'Lainnya' ? (p.ket || 'Lainnya') : p.alasan, kategori: k.nama }); }));
    return out;
  }
  function inisial(nama) { const w = String(nama).trim().split(/\s+/); return ((w[0] || '')[0] || '') + ((w[1] || '')[0] || ''); }

  function kartuPersonelSb(sb) {
    const rec = (personel || []).find((r) => r.tanggal === sb.tanggal && r.shift === sb.shiftLabel);
    if (!rec) {
      return { sub: 'Belum ada laporan', html: `<div class="empty-shift"><div class="ic2">📭</div><div class="t1">Belum Dilaporkan</div><div class="t2">Laporan Personel untuk shift ${E(sb.shift)} (${E(sb.tanggal.split('-').reverse().join('/'))}) belum diisi.</div></div>` };
    }
    const absen = cariAbsenShift(rec);
    const sub = `Regu ${E(rec.regu)} • ${absen.length} dari ${(rec.kategoriKekuatan || []).reduce((a, k) => a + (parseInt(k.jml, 10) || 0), 0)} personel`;
    if (!absen.length) return { sub, html: '<div class="empty"><div style="font-size:24px;margin-bottom:6px">✅</div>Seluruh personel hadir<br>pada shift ini.</div>' };
    const rows = absen.slice(0, 6).map((p) => `<div class="prow"><div class="av">${E(inisial(p.nama))}</div><div><div class="nm">${E(p.nama)}</div><div class="al">${E(p.kategori)} • ${E(p.alasan)}</div></div></div>`).join('');
    return { sub, html: `<div class="plist">${rows}${absen.length > 6 ? `<div style="font-size:10.5px;color:#8A94A6;font-weight:600;padding-top:6px">+ ${absen.length - 6} lainnya</div>` : ''}</div>` };
  }

  function ringkasBermasalahFasilitas(rec) {
    const out = [];
    (rec.posFasilitas || []).forEach((p) => (p.items || []).forEach((it) => {
      if (it.bentuk === 'A' && (it.kondisi === 'Rusak' || it.status === 'Tidak Digunakan')) out.push({ nama: `${it.name} — ${it.keterangan || (it.kondisi === 'Rusak' ? 'Rusak' : 'Tidak Digunakan')}`, jenis: it.kondisi === 'Rusak' ? 'Rusak' : 'Tidak Digunakan', pos: A.namaPosFasilitasTerbaru(p.id, p.name) });
      if (it.bentuk === 'B' && (it.rusak || 0) > 0) out.push({ nama: `${it.name} (${it.rusak} unit)`, jenis: 'Rusak', pos: A.namaPosFasilitasTerbaru(p.id, p.name) });
    }));
    return out;
  }
  function kartuFasilitasSb(sb) {
    const rec = (fasilitas || []).find((r) => r.tanggal === sb.tanggal && r.shift === sb.shiftLabel);
    if (!rec) {
      return { sub: 'Belum ada laporan', html: `<div class="empty-shift"><div class="ic2">📭</div><div class="t1">Belum Dilaporkan</div><div class="t2">Laporan Fasilitas untuk shift ${E(sb.shift)} belum diisi.</div></div>` };
    }
    const b = ringkasBermasalahFasilitas(rec);
    const sub = `Regu ${E(rec.regu)} • ${b.length ? b.length + ' bermasalah' : 'Semua Baik'}`;
    if (!b.length) return { sub, html: '<div class="empty"><div style="font-size:24px;margin-bottom:6px">✅</div>Tidak ada masalah<br>dilaporkan.</div>' };
    const rows = b.slice(0, 6).map((x) => `<div class="prow"><div class="av" style="background:${x.jenis === 'Rusak' ? '#FBE9E7' : '#FCF1DF'};color:${x.jenis === 'Rusak' ? '#A82F24' : '#9A5F12'}">${x.jenis === 'Rusak' ? '✕' : '⏸'}</div><div><div class="nm">${E(x.nama)}</div><div class="al">${E(x.pos)}</div></div><span class="kat2" style="background:${x.jenis === 'Rusak' ? '#FBE9E7' : '#FCF1DF'};color:${x.jenis === 'Rusak' ? '#A82F24' : '#9A5F12'}">${E(x.jenis)}</span></div>`).join('');
    return { sub, html: `<div class="plist">${rows}${b.length > 6 ? `<div style="font-size:10.5px;color:#8A94A6;font-weight:600;padding-top:6px">+ ${b.length - 6} lainnya</div>` : ''}</div>` };
  }

  function kartuLogbookSb(sb) {
    const rec = (logbook || []).find((r) => r.tanggal === sb.tanggal && r.shift === sb.shiftLabel);
    if (!rec) {
      return { sub: 'Belum ada catatan', html: `<div class="empty-shift"><div class="ic2">📭</div><div class="t1">Belum Dilaporkan</div><div class="t2">Log Book untuk shift ${E(sb.shift)} belum diisi.</div></div>`, kelas: '' };
    }
    const isi = (rec.catatanSerahTerima || '').trim();
    // Catatan Kegiatan disembunyikan — hanya tampilkan Catatan Serah Terima
    const bagianST = isi ? `<p>${E(isi)}</p>` : '<p style="color:#B0894A;font-style:italic">(tidak ada catatan serah terima)</p>';
    return { sub: `Regu ${E(rec.regu)}`, html: `${isi ? '<div class="lb-tag2"><i></i>PERLU DITINDAKLANJUTI</div>' : ''}<div class="lb-note2">${bagianST}</div>`, kelas: 'lb-card2' };
  }

  function renderShiftSebelumnya() {
    const sb = D.shiftSebelumnya(HARI_INI);
    if (!sb) { $('shiftSbLabel').textContent = '—'; return; }
    $('shiftSbLabel').textContent = `${sb.shift} (${sb.shift === 'Pagi' ? '08:00–20:00' : '20:00–08:00'}), ${sb.tanggal.split('-').reverse().join('/')}${sb.tanggalAkhir !== sb.tanggal ? ' – ' + sb.tanggalAkhir.split('-').reverse().join('/') : ''}`;
    const p = kartuPersonelSb(sb), f = kartuFasilitasSb(sb), l = kartuLogbookSb(sb);
    $('rowShiftSb').innerHTML = `
<div class="dcard c4 rauto"><div class="h"><div><h3>Personel Tidak Hadir</h3><div class="sub">${p.sub}</div></div></div>${p.html}</div>
<div class="dcard c4 rauto"><div class="h"><div><h3>Fasilitas Bermasalah</h3><div class="sub">${f.sub}</div></div></div>${f.html}</div>
<div class="dcard c4 rauto ${l.kelas || ''}"><div class="h"><div><h3>📓 Catatan Serah Terima</h3><div class="sub">${l.sub}</div></div></div>${l.html}</div>`;
  }
  function salinTeks(teks) {
    navigator.clipboard.writeText(teks).then(() => toast('Teks pengingat disalin.')).catch(() => toast('Gagal menyalin teks.', 'err'));
  }

  /* =========================================================
     BAGIAN 2 — BULANAN (pengganti "Bulan Ini"): dipilih lewat pemilih bulan,
     bukan selalu bulan berjalan. 2 baris x 3 kartu, semua tinggi dinamis (rauto).
     ========================================================= */
  function monthISORange(y, m) {
    const pad2 = (n) => String(n).padStart(2, '0');
    const akhir = new Date(y, m + 1, 0).getDate();
    return { start: `${y}-${pad2(m + 1)}-01`, end: `${y}-${pad2(m + 1)}-${pad2(akhir)}` };
  }

  function grafikDonat(alasanList, unit) {
    if (!alasanList.length) return null;
    const tot = alasanList.reduce((a, b) => a + b.jumlah, 0), Ro = 56, ri = 37, cx = 62, cy = 62; let a0 = -Math.PI / 2, paths = '';
    if (alasanList.length === 1) paths = `<circle cx="${cx}" cy="${cy}" r="${(Ro + ri) / 2}" fill="none" stroke="${WARNA_ALASAN[alasanList[0].nama] || '#B9C4D6'}" stroke-width="${Ro - ri}"/>`;
    else alasanList.forEach((d) => {
      const ang = (d.jumlah / tot) * Math.PI * 2, a1 = a0 + ang - 0.025, lg = (a1 - a0) > Math.PI ? 1 : 0;
      const p = (rad, an) => [cx + rad * Math.cos(an), cy + rad * Math.sin(an)];
      const [x0, y0] = p(Ro, a0), [x1, y1] = p(Ro, a1), [x2, y2] = p(ri, a1), [x3, y3] = p(ri, a0);
      paths += `<path d="M${x0} ${y0} A${Ro} ${Ro} 0 ${lg} 1 ${x1} ${y1} L${x2} ${y2} A${ri} ${ri} 0 ${lg} 0 ${x3} ${y3}Z" fill="${WARNA_ALASAN[d.nama] || '#B9C4D6'}"/>`; a0 += ang;
    });
    const svgD = `<svg width="124" height="124" viewBox="0 0 124 124">${paths}<text x="62" y="63" text-anchor="middle" font-size="24" font-weight="800" fill="#10243D">${tot}</text><text x="62" y="78" text-anchor="middle" font-size="10" font-weight="700" fill="#5C6675">${unit}</text></svg>`;
    const leg = alasanList.map((d) => `<div><i style="background:${WARNA_ALASAN[d.nama] || '#B9C4D6'}"></i>${E(d.nama)}<b>${d.jumlah}</b><u>${Math.round(d.jumlah / tot * 100)}%</u></div>`).join('');
    return `<div class="donutwrap">${svgD}<div class="dl">${leg}</div></div>`;
  }

  // Grafik batang horizontal satu seri (satu warna tetap) -- nama personel di sumbu Y,
  // jumlah hari tidak hadir di sumbu X. Tinggi SVG mengikuti jumlah baris (dynamic height).
  function grafikBatangNama(items, warna) {
    // Tebal batang (9px, rx 5) disamakan dengan .kr-track di kartu "Shift Belum Lengkap" (beranda.css).
    const w = 420, rh = 28, tebal = 9, gap = 10, laby = 108, mx = Math.max(...items.map((x) => x.jumlah)) || 1;
    const potong = (s) => s.length > 15 ? s.slice(0, 14) + '…' : s;
    const h = items.length * (rh + gap) - gap;
    let s = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto">`;
    items.forEach((it, i) => {
      const y = i * (rh + gap) + (rh - tebal) / 2, bw = (it.jumlah / mx) * (w - laby - 34);
      s += `<text x="0" y="${i * (rh + gap) + rh / 2 + 4}" font-size="11.5" font-weight="700" fill="#1A2233"><title>${E(it.nama)}</title>${E(potong(it.nama))}</text>`;
      s += `<rect x="${laby}" y="${y}" width="${w - laby - 34}" height="${tebal}" rx="5" fill="#EAEFF5"/>`;
      s += `<rect x="${laby}" y="${y}" width="${Math.max(bw, 3)}" height="${tebal}" rx="5" fill="${warna}"/>`;
      s += `<text x="${w - 2}" y="${i * (rh + gap) + rh / 2 + 4}" text-anchor="end" font-size="12.5" font-weight="800" fill="${warna}">${it.jumlah}</text>`;
    });
    return s + '</svg>';
  }

  function tabelFasilitasRingkas(top) {
    if (!top.length) return '<div class="empty">Belum ada masalah fasilitas<br>dilaporkan bulan ini.</div>';
    return `<table class="tp"><thead><tr><th>#</th><th>Item</th><th>Pos</th><th>Kali</th></tr></thead><tbody>${top.map((x, i) => `<tr><td class="rk">${i + 1}</td><td class="nm">${E(x.item)}</td><td>${E(x.pos)}</td><td><b>${x.jumlah}</b></td></tr>`).join('')}</tbody></table>`;
  }

  function daftarKejadianLK(daftar, limit) {
    if (!daftar.length) return '<div class="empty">Belum ada laporan kejadian<br>pada bulan ini.</div>';
    return `<div class="evlist">${daftar.slice(0, limit || 5).map((x) => { const t = x.tanggal.split('-'); return `<a class="ev evmain" href="kejadian.html#ubah=${encodeURIComponent(x.id)}" title="Buka laporan"><div class="dt"><b>${t[2]}</b><span>${BULAN_PENDEK[+t[1] - 1].toUpperCase()}</span></div><div class="tx"><b>${E(x.judul)}</b><span>${E(x.lokasiKejadian || '-')}</span></div></a>`; }).join('')}</div>`;
  }
  function daftarBAST(daftar, limit) {
    if (!daftar.length) return '<div class="empty">Belum ada BAST<br>pada bulan ini.</div>';
    return `<div class="evlist">${daftar.slice(0, limit || 5).map((x) => { const t = x.tanggal.split('-'); return `<a class="ev bast evmain" href="kejadian.html#ubah=${encodeURIComponent(x.id)}" title="Buka laporan"><div class="dt"><b>${t[2]}</b><span>${BULAN_PENDEK[+t[1] - 1].toUpperCase()}</span></div><div class="tx"><b>${E(x.pihakSatu || '-')} → ${E(x.pihakDua || '-')}</b><span>${E(x.nomorBast || '-')}</span></div></a>`; }).join('')}</div>`;
  }

  // Kartu "Kepatuhan Grup" -- porting PERSIS dari widget sejenis di rekap.js (cincinKepatuhan/
  // grafikKepatuhanPerGrup/reguBertugasJadwal), bukan bikin cara hitung baru. Regu tiap shift
  // dipetakan dari Jadwal Dinas yang sudah diunggah (localStorage['savedJadwalDinas']), BUKAN
  // dari field `regu` di laporan -- lebih akurat krn memakai roster piket sungguhan, bukan
  // sekadar laporan yang kebetulan ada. Shift yang bulan jadwalnya belum diunggah dihitung
  // terpisah sbg "tak terpetakan", tidak masuk grup manapun (lihat cincinKepatuhan: ditandai
  // "-" abu-abu, bukan 0%, supaya tidak disalahartikan sbg "sama sekali tidak patuh").
  const WARNA_GRUP = { A: '#2a78d6', B: '#eb6834', C: '#1baf7a', D: '#eda100' };
  function reguBertugasJadwal(tanggalISO, shiftLabel) {
    const kode = shiftLabel === 'Pagi' ? 'P' : shiftLabel === 'Malam' ? 'M' : null;
    if (!kode) return null;
    let semua; try { semua = JSON.parse(localStorage.getItem('savedJadwalDinas') || '{}'); } catch (e) { return null; }
    const data = semua[tanggalISO.slice(0, 7)]; if (!data || !data.units) return null;
    const unit = data.units.find((u) => u.punyaGrup && /ORGANIK/i.test(u.nama)) || data.units.find((u) => u.punyaGrup);
    if (!unit) return null;
    const PETA = { ALPHA: 'A', BRAVO: 'B', CHARLIE: 'C', DELTA: 'D' };
    for (const g of unit.grup) {
      if (!g.orang.length) continue;
      const cnt = {};
      g.orang.forEach((o) => { const k = (o.jadwal && o.jadwal[tanggalISO]) || '-'; cnt[k] = (cnt[k] || 0) + 1; });
      const kodeUtama = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
      if (kodeUtama === kode) { const nama = String(g.nama || '').toUpperCase(); return PETA[nama] || nama.slice(0, 1) || null; }
    }
    return null;
  }
  function cincinKepatuhan(grup, pct, warna, adaData) {
    const R = 30, lebar = 8, cx = 36, cy = 36, keliling = 2 * Math.PI * R;
    const dash = adaData ? Math.max(0, Math.min(1, pct / 100)) * keliling : 0;
    return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:0;height:100%;width:100%">
<div style="flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center">
<svg viewBox="0 0 72 72" style="width:auto;height:auto;max-width:78px;max-height:78px;display:block">
<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#E9EDF4" stroke-width="${lebar}"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${warna}" stroke-width="${lebar}" stroke-linecap="round" stroke-dasharray="${dash} ${keliling}" transform="rotate(-90 ${cx} ${cy})"/>
<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="#10243D">${adaData ? pct + '%' : '-'}</text>
</svg>
</div>
<div style="font-size:11px;font-weight:700;color:#1A2233;display:flex;align-items:center;gap:5px;white-space:nowrap;flex:none"><i style="width:8px;height:8px;border-radius:2px;background:${warna};flex:none"></i>Grup ${E(grup)}</div>
</div>`;
  }
  function grafikKepatuhanPerGrup(totalPerGrup, belumPerGrup, takTerpetakan) {
    const cincin = D.REGU.map((g) => {
      const total = totalPerGrup[g], blm = belumPerGrup[g], adaData = total > 0;
      const pct = adaData ? Math.round((total - blm) / total * 100) : 0;
      return cincinKepatuhan(g, pct, WARNA_GRUP[g], adaData);
    }).join('');
    const catatanTak = takTerpetakan > 0 ? `<div style="font-size:10px;color:#8A94A6;font-weight:600;text-align:center;flex:none">${takTerpetakan} shift belum lengkap regu-nya tak terpetakan</div>` : '';
    return `<div style="display:flex;flex-direction:column;flex:1;min-height:0;gap:8px">
<div style="flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:6px 8px">${cincin}</div>
${catatanTak}
</div>`;
  }
  function renderKepatuhanGrup(r) {
    if (!r.total) return '<div class="empty">Belum ada shift yang jatuh tempo<br>pada bulan ini.</div>';
    const belumPerGrup = { A: 0, B: 0, C: 0, D: 0 }, totalPerGrup = { A: 0, B: 0, C: 0, D: 0 };
    let takTerpetakan = 0;
    r.daftar.forEach((x) => { if (belumPerGrup[x.regu] !== undefined) belumPerGrup[x.regu]++; else takTerpetakan++; });
    r.semuaShift.forEach((x) => { if (totalPerGrup[x.regu] !== undefined) totalPerGrup[x.regu]++; });
    return grafikKepatuhanPerGrup(totalPerGrup, belumPerGrup, takTerpetakan);
  }

  function tabelKepatuhanPenuh(daftar) {
    if (!daftar.length) return '<div class="empty">Semua shift pada bulan ini<br>sudah lengkap dilaporkan.</div>';
    const tagW = (j) => j === 'Personel' ? ['#E6ECF4', '#1D3A5C'] : j === 'Fasilitas' ? ['#FCF1DF', '#9A5F12'] : ['#FBE9E7', '#A82F24'];
    const trs = daftar.map((x) => { const t = x.tanggal.split('-'); return `<tr><td class="nm">${t[2]}/${t[1]}</td><td>${E(x.shift)}</td><td>${x.kurang.map((j) => { const c = tagW(j); return `<span class="tag" style="background:${c[0]};color:${c[1]};margin-right:4px">${E(j)}</span>`; }).join('')}</td></tr>`; }).join('');
    return `<table class="tp"><thead><tr><th>Tanggal</th><th>Shift</th><th>Belum Diisi</th></tr></thead><tbody>${trs}</tbody></table>`;
  }

  function renderBulanan() {
    const { y, m } = bulanTerpilih, { start, end } = monthISORange(y, m);
    const p = D.statPersonel(personel, y, m, 'all', HARI_INI, 'orang-hari');   // Tahap 0.1: selalu per-hari
    const f = D.statFasilitas(fasilitas, y, m);
    const kj = kejadianCache = D.statKejadianRentang(kejadian, start, end);
    kepatuhanCache = D.kepatuhanRentang(personel, fasilitas, logbook, start, end, HARI_INI);
    kepatuhanCache.daftar.forEach((x) => { x.regu = reguBertugasJadwal(x.tanggal, x.shift); });
    kepatuhanCache.semuaShift.forEach((x) => { x.regu = reguBertugasJadwal(x.tanggal, x.shift); });

    $('rowBulanan1').innerHTML = `
<div class="dcard c4 rauto"><div class="h"><div><h3>Ketidakhadiran Terbanyak</h3><div class="sub">${BULAN[m]} ${y} • per orang per hari</div></div></div>${p.top.length ? grafikBatangNama(p.top, '#C93B2E') : '<div class="empty">Belum ada data ketidakhadiran<br>pada bulan ini.</div>'}</div>
<div class="dcard c4 rauto"><div class="h"><div><h3>Alasan Ketidakhadiran</h3><div class="sub">Komposisi ${BULAN[m]} ${y}</div></div></div>${grafikDonat(p.alasan, 'hari') || '<div class="empty">Belum ada personel tidak hadir<br>pada bulan ini.</div>'}</div>
<div class="dcard c4 rauto"><div class="h"><div><h3>Fasilitas Sering Bermasalah</h3><div class="sub">${f.laporan ? `dari ${f.laporan} laporan` : 'Belum ada laporan'}</div></div></div>${tabelFasilitasRingkas(f.top)}</div>`;

    $('rowBulanan2').innerHTML = `
<div class="dcard c4 rauto"><div class="h"><div><h3>Daftar Kejadian Terbaru</h3><div class="sub">5 terbaru • ${BULAN[m]} ${y}</div></div><button type="button" class="mata-btn" onclick="Beranda.bukaKejadianPenuh()" title="Lihat semua kejadian bulan ini">${SVG_MATA}</button></div>${daftarKejadianLK(kj.lk.daftar)}</div>
<div class="dcard c4 rauto"><div class="h"><div><h3>Daftar BAST Terbaru</h3><div class="sub">5 terbaru • ${BULAN[m]} ${y}</div></div><button type="button" class="mata-btn" onclick="Beranda.bukaBastPenuh()" title="Lihat semua BAST bulan ini">${SVG_MATA}</button></div>${daftarBAST(kj.bast.daftar)}</div>
<div class="dcard c4 rauto"><div class="h"><div><h3>Kepatuhan Grup</h3><div class="sub">${BULAN[m]} ${y} • per grup dihitung sendiri-sendiri</div></div><button type="button" class="mata-btn" onclick="Beranda.bukaKepatuhan()" title="Lihat shift belum lengkap">${SVG_MATA}</button></div>${renderKepatuhanGrup(kepatuhanCache)}</div>`;

    renderCatatan();
  }

  function renderCatatan() {
    const kosongData = !personel.length && !fasilitas.length && !logbook.length && !kejadian.length;
    $('noteBawah').innerHTML = kosongData
      ? `<div class="banner"><span>ℹ️</span><div><b>Belum ada laporan tersimpan.</b> Buat laporan Personel, Fasilitas, Log Book, atau Kejadian — Beranda akan terisi otomatis.</div><div class="go"><a href="laporan-personel.html">Laporan Personel</a><a href="fasilitas.html">Laporan Fasilitas</a><a href="logbook.html">Log Book</a><a href="kejadian.html">Laporan Kejadian</a></div></div>`
      : `Ketidakhadiran dihitung per orang per hari — satu orang yang tidak hadir di lebih dari satu shift pada hari yang sama dihitung satu kali (alasan diambil dari shift paling awal hari itu).`;
  }

  function bukaKepatuhan() {
    $('kepatuhanBody').innerHTML = tabelKepatuhanPenuh(kepatuhanCache.daftar);
    $('kepatuhanOverlay').style.display = 'flex';
  }
  function tutupKepatuhan() { $('kepatuhanOverlay').style.display = 'none'; }

  // Modal "Daftar Kejadian"/"Daftar BAST" (SEMUA laporan bulan terpilih, bukan cuma 5 teratas
  // spt pratinjau di kartu) -- dipicu tombol mata, pola identik dgn bukaKepatuhan() di atas.
  // .evlist-modal (beranda.css) membungkus daftar dgn kartu putih krn .ev/.evlist aslinya
  // didesain utk latar kartu putih (dcard), sedangkan modal-body berlatar gelap (--console-bg).
  function bukaKejadianPenuh() {
    $('kejadianPenuhTitle').textContent = `DAFTAR KEJADIAN — ${BULAN[bulanTerpilih.m].toUpperCase()} ${bulanTerpilih.y}`;
    $('kejadianPenuhBody').innerHTML = `<div class="evlist-modal">${daftarKejadianLK(kejadianCache.lk.daftar, Infinity)}</div>`;
    $('kejadianPenuhOverlay').style.display = 'flex';
  }
  function tutupKejadianPenuh() { $('kejadianPenuhOverlay').style.display = 'none'; }
  function bukaBastPenuh() {
    $('bastPenuhTitle').textContent = `DAFTAR BAST — ${BULAN[bulanTerpilih.m].toUpperCase()} ${bulanTerpilih.y}`;
    $('bastPenuhBody').innerHTML = `<div class="evlist-modal">${daftarBAST(kejadianCache.bast.daftar, Infinity)}</div>`;
    $('bastPenuhOverlay').style.display = 'flex';
  }
  function tutupBastPenuh() { $('bastPenuhOverlay').style.display = 'none'; }

  function pasangPemilihBulan() {
    A.pemilihBulan($('pilihBulanBulanan'), {
      get: () => bulanTerpilih,
      set: (y, m) => { if (y == null) return; bulanTerpilih = { y, m }; renderBulanan(); },
      maks: { y: HARI_INI.getFullYear(), m: HARI_INI.getMonth() },
      semua: false
    });
  }

  /* =========================================================
     BAGIAN 3 — LONCENG: hanya shift sebelumnya (maks 3 lencana)
     ========================================================= */
  let kosongCache = [];
  function hitungKosongBulanIni() {
    const sb = D.shiftSebelumnya(HARI_INI);
    if (!sb) { kosongCache = []; $('bellBadge').style.display = 'none'; return; }
    // Cek 3 jenis laporan untuk SHIFT SEBELUMNYA saja
    const adaP = !!(personel || []).find((r) => r.tanggal === sb.tanggal && r.shift === sb.shiftLabel);
    const adaF = !!(fasilitas || []).find((r) => r.tanggal === sb.tanggal && r.shift === sb.shiftLabel);
    const adaL = !!(logbook || []).find((r) => r.tanggal === sb.tanggal && r.shift === sb.shiftLabel);
    const kurang = [];
    if (!adaP) kurang.push('Personel');
    if (!adaF) kurang.push('Fasilitas');
    if (!adaL) kurang.push('Log Book');
    kosongCache = kurang.length ? [{ tanggal: sb.tanggal, hari: sb.shift, shift: sb.shift, shiftLabel: sb.shiftLabel, kurang }] : [];
    $('bellBadge').style.display = kurang.length ? 'flex' : 'none';
    $('bellBadge').textContent = kurang.length;
  }
  function tagJenis(j) { const cls = j === 'Personel' ? 'p' : j === 'Fasilitas' ? 'f' : 'l'; return `<span class="tag5 ${cls}">${E(j)} belum</span>`; }
  function bukaShiftKosong() {
    const sb = D.shiftSebelumnya(HARI_INI);
    const kurang = kosongCache.length ? kosongCache[0].kurang : [];
    const isi = kurang.length
      ? `<div class="kosong-list"><div class="kosong-row"><span class="kd"><b>${sb ? String(+sb.tanggal.slice(8,10)).padStart(2,'0') : '-'}</b><small>${sb ? BULAN_PENDEK[HARI_INI.getMonth()].toUpperCase() : ''}</small></span><span class="kt">${sb ? E(sb.shift) + ' (' + E(sb.tanggal.split('-').reverse().join('/')) + ')' : ''}</span><div class="tagwrap">${kurang.map(tagJenis).join('')}</div></div></div>`
      : '<div class="empty">Shift sebelumnya sudah lengkap dilaporkan (Personel, Fasilitas, Log Book).</div>';
    const sub = sb ? `Shift ${sb.shift}, ${sb.tanggal.split('-').reverse().join('/')} \u2022 ${kurang.length} jenis laporan belum diisi` : 'Tidak ada shift sebelumnya';
    $('kosongBody').innerHTML = `<div class="kosong-sub">${sub}</div>${isi}`;
    $('kosongOverlay').style.display = 'flex';
  }
  function tutupShiftKosong() { $('kosongOverlay').style.display = 'none'; }
  async function salinPengingatKosong() {
    const sb = D.shiftSebelumnya(HARI_INI);
    const kurang = kosongCache.length ? kosongCache[0].kurang : [];
    if (!kurang.length || !sb) { toast('Shift sebelumnya sudah lengkap dilaporkan.'); return; }
    const teks = `*LAPORAN BELUM LENGKAP*\n*AVSEC BANDARA SUPADIO*\n\nShift ${sb.shift}, ${sb.tanggal.split('-').reverse().join('/')}\n\nBelum diisi: ${kurang.join(', ')}\n\nMohon segera dilengkapi. Terima kasih.`;
    try { await navigator.clipboard.writeText(teks); toast('Teks pengingat disalin.'); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = teks; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      let oke = false; try { oke = document.execCommand('copy'); } catch (e2) { /* diabaikan */ } ta.remove();
      toast(oke ? 'Teks pengingat disalin.' : 'Gagal menyalin teks.', oke ? 'ok' : 'err');
    }
  }

  // Muat ulang Personel/Fasilitas/Log Book/Kejadian/BAST dari penyimpanan LOKAL, lalu -- kalau
  // sinkronisasi lintas perangkat aktif (lihat sync.js) -- gabung dgn salinan dari seluruh posko
  // di server, supaya Beranda yg dibuka Admin ikut menghitung laporan yg disimpan Posko di
  // komputer lain. Pola & alasan sama persis dgn rekap.js (muatData()) dan pantau-posko.html
  // (render()/pollRemote()): sekali saat halaman dibuka, bukan tiap ganti bulan -- pemilih bulan
  // cuma menyaring data yg sudah termuat.
  // PENTING (bug diperbaiki 2026-10-22): sebelumnya `kejadian` HANYA dibaca dari IndexedDB lokal
  // (D.bacaKejadian()) tanpa pernah digabung dgn salinan server spt 3 jenis lain -- jadi kartu
  // "Daftar Kejadian Terbaru"/"Daftar BAST Terbaru" di Beranda Admin selalu kosong kalau laporan
  // Kejadian/BAST itu dibuat di komputer LAIN (mis. Posko), meski sinkronisasi sudah aktif &
  // laporannya sudah ada di server -- Pantau Posko sudah benar krn sudah menggabung kejadian/
  // bast remote (lihat pantau-posko.html), Beranda belum. `kejadian` di sini berisi LK+BAST
  // tercampur (sama spt hasil D.bacaKejadian()), dipisah oleh D.statKejadianRentang via field
  // `jenis` -- jadi remote.kejadian & remote.bast digabung jadi satu sebelum di-gabung() dgn
  // salinan lokal (AVS_SYNC.gabung cuma mencocokkan by id, tidak peduli jenis).
  async function muatData() {
    personel = D.bacaPersonel(); fasilitas = D.bacaFasilitas(); logbook = D.bacaLogbook();
    const kejadianLokal = await D.bacaKejadian(); // IndexedDB, async -- LK + BAST tercampur
    kejadian = kejadianLokal;
    if (typeof AVS_SYNC !== 'undefined' && AVS_SYNC.aktif()) {
      const [rp, rf, rl, rk, rb] = await Promise.all([AVS_SYNC.ambilSemua('personel'), AVS_SYNC.ambilSemua('fasilitas'), AVS_SYNC.ambilSemua('logbook'), AVS_SYNC.ambilSemua('kejadian'), AVS_SYNC.ambilSemua('bast')]);
      personel = AVS_SYNC.gabung(personel, rp);
      fasilitas = AVS_SYNC.gabung(fasilitas, rf);
      logbook = AVS_SYNC.gabung(logbook, rl);
      kejadian = AVS_SYNC.gabung(kejadianLokal, rk.concat(rb));
    }
  }

  /* ---------- Mulai ---------- */
  async function mulai() {
    A.pasangKunci(); A.nav('beranda');
    personel = D.bacaPersonel();
    fasilitas = D.bacaFasilitas();
    logbook = D.bacaLogbook();
    pasangPemilihBulan();
    renderShiftSebelumnya(); renderBulanan(); hitungKosongBulanIni(); // tampil cepat dgn data lokal dulu, Kejadian/BAST menyusul
    await muatData(); // lengkapi Kejadian/BAST (IndexedDB) + tarik salinan dari posko lain (kalau sinkronisasi aktif)
    renderShiftSebelumnya(); renderBulanan(); hitungKosongBulanIni();
    // Tombol "Muat Ulang" khusus Admin -- Beranda cuma menarik data sinkronisasi SEKALI saat
    // halaman dimuat (tidak polling spt Pantau Posko), jadi Admin perlu cara menyegarkan
    // tanpa reload penuh halaman. Posko tidak melihat tombol ini (lihat RENCANA-PENGEMBANGAN.md).
    if (typeof AVS_PERAN === 'function' && AVS_PERAN() === 'admin') $('btnMuatUlang').style.display = '';
  }
  async function muatUlang() {
    const btn = $('btnMuatUlang'); if (btn.disabled) return;
    btn.disabled = true; btn.style.opacity = '.5';
    await muatData();
    renderShiftSebelumnya(); renderBulanan(); hitungKosongBulanIni();
    btn.disabled = false; btn.style.opacity = '';
    toast('Data diperbarui.');
  }

  window.Beranda = { bukaShiftKosong, tutupShiftKosong, salinPengingatKosong, salinTeks, bukaKepatuhan, tutupKepatuhan, bukaKejadianPenuh, tutupKejadianPenuh, bukaBastPenuh, tutupBastPenuh, muatUlang };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();

  // A1: pesan dari pengalihan akun Admin yang membuka halaman khusus Posko (lihat akses.js)
  try { const ps = sessionStorage.getItem('avsPesan'); if (ps) { sessionStorage.removeItem('avsPesan'); setTimeout(() => toast(ps, 'err', 6000), 400); } } catch (e) { /* abaikan */ }

  window.adaPerubahanBelumTersimpan = () => false;
  AVS.daftarSW();
})();
