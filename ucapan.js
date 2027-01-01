/* =====================================================
   UCAPAN HARI BESAR (pop up di Beranda).
   Tampil pada tanggal yang terdaftar di UCAPAN di bawah, SETIAP KALI pengguna selesai mengetik password dan masuk (penanda 'avsUcapanBaru' dari akses.js).
   Muat ulang halaman tanpa login baru tidak memunculkannya lagi.
   Tanggal dibaca dari jam perangkat (waktu setempat). Di luar tanggal itu tidak ada yang tampil.
   Menambah ucapan baru: tambah satu baris di UCAPAN (tanggal "YYYY-MM-DD", judul, pesan).
   ===================================================== */
(function (root) {
  'use strict';
  const UCAPAN = [
    {
      tanggal: '2027-01-01',
      judul: 'Selamat Tahun Baru 2027',
      pesan: 'Setahun penuh kita lewati bersama, dari shift pagi sampai malam, dengan kekompakan yang membuat setiap tugas berjalan lancar. Mari melangkah ke tahun 2027 dengan semangat baru, tetap kompak, saling menjaga, dan semoga kita semua selalu sehat dan selamat dalam bertugas.'
    }
  ];
  const pad = (n) => String(n).padStart(2, '0');
  const hariIni = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const barusajaLogin = () => { try { return sessionStorage.getItem('avsUcapanBaru') === '1'; } catch (e) { return false; } };
  const hapusPenanda = () => { try { sessionStorage.removeItem('avsUcapanBaru'); } catch (e) { /* abaikan */ } };

  function tampilkan(u) {
    if (document.getElementById('ucapanOv')) return;
    const gerak = !(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const el = document.createElement('div');
    el.id = 'ucapanOv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'ucapanJudul');
    el.style.cssText = 'position:fixed;inset:0;background:rgba(10,22,40,.62);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;font-family:Montserrat,Inter,Arial,sans-serif' + (gerak ? ';animation:ucapanMasuk .35s ease-out' : '');
    el.innerHTML = `<style>@keyframes ucapanMasuk{from{opacity:0}to{opacity:1}}@keyframes ucapanNaik{from{transform:translateY(14px);opacity:0}to{transform:none;opacity:1}}</style>
<div style="background:#fff;color:#10243D;border-radius:18px;max-width:460px;width:100%;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.4);text-align:center${gerak ? ';animation:ucapanNaik .45s ease-out' : ''}">
<div style="background:linear-gradient(135deg,#10243D 0%,#1D3A5C 60%,#157A82 100%);padding:22px 20px 18px">
<img src="Logo/AVS-512.png" alt="Logo Kapuas Supadio" style="width:104px;height:104px;object-fit:contain;background:#fff;border-radius:16px;padding:6px">
<div style="letter-spacing:.35em;font-weight:800;font-size:10px;color:#A9BBD4;margin-top:12px">KAPUAS SUPADIO</div>
</div>
<div style="padding:20px 24px 22px">
<h2 id="ucapanJudul" style="margin:0 0 10px;font-size:22px;line-height:1.25;font-weight:800">${esc(u.judul)}</h2>
<p style="margin:0 0 18px;font-size:13.5px;line-height:1.6;color:#41536B;font-weight:500">${esc(u.pesan)}</p>
<button type="button" id="ucapanTutup" style="height:40px;padding:0 28px;border:0;border-radius:10px;background:#157A82;color:#fff;font:800 13px Montserrat,Inter,Arial,sans-serif;cursor:pointer">Terima kasih</button>
</div></div>`;
    document.body.appendChild(el);
    const tutup = () => { el.remove(); document.removeEventListener('keydown', tekan); };
    const tekan = (e) => { if (e.key === 'Escape') tutup(); };
    el.querySelector('#ucapanTutup').onclick = tutup;
    el.addEventListener('click', (e) => { if (e.target === el) tutup(); });
    document.addEventListener('keydown', tekan);
    el.querySelector('#ucapanTutup').focus();
  }

  function mulai() {
    const u = UCAPAN.find((x) => x.tanggal === hariIni());
    if (!u) return;
    // Cek tiap 0,5 detik: begitu ada penanda "baru login", pengguna sudah masuk, dan layar masuk sudah hilang -> tampilkan lalu hapus penanda.
    // Pemeriksaan hanya berjalan pada tanggal ucapan, jadi tidak membebani hari lain.
    setInterval(() => {
      if (!barusajaLogin()) return;
      const masuk = typeof root.AVS_PERAN === 'function' && root.AVS_PERAN() && !document.getElementById('gerbangPin');
      if (!masuk) return;
      hapusPenanda(); tampilkan(u);
    }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
  root.AVS_ucapan = { tampilkan, UCAPAN };
})(typeof window !== 'undefined' ? window : globalThis);
