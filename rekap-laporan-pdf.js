/* =====================================================
   REKAP PDF LAPORAN TERSIMPAN (Personel, Fasilitas, Log Book).
   Tombol "Rekap PDF" di halaman Laporan Tersimpan: satu berkas PDF berisi SEMUA laporan yang sedang tampil
   (mengikuti filter Dari, Sampai, Regu, Shift): sampul, daftar isi bernomor halaman, lalu tiap laporan
   persis seperti PDF per-laporan yang sudah ada (builder halaman masing-masing dipakai ulang).

   Cara kerja: tiap laporan dirender sendiri ke gambar per halaman (html2pdf/html2canvas), lalu semua halaman
   dirangkai ke satu berkas jsPDF. Dirender satu per satu supaya memori tidak membengkak (satu kanvas raksasa
   untuk puluhan laporan akan gagal). Bila laporan lebih dari BATAS_SATU_BERKAS, hasilnya dipecah menjadi
   beberapa berkas @ paling banyak PER_BERKAS laporan.
   ===================================================== */
(function (root) {
  'use strict';
  const AVS = root.AVS = root.AVS || {};
  const MARGIN = 10, INNER_W = 190, INNER_H = 277;          // A4 portrait, margin 10 mm (sama dgn PDF per-laporan)
  const BATAS_SATU_BERKAS = 62, PER_BERKAS = 31, BARIS_ISI = 36;
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (id) => document.getElementById(id);
  const tglObj = (iso) => { const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const tglPanjang = (iso) => { const d = tglObj(iso); return d ? `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}` : String(iso || ''); };
  const tglHari = (iso) => { const d = tglObj(iso); return d ? `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()].slice(0, 3)} ${d.getFullYear()}` : String(iso || ''); };
  const shiftNama = (s) => (/malam/i.test(s || '') ? 'Malam' : 'Pagi');
  const FONT = "Montserrat, Inter, Arial, sans-serif";

  let cfg = null, sibuk = false, batal = false;

  /* ---------- Daftar yang akan direkap: urut tanggal naik, Pagi sebelum Malam ---------- */
  function daftarRekap() {
    const list = (cfg && cfg.ambil ? cfg.ambil() : []).slice();
    return list.sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal)) || ((/malam/i.test(a.shift) ? 1 : 0) - (/malam/i.test(b.shift) ? 1 : 0)));
  }

  /* ---------- Tombol: jumlah di label, nonaktif bila rentang belum lengkap / tidak ada laporan ---------- */
  function segarkan() {
    const btn = $('btnRekapPdf'); if (!btn || !cfg) return;
    const mulai = $('fMulai').value, sampai = $('fSampai').value;
    const n = (mulai && sampai && mulai <= sampai) ? daftarRekap().length : 0;
    btn.textContent = n ? `⬇ Rekap PDF (${n} laporan)` : '⬇ Rekap PDF';
    btn.disabled = sibuk || !n;
    btn.title = !mulai || !sampai ? 'Pilih tanggal Dari dan Sampai dulu untuk mengaktifkan Rekap PDF.'
      : mulai > sampai ? 'Tanggal Dari lebih besar dari Sampai.'
      : !n ? 'Tidak ada laporan pada rentang ini.'
      : `Unduh satu PDF berisi ${n} laporan yang sedang tampil (${tglPanjang(mulai)} sampai ${tglPanjang(sampai)}).`;
  }

  /* ---------- Jendela progres ---------- */
  function bukaProgres(judul) {
    let el = $('rekapPdfOv');
    if (!el) {
      el = document.createElement('div'); el.id = 'rekapPdfOv';
      el.style.cssText = 'position:fixed;inset:0;background:rgba(16,36,61,.55);display:none;align-items:center;justify-content:center;z-index:9999;padding:16px';
      el.innerHTML = `<div style="background:#fff;color:#10243D;border-radius:14px;max-width:440px;width:100%;padding:18px 20px;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:${FONT}">
<div id="rpJudul" style="font-weight:800;font-size:14px;margin-bottom:10px"></div>
<div style="height:10px;background:#EEF1F6;border-radius:99px;overflow:hidden;border:1px solid #DDE3EC"><i id="rpBar" style="display:block;height:100%;width:0;background:#157A82;transition:width .2s"></i></div>
<div id="rpTeks" style="font-size:12px;color:#5D6B80;margin-top:8px;min-height:18px"></div>
<div style="font-size:11.5px;color:#8A5A0C;margin-top:6px">Jangan tutup atau pindah halaman sampai berkas terunduh.</div>
<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button type="button" id="rpBatal" style="height:32px;padding:0 14px;border-radius:8px;border:1px solid #D7DEE8;background:#fff;font:800 12px ${FONT};cursor:pointer;color:#10243D">Batalkan</button><button type="button" id="rpTutup" style="display:none;height:32px;padding:0 14px;border-radius:8px;border:0;background:#157A82;color:#fff;font:800 12px ${FONT};cursor:pointer">Tutup</button></div></div>`;
      document.body.appendChild(el);
      $('rpBatal').onclick = () => { batal = true; $('rpTeks').textContent = 'Membatalkan…'; };
      $('rpTutup').onclick = () => { el.style.display = 'none'; };
    }
    $('rpJudul').textContent = judul; $('rpBar').style.width = '0'; $('rpTeks').textContent = ''; $('rpBatal').style.display = ''; $('rpTutup').style.display = 'none';
    el.style.display = 'flex';
  }
  const progres = (persen, teks) => { $('rpBar').style.width = Math.max(0, Math.min(100, persen)) + '%'; if (teks) $('rpTeks').textContent = teks; };
  function akhiriProgres(teks, galat) {
    $('rpBar').style.width = galat ? $('rpBar').style.width : '100%';
    $('rpTeks').innerHTML = teks; $('rpTeks').style.color = galat ? '#A82F24' : '#1F6B3E';
    $('rpBatal').style.display = 'none'; $('rpTutup').style.display = '';
  }

  /* ---------- Render satu elemen menjadi gambar per halaman (irisan sama seperti html2pdf) ---------- */
  async function halamanGambar(html, opt) {
    const wadah = $('pdfContent');
    wadah.innerHTML = html;
    await AVS.tungguFontSiap();
    await new Promise((res) => requestAnimationFrame(() => setTimeout(res, 40)));
    const canvas = await root.html2pdf().set(opt).from(wadah).toCanvas().get('canvas');
    const W = canvas.width, ph = Math.floor(W * INNER_H / INNER_W), n = Math.max(1, Math.ceil(canvas.height / ph)), hasil = [];
    for (let i = 0; i < n; i++) {
      const h = (i === n - 1 && canvas.height % ph !== 0) ? canvas.height % ph : ph;
      const c = document.createElement('canvas'); c.width = W; c.height = h;
      const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, h); ctx.drawImage(canvas, 0, i * ph, W, h, 0, 0, W, h);
      hasil.push({ data: c.toDataURL('image/jpeg', 0.8), mm: h * INNER_W / W });
    }
    canvas.width = canvas.height = 0;
    wadah.innerHTML = '';
    return hasil;
  }

  /* ---------- Sampul dan daftar isi ---------- */
  function filterTeks() {
    const r = $('fRegu') ? $('fRegu').value : 'all', s = $('fShift') ? $('fShift').value : 'all';
    return `Regu: ${r === 'all' ? 'Semua' : esc(r)} &nbsp;·&nbsp; Shift: ${s === 'all' ? 'Semua' : s === 'P' ? 'Pagi' : 'Malam'}`;
  }
  function htmlSampul(info) {
    return `<div style="font-family:${FONT};color:#10243D;height:270mm;display:flex;flex-direction:column;justify-content:center;padding:0 12mm;box-sizing:border-box">
<div style="letter-spacing:.35em;font-weight:800;font-size:12pt;color:#157A82">KAPUAS SUPADIO</div>
<div style="font-size:26pt;font-weight:800;line-height:1.15;margin:8mm 0 3mm">REKAP ${esc(cfg.judul.toUpperCase())}</div>
<div style="font-size:13pt;color:#5D6B80">Sistem Pelaporan AVSEC Bandara Supadio</div>
<div style="margin-top:14mm;border:1px solid #C9D2DE;border-radius:8px;padding:7mm 8mm;font-size:11pt;line-height:1.8">
<div><span style="color:#8A94A6;font-size:9pt;text-transform:uppercase;letter-spacing:.08em">Periode</span><br><b>${esc(tglPanjang(info.mulai))} &ndash; ${esc(tglPanjang(info.sampai))}</b></div>
<div style="margin-top:3mm"><span style="color:#8A94A6;font-size:9pt;text-transform:uppercase;letter-spacing:.08em">Jumlah laporan</span><br><b>${info.n}</b>${info.bagian > 1 ? ` &nbsp;(bagian ${info.idx} dari ${info.bagian}; seluruhnya ${info.total} laporan)` : ''}</div>
<div style="margin-top:3mm"><span style="color:#8A94A6;font-size:9pt;text-transform:uppercase;letter-spacing:.08em">Filter</span><br><b>${filterTeks()}</b></div>
</div>
<div style="margin-top:auto;font-size:9pt;color:#8A94A6">Dicetak ${esc(info.cetak)}</div></div>`;
  }
  function htmlIsi(baris, mulaiNo, hal, totalHal) {
    const th = 'text-align:left;padding:5px 6px;background:#10243D;color:#fff;font-size:9pt';
    const td = 'padding:4px 6px;border-bottom:1px solid #DDE3EC;font-size:9.5pt';
    return `<div style="font-family:${FONT};color:#10243D;height:270mm;box-sizing:border-box;padding:0 3mm">
<div style="font-size:15pt;font-weight:800;margin-bottom:4mm">Daftar Isi${totalHal > 1 ? ` <span style="font-size:10pt;color:#8A94A6;font-weight:600">(${hal}/${totalHal})</span>` : ''}</div>
<table style="width:100%;border-collapse:collapse"><tr><th style="${th};width:9%">No</th><th style="${th}">Tanggal</th><th style="${th};width:16%">Shift</th><th style="${th};width:22%">Regu</th><th style="${th};width:13%;text-align:right">Hal</th></tr>
${baris.map((b, i) => `<tr><td style="${td}">${mulaiNo + i}</td><td style="${td}">${esc(tglHari(b.r.tanggal))}</td><td style="${td}">${shiftNama(b.r.shift)}</td><td style="${td}">${esc(b.r.regu)}</td><td style="${td};text-align:right">${b.hal}</td></tr>`).join('')}</table></div>`;
  }

  /* ---------- Satu berkas PDF dari sekelompok laporan ---------- */
  async function buatBerkas(kelompok, info, nomorLaporanAwal, opt, namaBerkas, kemajuan) {
    const cetak = info.cetak;
    // 1) render tiap laporan jadi irisan halaman
    const hasil = [];
    for (let i = 0; i < kelompok.length; i++) {
      if (batal) return null;
      const r = kelompok[i];
      kemajuan(i, `Membuat PDF laporan ${nomorLaporanAwal + i} dari ${info.total} (${tglPanjang(r.tanggal)} ${shiftNama(r.shift)})…`);
      hasil.push({ r, halaman: await halamanGambar(cfg.htmlUntuk(r, cetak), opt) });
      await new Promise((res) => setTimeout(res, 0));
    }
    if (batal) return null;
    // 2) hitung nomor halaman: sampul = 1, daftar isi = berikutnya, lalu laporan
    const jmlIsi = Math.max(1, Math.ceil(hasil.length / BARIS_ISI));
    let hal = 2 + jmlIsi; const baris = hasil.map((h) => { const b = { r: h.r, hal }; hal += h.halaman.length; return b; });
    const totalHal = hal - 1;
    // 3) sampul lewat pipeline html2pdf penuh (menghasilkan objek jsPDF), halaman lain ditambahkan sebagai gambar
    kemajuan(kelompok.length, 'Menyusun sampul dan daftar isi…');
    $('pdfContent').innerHTML = htmlSampul(Object.assign({}, info, { n: hasil.length }));
    await AVS.tungguFontSiap();
    const pdf = await root.html2pdf().set(opt).from($('pdfContent')).toPdf().get('pdf');
    $('pdfContent').innerHTML = '';
    for (let p = 0; p < jmlIsi; p++) {
      const potong = baris.slice(p * BARIS_ISI, (p + 1) * BARIS_ISI);
      const g = (await halamanGambar(htmlIsi(potong, p * BARIS_ISI + nomorLaporanAwal, p + 1, jmlIsi), opt))[0];
      pdf.addPage(); pdf.addImage(g.data, 'JPEG', MARGIN, MARGIN, INNER_W, g.mm);
    }
    hasil.forEach((h) => h.halaman.forEach((g) => { pdf.addPage(); pdf.addImage(g.data, 'JPEG', MARGIN, MARGIN, INNER_W, g.mm); }));
    // 4) nomor halaman
    const jml = pdf.internal.getNumberOfPages();
    for (let p = 1; p <= jml; p++) { pdf.setPage(p); pdf.setFontSize(8); pdf.setTextColor(138, 148, 166); pdf.text(`KAPUAS Supadio  |  Halaman ${p} dari ${jml}`, 105, 292, { align: 'center' }); }
    pdf.save(namaBerkas);
    return jml;
  }

  async function unduh() {
    if (sibuk || !cfg) return;
    if (typeof root.html2pdf === 'undefined') { cfg.toast('Pustaka PDF (lib/html2pdf.bundle.min.js) tidak termuat.', 'err'); return; }
    const mulai = $('fMulai').value, sampai = $('fSampai').value;
    if (!mulai || !sampai || mulai > sampai) { cfg.toast('Pilih tanggal Dari dan Sampai yang benar dulu.', 'err'); return; }
    const semua = daftarRekap(); if (!semua.length) { cfg.toast('Tidak ada laporan pada rentang ini.', 'err'); return; }
    sibuk = true; batal = false; segarkan();
    const cetak = new Date().toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const bagian = semua.length > BATAS_SATU_BERKAS ? Math.ceil(semua.length / PER_BERKAS) : 1;
    const opt = { margin: MARGIN, image: { type: 'jpeg', quality: 0.8 }, html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }, pagebreak: { mode: ['css'], avoid: cfg.hindariPotong } };
    bukaProgres(`Rekap ${cfg.judul}: ${semua.length} laporan${bagian > 1 ? ` (${bagian} berkas)` : ''}`);
    const t0 = Date.now(); let terunduh = 0, halamanTotal = 0, galat = null;
    try {
      for (let b = 0; b < bagian && !batal; b++) {
        const kel = bagian > 1 ? semua.slice(b * PER_BERKAS, (b + 1) * PER_BERKAS) : semua, awal = bagian > 1 ? b * PER_BERKAS + 1 : 1;
        const nama = `${cfg.file}_${mulai}_sd_${sampai}${bagian > 1 ? `_bagian-${b + 1}-dari-${bagian}` : ''}.pdf`;
        const info = { mulai, sampai, total: semua.length, bagian, idx: b + 1, cetak };
        const jml = await buatBerkas(kel, info, awal, opt, nama, (i, teks) => progres(((b * PER_BERKAS + i) / semua.length) * 100, teks));
        if (jml) { terunduh++; halamanTotal += jml; }
      }
    } catch (e) { console.error(e); galat = e; }
    sibuk = false; segarkan();
    const dtk = Math.round((Date.now() - t0) / 1000);
    if (galat) akhiriProgres(`Gagal membuat rekap: ${esc((galat && galat.message) || galat)}. Coba rentang yang lebih pendek.`, true);
    else if (batal) akhiriProgres('Dibatalkan.', true);
    else akhiriProgres(`Selesai: ${terunduh} berkas, ${halamanTotal} halaman, ${dtk} detik.${bagian > 1 ? ' Bila peramban menanyakan izin unduhan ganda, pilih Izinkan.' : ''}`, false);
  }

  AVS.rekapPdf = {
    /* cfg: { judul, file, ambil():[laporan terfilter], htmlUntuk(r, cetak):html, hindariPotong:[...], toast(msg,tipe) } */
    pasang(c) { cfg = c; const b = $('btnRekapPdf'); if (b) b.onclick = unduh; segarkan(); },
    segarkan, daftarRekap
  };
})(typeof window !== 'undefined' ? window : globalThis);
