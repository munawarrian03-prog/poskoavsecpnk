# Rencana Pengembangan — Sistem Pelaporan AVSEC Bandara Supadio

Berkas ini dirujuk dari banyak komentar di kode (`shell.js`, `data.js`, `beranda.js`,
`rekap.html`, `logbook.html`, dll) sebagai tempat catatan desain, keterbatasan yang
sudah diketahui, dan rencana perubahan — tapi belum pernah benar-benar ada di repo ini.
Dibuat sekarang sebagai titik awal, supaya rujukan-rujukan itu punya tempat yang nyata,
dan sebagai **inventaris perubahan** yang hidup untuk perubahan berikutnya.

Format tiap entri: **Status** (Direncanakan / Dikerjakan / Selesai), kapan dicatat,
masalah yang melatarinya, dan rencana perbaikannya — supaya sebelum sebuah perubahan
dikerjakan, sudah ada jejak diskusi & keputusannya di sini.

---

## Kategori RDO (LALIN) dinamai dari jam, bukan huruf kode — SELESAI 1 Jan 2027
Excel Januari 2027 (berkas ke-3) memutar kode LALIN dan membalik legenda: "P RDO = 20:00-08:00" dan "M RDO = 08:00-20:00" (dipastikan pengguna: Excel sudah benar).
Aplikasi menempatkan shift dari jam (benar), tetapi nama kategori dari huruf kode, sehingga tampil "IASS RDO MALAM 08:00-20:00" di Dinas Pagi dan "IASS RDO PAGI 20:00-08:00"
di Dinas Malam. Perbaikan (`jadwal-sumber.js`, cache sw v33): kode RDO dinormalkan dari jam mulai (<12:00 = "P RDO" -> IASS RDO PAGI; selain itu "M RDO" -> IASS RDO MALAM).
Uji: Januari 1 Jan Pagi "IASS RDO PAGI 08:00-20:00", Malam "IASS RDO MALAM 20:00-08:00"; berkas Januari sebelumnya (P RDO 07:00-19:00) tetap seperti semula; tidak ada
kategori baru/jam beda pada pembanding kategori.js. Label harian di Jadwal Dinas tetap memakai huruf kode Excel (mis. "RDO · M").

## Pop up ucapan Tahun Baru 2027 dan perbaikan tanggal "Shift Sebelumnya" — SELESAI 31 Des 2026
- `ucapan.js` (baru, dimuat di `index.html`; cache sw v30): pop up "Selamat Tahun Baru 2027" di Beranda pada **1 Januari 2027** (tanggal perangkat), **setiap kali** pengguna
  selesai mengetik password dan masuk (penanda `avsUcapanBaru` di sessionStorage dari akses.js; cache sw v31); muat ulang tanpa login baru tidak memunculkannya lagi;
  tutup dengan tombol, klik di luar, atau Esc. Di luar tanggal itu tidak tampil. Ucapan baru
  cukup menambah satu baris di daftar `UCAPAN`.
- Bug ditemukan saat menguji: label kartu "Shift Sebelumnya" di Beranda menulis tanggal akhir shift Malam dengan menambah 1 pada hari tanpa memperhitungkan akhir bulan
  (mis. "31/12/2026 – 32/12/2026", pada 30 hari-bulan "31/11"). Diperbaiki di `data.js` (`shiftSebelumnya`): kini "31/12/2026 – 01/01/2027". Terjadi tiap pergantian bulan.

## Halaman awal (gerbang masuk): istilah "PIN" menjadi "Password" — SELESAI 31 Des 2026
`akses.js` (cache sw v28). Layar masuk Posko/Admin kini bertulis "Masukkan Password untuk melanjutkan", placeholder "Password", pesan galat
"Password salah. Coba lagi."; kolom tidak lagi memakai papan angka (`inputmode="numeric"`) karena password cadangan memuat huruf. Nilai dan cara
kerja tidak berubah. Lanjutan (31 Des 2026, cache sw v29): menu akun Admin kini "Ganti Password", jendelanya "GANTI PASSWORD" dengan kolom "Password Posko Baru"/"Password Admin Baru", pesan galat dan
sukses ikut memakai kata password. Nama internal (fungsi, kunci penyimpanan `avsPinCache`, record server `pin`) sengaja TIDAK diubah agar data lama tetap terbaca.

## Excel Januari 2027: penyesuaian kode — SELESAI 31 Des 2026
Dianalisis dengan importer asli (62/62 shift terbentuk, tanpa galat). Perbaikan kode (cache sw v27):
- Kelompok **"ADM PAS"** (Excel Januari menulis tanpa "ID") kini ikut diabaikan (`jadwal-sumber.js`: GRUP_DIABAIKAN + 'ADMPAS'). Sebelumnya TITIN (OH, 19 hari)
  muncul sebagai kategori tanpa nama "IASS · OH 07:30-16:30" dan terhitung di jumlah personel. Kini 0 kategori tanpa nama, TITIN tercatat sebagai diabaikan.
- Nama **HIKMAH** dihapus dari kode atas permintaan pengguna: `personel.js` (daftar nama dan ALIAS_NAMA kini kosong) dan alias Rekap di `data.js`.
  Akibat: laporan lama yang memuat HIKMAH N / HIKMAH NURZAMAN tampil sebagai nama masing-masing di Rekap (tidak digabung lagi).
Temuan sisi Excel (bukan kode): legenda IASS kini memuat PS 06:00-18:00 (beres); NEW IASS PM dikoreksi pengguna menjadi 09:00-21:00 (berkas koreksi belum diuji);
kolom kedua legenda IASS (PP 05:00-17:00, P RDO 20:00-08:00, M RDO 08:00-20:00) berbeda dari kolom pertama dan tidak dipakai aplikasi. Kode CT hanya milik
kelompok ADM (HESTIN M) sehingga tak berpengaruh. Jam IASS PP berubah menjadi 10:00-22:00 (otomatis mengikuti Excel).

## PDF dan WhatsApp Laporan Personel dinas Malam: keterangan hari pada Jam Dinas — SELESAI 27 Des 2026
`personel-pdf.js`, `laporan-personel.html` (cache sw v25). Personel dinas Malam bertanda "masuk esok, sebelum 08:00" diberi keterangan
"masuk <tgl+1>" (mis. "masuk 3 Nov"), dan yang bertanda "pulang HH:MM" (dinas pagi pulang lewat 20:00) diberi "masuk <tgl>" (mis.
"masuk 2 Nov"); tanpa koma. Personel malam biasa dan laporan tanpa tanda tidak diberi keterangan (tampilan lama).
- PDF, tabel Penempatan: kolom "Keterangan" terpisah di kanan Jam Dinas, tanpa garis tegak; muncul hanya bila ada yang bertanda.
- PDF, tabel Kekuatan: keterangan di kanan jam kategori dipisah garis tegak, hanya bila SEMUA nama kategori bertanda sama.
- WhatsApp (variasi A): Kekuatan "IASS PP (05:00 - 17:00) WIB | masuk 3 Nov"; Penempatan "2. SYARIF MULYANSYAH (05:00–17:00 | masuk 3 Nov)".
  Kata/format diambil dari fungsi yang sama dengan PDF (`AVS_ketHari`).
Dibaca dari tanda yang sudah tersimpan di laporan, jadi laporan Malam lama yang dibuat dengan Isi dari Jadwal ikut terbarui. Berlaku juga di
Rekap PDF, lampiran Log Book, unduhan PDF Pantau Laporan, dan teks WA laporan tersimpan.
- Halaman web (cache sw v26, 31 Des 2026): tanda kuning di form (kategori dan tiap nama) kini memuat tanggal masuk: "masuk 3 Nov, sebelum 08:00"
  (masuk esok) dan "masuk 2 Nov, pulang 21:00" (kelompok masuk jam 09:00); tampilan Lihat dan pratinjau Pantau Laporan memberi keterangan
  "masuk 3 Nov"/"masuk 2 Nov" di samping jam nama yang bertanda. Fungsi `tagTampil` (laporan-personel.html) memakai `AVS_ketHari` yang sama dengan PDF/WA.

## Rekap PDF pada Laporan Tersimpan (Personel, Fasilitas, Log Book) — SELESAI 6 Des 2026
Tombol "⬇ Rekap PDF (N laporan)" di bilah filter Laporan Tersimpan tiga halaman (modul baru `rekap-laporan-pdf.js`, cache sw v23).
- Isi: sampul (periode, jumlah, filter Regu/Shift), daftar isi bernomor halaman, lalu tiap laporan persis seperti PDF per-laporan
  (builder yang sama), urut tanggal naik, Pagi sebelum Malam; nomor halaman "Halaman X dari N" di tiap halaman.
- Aturan: mengikuti filter Dari/Sampai/Regu/Shift; tombol nonaktif bila Dari/Sampai kosong, Dari > Sampai, atau tanpa laporan.
  Lebih dari 62 laporan dipecah otomatis @ 31 laporan (nama berkas "_bagian-i-dari-n"; peramban mungkin menanyakan izin unduhan ganda).
  Jendela progres dengan tombol Batalkan. Dirender per laporan lalu dirangkai (satu kanvas raksasa untuk banyak laporan akan gagal).
- Hanya Posko (halaman Laporan Personel/Fasilitas/Log Book); Pantau Laporan Admin TIDAK diubah.
- Diukur (data sintetis, Chromium di server ini; komputer pengguna dapat berbeda): 10 laporan personel = 22 hal, ±2,1 MB, ±6 dtk;
  62 laporan = 127 hal, ±12 MB, ±26 dtk; 90 laporan = 3 berkas, ±40 dtk; fasilitas 10 laporan = 32 hal, ±1,8 MB; log book 10 = 12 hal, ±0,6 MB.
  Kualitas gambar JPEG 0,8 (lebih kecil dari PDF per-laporan yang 0,98).

## Keputusan (diperbarui 15 Nov 2026)
1. **Proteksi sandi situs: DIPUTUSKAN TETAP seperti sekarang (pilihan A, tanpa proteksi tambahan).** Risiko yang diterima: PIN hanya
   pelindung tampilan; token Apps Script di `sync.js` dan PIN cadangan di `akses.js` terbaca publik. Mitigasi murah yang masih disarankan:
   ganti PIN cadangan, ganti token berkala, jaga kerahasiaan alamat situs. Dibuka kembali bila data dianggap lebih sensitif.
2. **Kapasitas penyimpanan browser: pilihan B SELESAI (15 Nov 2026).** Chip "Penyimpanan N%" di topbar semua halaman: kuning mulai 80%,
   merah mulai 95% (batas dihitung 5 juta karakter localStorage). Posko: chip menuju Rekap (Cadangkan); Admin: hanya penanda.
   Hanya pengingat, tidak mengubah/menghapus data. Pilihan lain (A rutin cadangkan, C arsip otomatis ke IndexedDB, D pindah penuh ke
   IndexedDB) tidak diambil; pertimbangkan C sebelum bulan ke-4 bila Rekap perlu riwayat panjang. Perkiraan penuh: ±6 bulan
   (±0,83 MB/bulan), sekitar Maret-April 2027 bila data mulai akhir Sep 2026.
3. **Usulan masukan lain dari audit: DITUNDA, tidak ada yang dikerjakan (15 Nov 2026).** Daftar: simpan draf otomatis, salin laporan
   sebelumnya di Fasilitas, Rencana Cuti, rentang Rekap awal bulan, tombol salin/kirim WA untuk draf, indikator sinkronisasi di Pantau,
   naikkan versi cache otomatis, pembersihan kode mati (laci WA, carousel). Sudah selesai/ditolak: aturan akses Admin (A1 selesai),
   "Isi dari Jadwal" otomatis (ditolak).


## Inventaris temuan audit: pencatatan & rekap ketidakhadiran, serta anomali data/halaman (dicatat 10 Nov 2026)
**Status: T1-T7 (11 Nov) dan A1-A2 (15 Nov) SELESAI; cache sw v21. Tidak ada temuan terbuka.** Hasil audit baca-kode + uji hitung `statPersonelRentang`/`statPersonel` + uji buka 9 halaman x 2 peran.
Hanya temuan yang berasal dari kode zip yang dipertahankan.

### A. Ketidakhadiran personel (urut prioritas)
| Kode | Temuan | Dampak | Usulan |
|---|---|---|---|
| T1 | **SELESAI 11 Nov 2026.** Alasan bawaan tiap nama tidak hadir dulu "Cuti Tahunan" | Dulu: lupa mengganti -> statistik salah tanpa peringatan | Sekarang: kotak alasan kosong ("— pilih alasan —", merah); Simpan, Salin, dan Kirim WA ditolak selama ada nama tidak hadir tanpa alasan (pesan menyebut namanya). Laporan lama tidak berubah (36 laporan lama dibuka ulang: alasan utuh). Cache sw v19 |
| T2 | **SELESAI 11 Nov 2026.** Satu orang terpecah di Rekap karena ejaan nama beda | Total hari per orang terlalu kecil | Tabel alias `ALIAS_NAMA` di `data.js` (dipakai Rekap, Beranda, PDF): HIKMAH N -> HIKMAH NURZAMAN; ROZZAQ dan ROZAK -> M ROZZAQ; PIPID FIDCKY BAFRI SADA -> PIPID FIDCKY BAFRI S. Data laporan tidak diubah. Menambah alias baru = menambah satu baris di tabel itu. DIMAS dan WAHYU H belum ada padanan pasti, tidak dimasukkan |
| T3 | **SELESAI 11 Nov 2026.** Keterangan "Lainnya" hilang di Rekap | Informasi hilang | Tabel Rekap dan PDF Rekap menampilkan "Lainnya: <keterangan>" di bawah alasan (dipotong 60 karakter); donat tetap satu irisan |
| T4 | **SELESAI 11 Nov 2026.** Orang bertanda "masuk esok, sebelum 08:00" / "pulang 21:00" yang tidak hadir dihitung di shift Pagi | Dulu hitung ganda | `telaahKategori()` di `data.js`: masuk esok -> Pagi D+1, pulang -> Pagi D; dedup per orang-per-hari; lintas bulan benar (31 Okt Malam -> 1 Nov). Rekap, Beranda, PDF Rekap. Laporan tersimpan tidak diubah; laporan tanpa tag berperilaku lama. Catatan: regu pada hitungan per-regu mengikuti regu laporan Malam |
| T5 | **SELESAI 11 Nov 2026** (bersama T4). Persentase kehadiran | Dulu orang bertanda dihitung dua kali | Jumlah dan Hadir laporan Malam dikurangi orang bertanda; mereka dihitung lewat laporan Pagi. Batasan: bila laporan Pagi tujuan belum dibuat, mereka belum terhitung |
| T6 | **SELESAI 11 Nov 2026.** Kolom nama baris tidak hadir | Dulu nama bisa diketik ulang | Di mode jadwal nama dikunci (teks), hanya alasan bisa diubah; salah pilih -> hapus baris. Nama yang diketik manual (kolom tidak hadir mode manual dan "+ tambah manual") berbingkai kuning bila tidak ada di daftar jadwal/personel.js. Mode manual tetap boleh mengetik |
| T7 | **SELESAI 11 Nov 2026.** Satu orang tidak hadir di dua kategori | Dulu tanpa pemeriksaan | Masuk Catatan Pemeriksaan: "NAMA ditandai tidak hadir di lebih dari satu kategori (...)"; Simpan meminta konfirmasi (peringatan, bukan penolakan) |

### B. Anomali lain pada kode/halaman (temuan dari data cadangan 21 Okt DIABAIKAN atas keputusan pengguna 11 Nov: bukan bagian kode)
| Kode | Temuan | Keterangan |
|---|---|---|
| A2 | **SELESAI 15 Nov 2026.** Tanggal/Shift diganti setelah "Isi dari Jadwal" | Dulu: isi tidak ikut berubah, tanpa peringatan | Laporan mengingat jadwal sumbernya (`jadwalTerapan`, tersimpan di laporan sebagai `sumberJadwal`). Saat Tanggal/Shift diubah muncul pertanyaan: OK = buka pratinjau isi ulang (penempatan diganti setelah Terapkan), Batal = isi dibiarkan dan muncul catatan peringatan di status/Catatan Pemeriksaan/konfirmasi Simpan. Tidak ditanya berulang untuk kombinasi yang sama; mengganti Regu tidak ditanya; laporan manual dan laporan lama tanpa sumber tidak ditanya. Cache sw v21 |
| A1 | **SELESAI 15 Nov 2026.** Admin membuka halaman Posko lewat alamat langsung | Dulu: halaman terbuka penuh | `AVS_gerbangUtama` (akses.js): akun Admin yang membuka laporan-personel/fasilitas/kejadian/logbook dialihkan ke Beranda dengan pesan "Halaman itu khusus akun Posko" (dibuat 'dilarang', bukan baca-saja). Beranda, Pantau Laporan, Jadwal Dinas, Rekap tetap terbuka. Catatan: ini kerapian peran, bukan pengamanan (PIN tetap pembatas tampilan) |

Hasil bersih: 0 galat konsol/halaman/permintaan gagal, 0 id ganda, 0 luapan horizontal,
0 teks NaN/undefined pada 9 halaman x 2 peran.

---

## Audit menyeluruh (2 Nov 2026): hasil, perbaikan, dan risiko yang tersisa
**Status: Selesai** — dijalankan sebagai Admin dan Posko di Chromium (Playwright), data uji: cadangan laporan 21 Okt + Excel November.
Diuji tanpa galat: pembukaan 8 halaman x 2 peran (0 galat konsol/halaman, 0 permintaan gagal); alur Laporan Personel (manual & Isi
dari Jadwal, simpan, duplikat ditolak, edit, riwayat, Lihat, kategori tambah/geser/hapus, hapus, teks WA); PDF Personel/
Fasilitas/Logbook/Kejadian/Rekap; Kejadian (simpan IndexedDB, nomor otomatis, daftar, edit, hapus, BAST); Rekap (filter, PDF,
cadangkan, pulihkan: 43/40/39/2, impor ulang tak menggandakan); Jadwal Dinas (unggah, Harian, Tabel, Nama Kategori); sinkronisasi
(offline -> antrian -> terkirim); gerbang PIN (peran, PIN salah, selalu ke Beranda, logout/ganti akun, idle 1 jam, Ganti PIN);
uji XSS (muatan skrip di semua kolom teks laporan + nama di Excel -> 0 tereksekusi).
Bug ditemukan dan DIPERBAIKI: (1) dinas malam hari terakhir bulan tidak memuat personel yang masuk besok <08:00 (selisih 21 vs 29)
-> kini membaca jadwal bulan berikutnya bila ada, dan memberi peringatan bila belum diunggah; (2) Rekap > Cadangkan diam saja bila
pemilih folder gagal (bukan batal) -> kini mengunduh ke Downloads + pesan; (3) Rekap > Pulihkan menampilkan "berhasil" untuk
berkas asing -> kini ditolak dengan pesan; (4) Fasilitas/Logbook: pesan salah ("simpan Laporan Personel") bila laporan ada
tetapi pos POSKO belum diisi nama -> pesan akurat; (5) Kejadian: semua galat simpan dilaporkan sebagai "penyimpanan penuh" ->
pesan sesuai penyebab; (6) sw.js: versi cache dinaikkan v18 dan akses.js ditambahkan ke daftar cache awal; (7) netlify.toml:
RENCANA-PENGEMBANGAN.md dan PETUNJUK-PASANG.txt tidak lagi dapat dibuka publik.
RISIKO TERSISA (tidak diubah, perlu keputusan): PIN hanya pelindung tampilan (cek di browser; PIN cadangan POSKO2026/ADMIN2026
tertulis di akses.js; URL+token Apps Script ada di sync.js yang publik) -> sebaiknya situs diberi proteksi sandi Netlify dan
token diganti berkala; penyimpanan browser ±5 MB diperkirakan penuh dalam ±6 bulan (laporan ±0,75 MB/bulan + jadwal ±0,1 MB) ->
rutin Cadangkan, pertimbangkan pindah ke IndexedDB/pengarsipan; kode mati (laci Pratinjau WA, carousel menu) belum dibersihkan.


## Menu topbar di bawah judul KAPUAS + urutan menu baru
**Status: Selesai** (1 Nov 2026) — `shell.js`, `layout.css`
Topbar dua baris: baris 1 logo, judul, chip tanggal, profil; baris 2 menu tab teks tepat di bawah judul (rata kiri dengan
judul, jarak antar menu 26 px, garis bawah biru untuk menu aktif). Tinggi topbar 50 -> 79 px (tata letak halaman fleksibel,
bilah bawah tetap terlihat di semua halaman). Aturan sembunyikan chip tanggal < 1280 px dihapus (tak perlu lagi).
Urutan menu: Posko = Beranda, Laporan Personel, Laporan Fasilitas, Laporan Kejadian, Log Book, Jadwal Dinas, Rekap;
Admin = Beranda, Pantau Laporan, Jadwal Dinas, Rekap. Uji 1024-1920 px: tidak bertumpuk/keluar bilah, menu aktif benar,
Fokus menyembunyikan topbar, tanpa galat.


## Menu topbar gaya tab teks, semua menu tampil (tanpa dropdown)
**Status: Selesai** (1 Nov 2026) — `shell.js`, `layout.css`
Acuan visual: tab referensi v95 (HARIAN, KEKUATAN GRUP, ...). Menu topbar kini berderet semua (Posko: Beranda, Laporan Personel,
Laporan Fasilitas, Log Book, Laporan Kejadian, Jadwal Dinas, Rekap; Admin: Beranda, Pantau Laporan, Rekap, Jadwal Dinas),
huruf kapital berjarak, tanpa ikon, menu aktif bergaris bawah biru. Slot dinamis + ikon carousel/dropdown dihapus dari
`renderNav`. Di layar < 1280 px chip tanggal disembunyikan agar semua menu muat. Uji: tiap halaman menandai menu aktif
benar, klik menu pindah halaman, tidak bertumpuk/keluar bilah pada 1024-1920 px, tanpa galat konsol.


## Penempatan ringkas, label "Fokus", dan laci "Pratinjau WA" dihapus
**Status: Selesai** (1 Nov 2026) — `laporan-personel.html/.css`, `fasilitas.html`, `logbook.html`, `kejadian.html`, `layout.css`, `shell.js`
- Laporan Personel (mode jadwal): panel Penempatan menampilkan nama yang berasal dari daftar kategori secara RINGKAS
  (nomor, nama, jabatan, jam dinas, tombol lepas ✕), tanpa kolom isian/dropdown; pos kosong "Nihil"; tautan kecil
  "+ tambah manual" tetap ada (untuk penggantian/penambahan di tengah shift); nama manual memakai baris isian lengkap.
- Semua halaman: tombol "Mode fokus" menjadi "Fokus" (tombol keluar: "Keluar Fokus").
- Laci "Pratinjau WA" (gagang + panel) disembunyikan di Laporan Personel, Fasilitas, Logbook, Kejadian (CSS, elemennya
  tetap ada agar kode salin/kirim WA di daftar tersimpan tidak rusak). Konsekuensi: salin/kirim WA untuk DRAFT tidak
  lagi tersedia; tetap tersedia dari jendela laporan tersimpan. "Catatan pemeriksaan" Laporan Personel (dulu di laci)
  kini jendela kecil yang dibuka dengan mengklik status SESUAI/BELUM SESUAI di bilah bawah. Kejadian: pilihan "Jenis
  laporan WA" (awal/lanjutan/akhir) dipindah dari laci ke bilah aksi bawah.


## Pengurutan otomatis daftar personel (Laporan Personel)
**Status: Selesai** (1 Nov 2026) — `laporan-personel.html`, `jadwal-sumber.js`
Permintaan: urut otomatis menurut jabatan; petugas grup on duty lebih dulu, lalu personel grup lain menurut jam awal masuk
pada shift itu. Aturan (acuan v95): (1) anggota grup on duty dulu, menurut jabatan (Chief, Assistant chief, Supervisor,
ORGANIK lain, IASS, New IASS) lalu nama; (2) personel grup lain menurut jam awal masuk (yang masuk esok hari = paling
akhir), lalu jabatan, nama. Kunci urut [on-duty 0/1, jam-awal menit, jabatan] dibawa di `daftar[].u`. Berlaku di daftar
nama tiap kategori dan di isi tiap pos (diurutkan ulang setiap ada penempatan baru). Pos yang memuat entri "penggantian"
tidak diurutkan ulang (urutan bermakna). Nama diketik manual: dianggap bukan grup on duty, jam dari teks jam.
Uji (Excel November, 2 Nov): pagi dan malam, 31 dan 29 nama ditempatkan ke satu pos dari urutan terbalik, hasil berurut
benar (grup on duty: Chief, Assistant chief, Supervisor, lain; lalu 05:00, 06:00, 07:00, 08:00, 09:00; malam: yang pulang
09:00 lalu RDO 20:00 lalu yang masuk esok 05:00-07:00).


## Langkah 6 (tambahan rangkaian): Laporan Personel menampilkan daftar nama per kategori dengan pilihan pos
**Status: Selesai** (1 Nov 2026) — `laporan-personel.html`, `laporan-personel.css`, `jadwal-sumber.js`
Mockup: https://claude.ai/artifact/XWqmJNnFwxk4DJ3btcYP8p

Keputusan pengguna: (1) Kekuatan Personel hanya memuat kategori yang on duty pada shift laporan; (2) tiap kategori
memuat daftar nama dari Jadwal Dinas dengan dropdown 22 pos; (3) nama yang sudah dipilihkan pos DISEMBUNYIKAN dari
daftar kategori dan tampil di Penempatan (urut jabatan: Chief, Assistant chief, Supervisor, lain-lain); (4) tanpa
pewarisan pos dari laporan sebelumnya (kode pewarisan dan panel "Belum ditempatkan" dihapus); (5) kategori ORGANIK
berjam = rentang shift laporan (08:00-20:00 pagi, 20:00-08:00 malam); (6) dinas malam menyertakan personel dinas pagi
yang pulang LEBIH dari 20:00 (tag "pulang HH:MM") dan personel esok hari yang masuk SEBELUM 08:00 (tag "masuk esok,
sebelum 08:00", termasuk RDO), dan mereka DIHITUNG dalam Jumlah/Hadir kategorinya.
Teknis: kategori laporan punya field opsional `daftar` [{nama, peran, jam, tag}]; bila ada, Jumlah = banyaknya nama
(tidak diketik). "+ Tidak hadir" memilih nama dari daftar -> masuk `absen` (alasan bisa diubah di baris itu; ✕ = batal,
nama kembali ke daftar). Melepas nama dari pos (✕) mengembalikannya ke daftar. Sisipan menurut jabatan tidak dipakai bila
pos sudah memuat "penggantian" (urutan bermakna). Laporan lama / kategori manual / bulan tanpa jadwal tetap memakai
tampilan lama (Jumlah diketik). `daftar` ikut tersimpan di laporan (PDF/WA/Rekap mengabaikannya).
Uji (Excel November, 2 Nov): pagi = 9 kategori, 31 hadir, dropdown 22 pos; malam = 9 kategori, 29 hadir (27 + 2 NEW PM
pulang 21:00) dengan tag benar; menempatkan nama menyembunyikannya dan memunculkannya di Penempatan; melepas
mengembalikan; tidak hadir mengurangi Hadir; semua ditempatkan -> SESUAI (BALANCE); simpan lalu buka lagi OK; halaman
lain tanpa galat. Keterbatasan: daftar nama tidak diperbarui otomatis bila Jadwal Dinas diunggah ulang setelah laporan
dibuat (gunakan "Isi dari Jadwal" lagi).


## kategori.js & personel.js disesuaikan dengan Jadwal Dinas November 2026
**Status: Selesai** (1 Nov 2026) — `kategori.js`, `personel.js` (langkah mandiri, di luar rangkaian berurutan)

Sumber: `11. JADWAL DINAS NOVEMBER.xlsx` (sheet ROSTER ORGANIK, IASS, NEW IASS). Aturan dari pengguna:
kelompok **A D M** (ORGANIK) dan **ADM PAS ID** (IASS) DIABAIKAN, tidak masuk hitungan personel dinas;
kelompok **LALIN = RDO**.
- `personel.js`: 95 nama unik (ORGANIK ALPHA-DELTA 49, IASS ALPHA-DELTA + LALIN 36, NEW IASS 10), urut abjad.
  Dihapus: ARIES DARTA, BARIR BAIHAQI, HESTIN M, MARTHIN R.D.H, MIHARTI, RENGGA INDOCIPTA P (kelompok A D M).
  Ejaan: Excel menulis "HIKMAH N", tetapi atas keputusan pengguna dipakai nama lengkap "HIKMAH NURZAMAN".
- `kategori.js`: ditambah IASS PS 06:00-18:00 (id `iass_ps`); IASS RDO PAGI/MALAM jam menjadi
  08:00-20:00 / 20:00-08:00 (legenda "P RDO"/"M RDO"). Id lama tidak diubah. Kode legenda yang tidak dipakai
  personel non-ADM bulan ini (ORGANIK PS 05:00-17:00, OH) tidak dibuat kategori.
- Laporan tersimpan tidak berubah (menyimpan salinan nama/jam sendiri).
- Keputusan pengguna: BARIR BAIHAQI (kelompok A D M, berkode P 20 hari) tetap dikeluarkan; kode legenda yang tak
  dipakai bulan ini (ORGANIK PS 05:00-17:00, OH) memang tidak dibuat kategorinya.
- PERMINTAAN LANJUTAN (untuk langkah 3 rangkaian berurutan): bila bulan berikutnya kode/kategori yang kini
  tidak dipakai (mis. ORGANIK PS, OH) ATAU personel kelompok yang diabaikan mulai berkode dinas, aplikasi
  harus MEMUNCULKAN pemberitahuan agar pengguna memutuskan memasukkannya (bukan diam-diam dimasukkan atau
  dibuang). Masuk ke alur "kode baru belum punya nama" di tabel nama tampilan.
- Sheet "JAM DINAS" dan "JUMLAH PERSONEL" dilewati importer; "JUMLAH PERSONEL" memuat roster resmi + jabatan + NIK.


## RANGKAIAN BERURUTAN: Jadwal Dinas Excel menjadi sumber utama kategori & nama
**Status: SELESAI** (langkah 1-5 pada 1 Nov 2026, langkah 6 daftar nama per kategori + pilih pos pada 1 Nov 2026; header diperbarui 6 Des 2026, sebelumnya tertulis "Direncanakan")

Latar: kategori (`kategori.js`) dan daftar nama (`personel.js`) ditulis tangan, sehingga tiap kali jam
dinas atau kategori di Excel berubah, keduanya harus disamakan manual dan sering tidak sesuai.
Arah yang disepakati: Excel bulan itu = sumber utama; `kategori.js`/`personel.js` jadi CADANGAN
(bulan yang Excel-nya belum diunggah, atau personel di luar roster, mis. pengganti unit lain).
Laporan tersimpan aman: tiap laporan sudah menyimpan salinan nama kategori, jam, dan nama personel;
`kategori.js`/`personel.js` hanya dipakai sebagai saran isian di form Laporan Personel dan Kejadian.

Urutan (tiap langkah baru dimulai setelah langkah sebelumnya selesai dan diuji):
1. **[SELESAI 1 Nov 2026] Perbaiki importer** (`jadwal-dinas-import.js`): baca legenda SEMUA sheet. Legenda sheet IASS
   (kode kolom B, jam kolom D, format ": 08:00 S/D 20:00 WIB", penulisan titik/titik dua bercampur,
   kolom tersembunyi) saat ini tersimpan kosong. Acuan: `readLegend` di referensi v93.
   Uji: legenda IASS terisi untuk Excel November; hasil regu bertugas (Beranda/Rekap) tidak berubah.
   HASIL: `ambilLegenda` kini tidak bergantung nomor kolom (baca sel terisi dari kiri ke kanan; bentuk
   "KODE | : jam" maupun "KODE : jam"; pemisah jam titik/titik dua; kode berspasi seperti "P RDO"), dan tiap
   kode kini juga membawa `mulai`/`selesai` ("HH:MM", null untuk LIBUR). Temuan: pada Excel November terbaru
   SEMUA legenda (ROSTER ORGANIK, IASS, NEW IASS) tersimpan kosong karena kolom legenda bergeser; pada Excel
   lama hanya IASS yang kosong. Kini terbaca penuh pada kedua berkas. Uji: bagian data lain (unit/grup/orang/
   jadwal/dilewati) IDENTIK sebelum-sesudah; regu bertugas 30 hari x 2 shift identik (60/60 terpetakan);
   Beranda/Rekap/Kejadian/Laporan Personel tanpa galat konsol; unggah lewat UI menyimpan legenda berjam.
   Belum ditangani: kolom tersembunyi di legenda (referensi v93 menanganinya); sheet turunan "ORGANIK".
2. **[SELESAI 1 Nov 2026] Baca kategori & roster dari Excel bulan terpilih**: kategori = (nama sheet, kode, jam legenda);
   nama + jabatan dari roster. Kategori dibedakan per NAMA SHEET (mis. NEW IASS PP vs IASS PP, sama-sama
   05:00-17:00). Satu fungsi bersama dipakai bersama oleh langkah 3-5 (bukan salinan). Cadangan ke
   `kategori.js`/`personel.js` bila Excel bulan itu tidak ada.
   HASIL: modul baru `jadwal-sumber.js` (`AVS.JadwalSumber`; murni baca, tidak menulis localStorage):
   `ringkas` (kategori = sheet+kode+jam legenda; personel dihitung vs diabaikan; kode tanpa legenda),
   `daftarNamaSaran(ym)`, `bandingkan` (kategori baru, jam beda dari kategori.js, personel baru/tak ada).
   Aturan: A D M dan ADM PAS ID diabaikan; LALIN = RDO (kode P/M dibaca "P RDO"/"M RDO"); sheet tanpa
   legenda dilewati. `PADANAN_AWAL` (sheet|kode -> id kategori) = benih tabel nama tampilan langkah 3.
   `personel.js` kini juga memuat `ALIAS_NAMA` ({"HIKMAH N": "HIKMAH NURZAMAN"}) agar ejaan pilihan pengguna
   tetap dipakai. Terpasang di: (a) Jadwal Dinas, kotak "Perlu diputuskan" saat unggah (hanya informasi;
   memunculkan personel A D M/ADM PAS ID berkode dinas seperti BARIR BAIHAQI, kode/kategori baru, jam beda,
   personel baru/hilang, kode tanpa legenda); (b) Laporan Personel & Kejadian: saran nama dari jadwal bulan
   laporan/bulan berjalan, cadangan personel.js bila jadwal bulan itu belum diunggah.
   BELUM dipasang: kategori Kekuatan di form Laporan Personel tetap dari kategori.js (menunggu nama tampilan,
   langkah 3). Uji (Excel November): 12 kategori terbaca, 95 dihitung + 7 diabaikan, BARIR BAIHAQI (P 20 hari)
   dimunculkan, tidak ada selisih terhadap kategori.js/personel.js; skenario sintetis (kode baru PX, jam PP
   berubah, personel baru, kode tanpa legenda) terdeteksi semua; tanpa galat konsol di semua halaman.
3. **[SELESAI 1 Nov 2026] Tabel nama tampilan** (alias): kode + sheet + jam dibaca dari Excel (abu-abu, tak perlu diubah),
   hanya "Nama di laporan" yang diatur pengguna. Jam berubah -> nama tetap, jam ikut Excel. Kode baru ->
   baris kuning "belum punya nama" (sementara tampil "SHEET · KODE · JAM"). Kode hilang -> tidak ada
   yang rusak. Kode yang SEBELUMNYA sengaja tak dipakai (mis. ORGANIK PS, OH) dan personel dari kelompok yang
   diabaikan (A D M, ADM PAS ID) yang bulan itu berkode dinas juga ditandai untuk diputuskan pengguna. Muncul: (a) otomatis sebagai pemberitahuan setelah unggah Excel bila ada kode tanpa
   nama, (b) tombol "Nama Kategori" di Jadwal Dinas, (c) tautan dari pratinjau isi otomatis.
   Mockup: https://claude.ai/artifact/9ozpjbojD2j1qEbj4fwqqn
   USULAN (belum dikonfirmasi): diisi awal dari kategori yang ada sekarang; letaknya di Jadwal Dinas.
   HASIL: `jadwal-sumber.js` kini punya `namaTampil`/`punyaNama`/`simpanAlias`/`kategoriForm`. Alias disimpan di
   localStorage['savedKategoriAlias'] ({"SHEET|KODE": "Nama"}), berlaku lintas bulan; tanpa isian pengguna dipakai
   nama kategori.js (PADANAN_AWAL), tanpa itu "SHEET · KODE". Jadwal Dinas: tombol "Nama Kategori" (jendela:
   kolom abu-abu dari Excel, hanya "Nama di laporan" yang diisi; baris kuning = belum punya nama; mengosongkan =
   kembali ke nama bawaan); jendela terbuka otomatis setelah Simpan Jadwal bila ada kode tanpa nama. Laporan
   Personel: daftar kategori Kekuatan (`KAT_BAWAAN`) kini dari `kategoriForm` (jam dari Excel, id kategori.js
   dipertahankan agar "kategori terakhir dipakai" tetap cocok; nama yang dipakai beberapa jam, mis. ORGANIK = kode P
   dan M, jamnya dikosongkan); cadangan ke kategori.js bila jadwal bulan itu belum diunggah. Dihitung saat form dimuat
   / laporan baru. `DIABAIKAN_TETAP` di personel.js (BARIR BAIHAQI): tidak lagi memunculkan peringatan.
   Uji (Excel November): daftar kategori form IDENTIK dengan kategori.js (11 kategori); jam PP diubah di jadwal ->
   form ikut 05:30-17:30; kode baru PX -> muncul "IASS · PX" lalu bernama setelah diisi; bulan tanpa jadwal ->
   cadangan; semua halaman tanpa galat konsol. Keterbatasan: alias belum ikut Cadangkan/Pulihkan (Rekap) dan
   tidak disinkronkan lintas perangkat; kategori form tidak berganti bila tanggal laporan diubah ke bulan lain
   setelah form terbuka.
4. **[SELESAI 1 Nov 2026] Tampilan Harian di Jadwal Dinas** (entri "Jadwal Dinas: tampilan Harian" di bawah). Hanya membaca
   data; tab Tabel Bulanan tetap. Mockup: https://claude.ai/artifact/N5WDR7WjCLSfQ8VxGo3LRg
   HASIL: tab "Harian" (bawaan) dan "Tabel Bulanan" (tampilan lama, tetap) di halaman Jadwal Dinas. Harian: dua tombol
   shift (jumlah tersedia + grup bertugas), kalender tanggal (Senin pertama), tiga kolom bagian per kategori+kode+jam,
   kolom Cari ikut menyaring nama. Logika di `jadwal-sumber.js` (`bangunHari`, `bagianHarian`, `jumlahTersedia`;
   bersama dengan langkah 5): shift Pagi = kode berjam mulai < 12:00, Malam = mulai >= 12:00 + personel yang masuk esok
   pagi sebelum 08:00 (bukan OH); RDO esok pagi & dinas pagi selesai > 20:00 ditandai placeOnly (tak ditampilkan);
   grup bertugas = grup ORGANIK dengan kode P/M terbanyak; A D M & ADM PAS ID diabaikan; LALIN = RDO.
   Acuan visual: tangkapan layar referensi v95 pengguna. Uji (Excel November, 2 Nov): pagi Grup BRAVO dan malam Grup
   CHARLIE, malam "27 tersedia" SAMA dengan referensi; semua bagian pagi sama dengan referensi (nama dan jumlah),
   selisih satu-satunya: referensi 29 tersedia + 2 cuti (RINO SETIADI, ANDRI NOVIARDI) sedangkan aplikasi ini 31
   karena Rencana Cuti belum ada. `savedJadwalDinas` tidak berubah setelah membuka 30 tanggal x 2 shift; halaman lain
   tanpa galat. Belum ada: Rencana Cuti, tanda cuti/pengurangan "tersedia".
5. **[SELESAI 1 Nov 2026] Isi dari Jadwal Dinas di Laporan Personel** (entri "Laporan Personel: isi otomatis" di bawah).
   Mockup sederhana: https://claude.ai/artifact/5z6G4pTJikT68x5zn6hcu6
   HASIL: tombol "Isi dari Jadwal" di bilah atas Laporan Personel (perlu Tanggal + Shift). Pratinjau (jendela): grup
   bertugas/regu, jumlah per kategori + dasar sheet/kode, ringkasan penempatan, peringatan (regu form beda dari jadwal,
   kode tanpa nama, nama ganda, bulan tanpa jadwal -> pesan). "Terapkan": regu diisi dari grup bertugas; Jumlah kategori
   yang dikenal jadwal diperbarui (kategori buatan pengguna & isian "tidak hadir" tetap); penempatan memakai nama,
   peran (dari jabatan), kategori, dan jam dinas dari jadwal; pos diwarisi dari laporan tersimpan terakhir dengan shift
   sejenis; sisanya masuk panel "Belum ditempatkan" (pilih pos per orang) dan dihitung sebagai catatan/BELUM SESUAI
   sampai habis. Logika: `AVS.JadwalSumber.rencanaLaporan` (urutan penempatan = v95: anggota grup bertugas dulu menurut
   jabatan, lalu menurut jam masuk). Konfirmasi bila isian sudah ada. Uji (Excel November + cadangan laporan Oktober):
   2 Nov pagi = Regu B, 31 personel, kategori 12/1/8/2/1/2/2/2/1, 29 diwarisi + 2 belum ditempatkan; setelah ditempatkan
   semua status SESUAI (31 = 31); malam = Regu C, 27 personel; simpan laporan OK; bulan tanpa jadwal hanya memberi
   pesan; halaman lain tanpa galat. Keterbatasan: daftar "Belum ditempatkan" tidak ikut tersimpan bila halaman
   ditutup sebelum menyimpan; pewarisan memakai laporan tersimpan terakhir (bukan aturan khusus Posko/Supervisor
   seperti referensi); Kurang/tidak hadir tetap manual (tanpa Rencana Cuti).

Referensi diperbarui ke `jadwal-dinas-v95.html` (1 Nov 2026; sebelumnya v93). Selisih v93 -> v95 hanya 49 baris,
semuanya di area Penempatan pos (tidak menyentuh tampilan Harian, Kekuatan Grup, Cuti):
- Urutan hasil penempatan tetap, tidak bergantung urutan memilih: (1) anggota grup yang bertugas (ORGANIK lalu IASS)
  menurut jabatan lalu nama; (2) personel lain menurut jam masuk paling awal (yang masuk esok hari/H+1 paling akhir),
  lalu jabatan, nama. Berlaku di layar penempatan, data tersimpan, ekspor, dan detail.
- Aturan RDO: hanya kelompok LALIN yang dihitung RDO (ADM PAS ID tidak lagi); RDO yang masuk esok pagi SEBELUM
  08:00 ikut ditempatkan di dinas malam (termasuk kode OH), yang masuk 08:00 atau lebih siang tidak. Selaras dengan
  aturan pengguna: A D M dan ADM PAS ID diabaikan, LALIN = RDO.
Catatan untuk langkah 5 (isi otomatis Laporan Personel): urutan penempatan di atas dan aturan "masuk sebelum 08:00
ikut dinas malam sebelumnya; dinas pagi yang selesai lewat 20:00 (mis. PM 09:00-21:00) ikut dinas malam hari yang
sama" dipakai sebagai acuan; kedua aturan itu juga ada di v93.

Keputusan yang MASIH TERBUKA:
- Kode tanpa kategori di app: IASS "PS" (06:00-18:00), IASS "OH" (07:30-16:30), IASS "P RDO"/"M RDO"
  (08:00-20:00 / 20:00-08:00; di app IASS RDO PAGI = 07:00-19:00). Usulan: tampil sebagai "perlu dipilih
  manual" dulu, tanpa mengubah kategori laporan lama. Perlu dipastikan jam RDO mana yang benar.
- Rencana Cuti (agar kolom Kurang juga otomatis): fitur terpisah, belum diputuskan.
- Di luar lingkup rangkaian ini: ekspor Word, Pantau Posko berbagi kode dengan halaman asli.

Setiap langkah: mockup/penjelasan -> persetujuan -> kode -> uji (regu bertugas Beranda/Rekap harus
sama sebelum = sesudah; `savedJadwalDinas` tidak berubah isinya) -> catat di berkas ini.


## Jadwal Dinas: tampilan Harian per tanggal & shift (mengikuti referensi "Shift Planning v93")
**Status: SELESAI** (1 Nov 2026, lihat langkah 4 rangkaian; header diperbarui 6 Des 2026) — `jadwal-dinas.html`

Referensi: `jadwal-dinas-v93.html` (aplikasi mandiri; tab Harian, Kekuatan Grup, Rencana Cuti,
Penempatan pos, Data Tersimpan). Mockup disetujui sebagai arah: https://claude.ai/artifact/N5WDR7WjCLSfQ8VxGo3LRg

Rencana:
- Tab baru "Harian": tombol shift Pagi/Malam (jumlah tersedia + grup bertugas), kalender tanggal,
  personel dikelompokkan per unit/grup/kode/jam (jam dari legenda Excel), tiga kolom seperti referensi.
- Tab "Tabel Bulanan" yang sekarang TETAP ada (satu-satunya tampilan sebulan penuh).
- Hanya MEMBACA `savedJadwalDinas`; tidak mengubah `jadwal-dinas-import.js`, bentuk data, atau
  proses unggah. Beranda/Rekap/Kejadian (`reguBertugasJadwal`) tidak boleh terpengaruh.
- Uji sebelum diserahkan: regu bertugas tiap tanggal sebelum = sesudah (Excel November), halaman lain
  tanpa galat konsol, isi `savedJadwalDinas` tidak berubah setelah tab Harian dibuka.
- Di luar lingkup: Rencana Cuti (butuh penyimpanan baru), ekspor Word.

## Laporan Personel: isi otomatis dari Jadwal Dinas (jumlah, nama, jam dinas)
**Status: SELESAI** (1 Nov 2026, lihat langkah 5-6 rangkaian; header diperbarui 6 Des 2026) — `laporan-personel.html`

Tujuan: pembuat laporan tidak perlu mengetik jumlah per kategori, nama personel, dan jam dinas.
Gagasan dari referensi `jadwal-dinas-v93.html`: Kekuatan Grup (hitung personel per sumber untuk satu
shift) dan Penempatan Pos (daftar personel + jam, dipetakan ke pos, mewarisi penempatan sebelumnya).
Mockup sederhana: https://claude.ai/artifact/5z6G4pTJikT68x5zn6hcu6
Mockup rinci: https://claude.ai/artifact/X8nyktK3YPzU72PEvWxnc9

Alur: pilih tanggal + shift -> tombol "Isi dari Jadwal Dinas" -> pratinjau (grup bertugas, jumlah
per kategori, peringatan) -> "Terapkan ke Laporan". Belum ada yang berubah sebelum "Terapkan";
isian yang sudah diketik ditanyakan dulu sebelum ditimpa.

Terisi otomatis (dari `savedJadwalDinas`): regu bertugas, Jumlah per kategori Kekuatan, nama +
jabatan + jam dinas personel, dan pos yang diwarisi dari laporan sebelumnya.
Tetap manual: siapa yang tidak hadir (Kurang/Keterangan; jadwal hanya tahu yang DIJADWALKAN, bukan
cuti/sakit/izin), pos untuk personel yang belum pernah ditempatkan, pergantian di tengah shift.

Hal yang harus diputuskan/dibereskan sebelum dikerjakan:
- Kategori berjam sama (IASS NEW PP vs IASS PP, 05:00-17:00): DIPUTUSKAN dibedakan dari NAMA SHEET
  Excel (sheet "NEW IASS" -> IASS NEW PP/PS/PM; sheet "IASS" -> IASS PP dst.; "ROSTER ORGANIK" ->
  ORGANIK). Temuan pada Excel November: (a) legenda sheet IASS (kode di kolom B, jam di kolom D
  berbentuk ": 08:00 S/D 20:00 WIB") TIDAK terbaca oleh `ambilLegenda` di `jadwal-dinas-import.js`
  (legenda IASS tersimpan kosong) -> importer harus diperbaiki lebih dulu (referensi v93 `readLegend`
  sudah menangani format ini); (b) kode IASS "PS" = 06:00-18:00 (beda dari NEW IASS "PS" =
  07:00-19:00), "OH" IASS = 07:30-16:30, "P RDO"/"M RDO" = 08:00-20:00/20:00-08:00 -- belum ada
  kategori yang cocok di `kategori.js` (IASS RDO PAGI di app = 07:00-19:00); tabel pemetaan
  sheet+kode -> kategori harus disepakati/ditambah.
- Nama di Excel harus dicocokkan dengan `personel.js`; selisih ejaan ditandai (mis. "ARIF GF" vs
  "ARIF G F"), tidak ditebak. Kode yang belum terpetakan ditandai, bisa dilewati.
- Hanya berlaku untuk laporan baru; laporan tersimpan tidak berubah.
- Bergantung pada data Jadwal Dinas per personel (sudah tersimpan), jadi tampilan Harian Jadwal Dinas
  (entri di atas) tidak wajib lebih dulu, tapi keduanya memakai logika baca yang sama sehingga
  sebaiknya dibuat sebagai satu fungsi bersama, bukan salinan.
- Opsi lanjutan terpisah: fitur Rencana Cuti agar kolom Kurang juga bisa otomatis.

## PDF Laporan Personel: tabel Kekuatan & Penempatan dirapikan
**Status: Selesai** (31 Okt 2026) — `personel-pdf.js`

Masalah: di tabel Penempatan, nama dan jam adalah dua daftar terpisah dalam satu sel,
sehingga nama yang membungkus membuat jam bergeser ke baris orang lain. Kolom nama sempit,
kolom Jam lebar. Tabel Kekuatan: jam menyatu di nama kategori, total melayang di bawah kolom lain.

Perubahan:
- **Penempatan**: satu baris per personel (no., nama + peran kecil, jam rata kanan di baris yang
  sama). Tiap pos satu `<tbody>` yang tidak terbelah halaman. Semua pos tampil sesuai web;
  pos kosong diberi keterangan "Nihil". Jam kosong tetap "-".
- **Kekuatan**: jam kategori jadi baris kecil di bawah nama; angka rata kanan; Kurang merah bila > 0
  dan "–" bila 0; alasan ketidakhadiran jadi baris kecil di bawah nama personel; baris **Jumlah**
  baru; kategori berjumlah 0 tetap tampil seperti biasa.
- Total per rentang (hadir & penempatan) kini tabel tersendiri dengan judul kolom.
- Susulan (31 Okt 2026): nilai Jumlah/Hadir/Kurang, angka Personel di tabel total per rentang, dan
  kolom jam di Penempatan dibuat rata tengah; judul kolom "Jam" diganti "Jam Dinas".
- Keterbatasan: html2pdf memotong halaman dari gambar, jadi judul kolom TIDAK diulang di halaman
  berikutnya (hanya dicegah agar satu pos/baris tidak terpotong).


## Inventaris Perubahan

### Jadwal Dinas: bulan unggah disesuaikan otomatis dgn tanggal di Excel
- **Status:** Selesai
- **Dicatat:** 2026-10-31 (hasil audit berkas "11. JADWAL DINAS NOVEMBER.xlsx")
- **Diverifikasi:** berkas diimpor lewat halaman Jadwal Dinas sungguhan (Playwright, zona waktu WIB) lalu
  tiap sel tabel dibandingkan dgn sel Excel (4 sheet: ROSTER ORGANIK, ORGANIK, IASS, NEW IASS): bulan
  November dipilih -> 0 sel berbeda. Pemetaan regu bertugas Pagi/Malam utk 1-30 Nov (dipakai Kepatuhan
  Grup di Beranda/Rekap) -> tiap tanggal & shift tepat satu regu, tak ada yg ambigu. TEMUAN: bila bulan di
  menu unggah BUKAN November (pilihan awal = bulan yg sedang aktif, mis. Oktober), sheet GRUP tersimpan di
  bulan itu tapi tanggalnya November -> tampilan Oktober kosong, sedangkan sheet DATAR (NEW IASS, hanya angka
  1..31) justru TAMPIL di Oktober memakai pola November. SESUDAH perbaikan: unggah dgn bulan Oktober ->
  otomatis disesuaikan ke November (muncul catatan kuning), tersimpan di 2026-11, 0 sel berbeda.
- **Keputusan:** bulan ditentukan dari tanggal terbanyak pada sheet bentuk GRUP (membawa tahun+bulan
  lengkap), lalu diproses ulang; selektor bulan/tahun ikut berubah. Bila berkas hanya berisi sheet DATAR,
  tetap memakai bulan yg dipilih (tak ada petunjuk bulan di berkasnya).
- **Catatan (belum diubah):** sheet "ORGANIK" di Excel adalah sheet turunan (rumus) yg memetakan kode
  roster ke kode lain (APGD/APIK/APN7, libur = "00") dan ikut terimpor sbg unit sendiri tanpa legenda;
  kode "00" tampil berwarna teal spt shift dinas. Kepatuhan Grup memakai sheet "ROSTER ORGANIK" (urutan
  pertama), jadi tidak terpengaruh.
- **Implementasi:** `jadwal-dinas.html` (`prosesBerkas`).

### Laporan Personel: peringatan kategori & selisih total per rentang waktu
- **Status:** Selesai
- **Dicatat:** 2026-10-27
- **Diverifikasi:** Playwright — data meniru PDF Regu D 27 Okt (Total Hadir = Penempatan = 29, tetapi 5 orang
  berkategori 05:00-17:00 di Penempatan vs 4 di Kekuatan): tampil 2 catatan, "IASS PP ...: 3 orang di
  Penempatan memakai kategori ini, tetapi yang hadir hanya 2" dan "Total Hadir dan Penempatan berbeda pada
  rentang waktu: 17:00-18:00 (Hadir 25, Penempatan 24); 18:00-19:00 ...; 19:00-20:00 ..." + status bar
  "ADA 2 CATATAN". Kasus kontrol: data konsisten -> tanpa peringatan; laporan lama tanpa kategori ->
  tanpa peringatan; shift Malam (lewat tengah malam) berfungsi. Tidak ada error.
- **Konteks:** pertanyaan pengguna kenapa total per rentang di PDF berbeda padahal indikator "Balance"
  hijau -- indikator lama hanya membandingkan total keseluruhan.
- **Keputusan:** dua peringatan masuk ke daftar `issues` (tampil di kotak "Catatan Pemeriksaan", ikut
  konfirmasi saat Simpan/Kirim WA): (1) kategori yg dipakai lebih banyak orang di Penempatan daripada
  jumlah hadirnya di Kekuatan (entri Penggantian tidak dihitung); (2) selisih Total Hadir vs Penempatan
  per rentang waktu, HANYA bila semua orang di Penempatan sudah punya kategori (orang tanpa kategori
  dihitung sepanjang shift, jadi laporan lama/sebagian tidak diberi peringatan palsu). Hanya peringatan --
  tidak memblokir penyimpanan.
- **Implementasi:** `laporan-personel.html` (`hitungData` menerima parameter `shift`,
  `peringatanKategoriWaktu`, `selisihRentangWaktu`).

### PDF Laporan Personel: kolom Jam (Penempatan) rata kanan
- **Status:** Selesai
- **Dicatat:** 2026-10-27
- **Diverifikasi:** render PDF (Playwright) — judul "Jam", jam tiap orang, dan jam di baris "Total
  Penempatan" rata kanan; Tabel Kekuatan tidak diubah. Tidak ada error.
- **Konteks:** permintaan pengguna, bersamaan dgn pertanyaan kenapa Total Hadir 25/24/22 tapi Total
  Penempatan 24/23/21 di rentang 17:00-20:00 pada laporan Regu D 27 Okt (Pagi). Penyebab: Total per
  rentang dihitung dari KATEGORI tiap orang -- Kekuatan menghitung 4 orang berkategori 05:00-17:00
  (IASS PP 2 + IASS NEW PP 2), sedangkan di Penempatan ada 5 orang bertanda 05:00-17:00, jadi setelah
  17:00 Penempatan kehilangan 1 orang lebih banyak. Total di rentang 08:00-17:00 tetap sama (29).
- **Implementasi:** `personel-pdf.js` (`tabelPenempatan`).

### Login/Keluar: selalu ke Beranda + bisa ganti akun dari halaman Pantau Posko
- **Status:** Selesai
- **Dicatat:** 2026-10-27 (hasil audit akun Admin)
- **Diverifikasi:** Playwright — Admin di Pantau Posko -> Keluar -> pindah ke Beranda & tampil pilihan
  Posko/Admin; login Posko -> tetap Beranda; Posko di Laporan Personel -> Keluar -> login Admin -> Beranda;
  buka Pantau Posko tanpa sesi -> gerbangnya kini punya tombol "Pilih peran lain" (pilih Posko -> Beranda);
  sesi aktif membuka Rekap lewat URL langsung TIDAK dipaksa ke Beranda; login di Beranda tetap Beranda.
  Tidak ada error.
- **Konteks:** (1) Halaman Pantau Posko memakai `AVS_gerbangAdminSaja` yang langsung meminta PIN Admin
  tanpa pilihan peran (`gantiPeran:false`), jadi setelah Keluar tidak ada jalan masuk dgn akun lain.
  (2) Setelah login pengguna lanjut di halaman terakhir (gerbang hanya muncul di atas halaman yg sama).
- **Keputusan:** `AVS_KELUAR` kini pindah ke `index.html` (gerbang menampilkan pilihan peran); setelah PIN
  berhasil di gerbang manapun, SELALU diarahkan ke `index.html` (fungsi `keBeranda`, menggantikan
  `alihkanJikaPerlu` yg hanya mengalihkan saat peran tak cocok dgn halaman). Gerbang Admin-saja diberi
  tombol "Pilih peran lain". Catatan: bila sesi habis (idle 1 jam) saat form belum disimpan, setelah PIN
  dialihkan ke Beranda dan browser menampilkan konfirmasi "tinggalkan halaman" (beforeunload) dulu.
- **Implementasi:** `akses.js` saja.

### Pantau Posko: pratinjau laporan disamakan dgn "Lihat" asli + tombol PDF di atas + Pratinjau PDF
- **Status:** Selesai
- **Dicatat:** 2026-10-27 (hasil audit akun Admin)
- **Diverifikasi:** Playwright (peran admin) — teks pratinjau di Pantau Posko vs "Lihat" di halaman asli,
  data uji Personel (jam kategori, absen, Penggantian), Fasilitas (keterangan), Log Book (Kesiapan Tugas):
  ketiganya IDENTIK karakter per karakter. Tombol "Pratinjau PDF" & "Unduh PDF" kini tepat di bawah
  subjudul (di atas isi, `footer` lama dihapus); pratinjau menghasilkan blob `application/pdf` (236 KB),
  modal buka/tutup normal; Kejadian/BAST tetap tanpa tombol PDF. Tidak ada error console/halaman.
  (Tampilan PDF di dalam iframe tidak bisa dilihat di Chromium uji krn tak punya penampil PDF.)
- **Konteks:** audit menemukan pratinjau di `pantau-posko.html` adalah salinan lama: tanpa bagian
  Penempatan, Total Hadir/Penempatan per rentang waktu, "Dibuat oleh", jam kategori di judul, keterangan
  alat (Fasilitas), dan Catatan Kesiapan Tugas (Log Book).
- **Keputusan:** port ulang fungsi "Lihat" terbaru ke `renderLihatPersonel/Fasilitas/Logbook`
  (tetap salinan, bukan modul bersama -- harus disinkronkan manual bila "Lihat" di halaman asli berubah).
  PDF dibangun lewat satu fungsi `susunPdfPantau` dipakai Pratinjau & Unduh supaya pasti sama.
- **Implementasi:** `pantau-posko.html` saja.

### Tata letak formulir Log Book: Serah Terima sejajar, Catatan Kegiatan penuh, isian tumbuh otomatis
- **Status:** Selesai
- **Dicatat:** 2026-10-24 (mockup disetujui, https://claude.ai/artifact/TSfNv3Ym7YGXs8AGRpagTN)
- **Diverifikasi:** Playwright (1366px) — panel Kesiapan Tugas & Serah Terima sama tinggi (315px,
  sebaris); Catatan Kegiatan di baris kedua selebar penuh, tepi kanannya sejajar tepi kanan Serah
  Terima (1336px). Tiap baris Catatan Kegiatan: Waktu, isian, tombol Hapus sama-sama 38px saat isian
  kosong/satu baris; isian teks panjang tumbuh sendiri (58px = 2 baris), dan mengetik teks panjang di
  baris kosong ikut menumbuhkan kotaknya + tersimpan ke `catatanKegiatan`. Tidak ada error.
- **Konteks:** Sebelumnya Serah Terima panel pendek sendiri di kolom kanan (tidak sejajar dgn dua
  panel bertumpuk di kiri), Catatan Kegiatan sempit cuma selebar kolom kiri, dan isian tiap barisnya
  tinggi tetap 58px (lebih tinggi dari kolom Waktu) yang harus diseret manual.
- **Keputusan:** baris 1 grid = Kesiapan Tugas | Serah Terima (`align-items:stretch`, textarea Serah
  Terima `flex:1` mengisi tinggi panel); baris 2 = Catatan Kegiatan `grid-column:1/-1`. Isian Catatan
  Kegiatan pakai teknik CSS grid + bayangan `::after` (isi disalin ke `data-replicated-value` saat
  mengetik) — tinggi diukur CSS, bukan `scrollHeight` via JS, jadi tidak terpengaruh waktu muat font.
  Satu baris = line-height 20px + padding 2×8px + border 2×1px = 38px.
- **Implementasi:** `logbook.html` — markup `.lb-wrap` (panel jadi anak grid langsung, `.lb-serah`,
  `.lb-kegiatan`), CSS `.lb-serah`/`.lb-kegiatan`/`.lb-grow`, `renderCatatan()` membungkus textarea
  dlm `.lb-grow` + `rows="1"` + sinkron `data-replicated-value` di `oninput`.

### Pos Penempatan 1 kolom bertingkat + Kategori/Jam sebaris dgn Jabatan
- **Status:** Selesai
- **Dicatat:** 2026-10-24 (mockup disetujui sebelum dikerjakan,
  https://claude.ai/artifact/XjMoKi9o9k8NfuGRa6PUwA)
- **Diverifikasi:** Playwright — `#penempatanContainer` kini `display:flex;flex-direction:
  column` (bukan grid 2 kolom); urutan kartu Pos sesuai `POS_BAWAAN` (POSKO, CCTV, PSCP,
  LAGs INSPECTION, HBSCP, ...) dari atas ke bawah, tidak lagi terbagi kiri-kanan. Satu baris
  personel kini 6 kolom (`16px minmax(0,1fr) 118px 118px 118px 24px`): No → Nama → Jabatan →
  Kategori → Jam → Hapus — dicek urutan elemen DOM-nya persis begitu. `updateKategoriPos`/
  `updateJenisPos` tetap berfungsi (jam ikut terisi otomatis dari kategori, Penggantian/
  Penambahan tetap tersimpan benar). Tidak ada error console/halaman.
- **Konteks:** Sebelumnya pos tersebar 2 kolom kiri-kanan (dibaca Z: kiri-atas, kanan-atas,
  kiri-bawah, ...) tidak sesuai urutan baku `POS_BAWAAN`, dan field Kategori+Jam ada di baris
  tersendiri di bawah Nama/Jabatan (bukan sebaris), membuat tabel pos jadi 2 baris per orang.
- **Keputusan (dari mockup, 2 revisi):** satu kolom bertingkat atas-bawah sesuai urutan baku;
  Kategori & Jam dipindah sebaris dengan Jabatan (bukan baris terpisah). Revisi mockup: lebar
  kolom Jabatan/Kategori/Jam disamakan (118px) supaya rapi & jam seperti "08:00–20:00" muat
  satu baris tanpa patah (`white-space:nowrap`). Selektor Penggantian/Penambahan (entri ke-2
  dst) TETAP di baris terpisah di bawahnya — tidak diminta pindah.
- **Implementasi:** `laporan-personel.css` (`#penempatanContainer` jadi flex-column; `.dynamic-row`
  grid 6 kolom; `.pos-jam-wrap` dihapus, `.pos-kat`/`.pos-jam` jadi sel grid langsung;
  `.pos-jenis-wrap` grid-column 2/6); `laporan-personel.html` (`renderPenempatan()`: urutan
  markup select Kategori & input Jam dipindah ke antara select Peran dan tombol Hapus,
  menggantikan div `.pos-jam-wrap` pembungkus lama).

### Lokasi "Catatan Kesiapan Tugas" (Log Book): dropdown + ketik manual
- **Status:** Selesai
- **Dicatat:** 2026-10-24 (mockup disetujui sebelum dikerjakan,
  https://claude.ai/artifact/7WUEsySWa7vKtBXtmkQPfA — 2 revisi: awalnya kotak ketik manual
  muncul sbg baris baru di bawah dropdown, diubah jadi menukar dropdown di tempat yang sama)
- **Diverifikasi:** Playwright — default Apel → dropdown "Ruang Kelas Avsec" terpilih; ganti ke
  opsi lain ("Ruang Rapat Posko") → tersimpan benar; pilih "Lainnya (ketik manual)…" → dropdown
  LANGSUNG HILANG digantikan kotak ketik di slot yang sama (bukan baris baru), `lokasi`
  dikosongkan dulu siap diketik; ketik teks bebas → tersimpan; ganti Kegiatan ke Briefing →
  Lokasi otomatis tersarankan ulang "Whatsapp Grup" & KELUAR dari mode ketik manual, mode waktu
  ikut berubah jadi "Waktu" tunggal (bukan rentang Mulai–Selesai); klik tombol ▾ dari mode
  manual → kembali ke dropdown dgn saran sesuai Kegiatan saat ini. Regresi: rekaman LAMA
  (`lokasi` terisi nilai baku spt "Ruang Kelas Avsec") dibuka → dropdown terpilih benar, tidak
  error; rekaman dgn `lokasi` CUSTOM tersimpan (mis. hasil ketik manual sebelumnya, "Aula
  Serbaguna Lt.2") dibuka → otomatis masuk mode ketik manual dgn teks itu ditampilkan, bukan
  hilang diam-diam. Tidak ada error console/halaman.
- **Konteks:** Field Lokasi sebelumnya `<input disabled>` terkunci, otomatis mengikuti
  Kegiatan (Apel → "Ruang Kelas Avsec", Briefing → "Whatsapp Grup") tanpa bisa diubah — padahal
  kegiatan sungguhan kadang di lokasi lain (ruang rapat, lapangan apel sementara, dll).
- **Keputusan:** Lokasi jadi dropdown pilihan (`OPSI_LOKASI`: Ruang Kelas Avsec, Whatsapp Grup,
  Ruang Rapat Posko) + opsi "Lainnya" yang MENGGANTIKAN dropdown jadi kotak ketik bebas di slot
  yang sama (bukan menambah baris, sesuai revisi mockup) — tombol ▾ kecil di sampingnya utk
  kembali ke mode pilih dari daftar. Kegiatan tetap menyarankan Lokasi baku saat diganti (titik
  awal yang masuk akal), tapi tidak lagi MENGUNCI — pengguna bebas menimpanya kapan saja.
  **Efek samping yang harus ditangani:** `waktuTunggal()` (penentu Briefing cuma 1 jam vs Apel
  rentang Mulai–Selesai) sebelumnya dicek dari TEKS Lokasi (`=== 'Whatsapp Grup'`) — sejak teks
  itu bebas diedit, pengecekan itu tidak andal lagi. Diganti dicek dari field **Kegiatan**
  (`kegiatan === 'Briefing'`) yang memang sumber aslinya, konsisten di semua tempat yang
  memakainya (form, ringkasan otomatis, PDF).
- **Implementasi:** `logbook.html` — markup Lokasi (`#ktLokasiSelect` + `#ktLokasiManualWrap`
  dgn `#ktLokasiManual` & tombol kembali), CSS `.kt-lokasi-manual`; `OPSI_LOKASI`/
  `LOKASI_LAINNYA` baru, `opsiLokasiHtml()`/`renderLokasiField()`/`ubahLokasiSelect()`/
  `kembaliKeDropdownLokasi()` baru, var transient `lokasiManualMode` (status tampilan saja,
  TIDAK ikut tersimpan ke data laporan); `waktuTunggal()` & badge ringkasan "Waktu Pelaksanaan"
  diganti dari cek `lokasi === 'Whatsapp Grup'` jadi `kegiatan === 'Briefing'`.
  `logbook-pdf.js` — badge "Waktu Pelaksanaan" di PDF ikut disamakan (`k.kegiatan === 'Briefing'`).

### Bug: rentang tanggal Ketidakhadiran/Kepatuhan Shift baru gabung mulai hari ke-3
- **Status:** Selesai
- **Dicatat:** 2026-10-24
- **Diverifikasi:** Playwright — data uji: Budi Santoso absen "Sakit" di 1 & 2 Okt (berurutan,
  alasan sama) + 5 Okt (terpisah, alasan sama juga) -> SEBELUM perbaikan tabel "Ketidakhadiran
  per Personel" menampilkan tiga tanggal terpisah "1 Okt 26, 2 Okt 26, 5 Okt 26"; SESUDAH
  perbaikan jadi "1-2 Okt 26, 5 Okt 26" sesuai harapan. Kasus kontrol: Andi Wijaya absen Izin
  di 10 Okt lalu Cuti Tahunan di 11 Okt (berurutan TAPI alasan beda) tetap benar sbg dua baris
  terpisah ("10 Okt 26" & "11 Okt 26"), tidak ikut tergabung. Regresi: `rekap.html` dimuat ulang
  tanpa data (localStorage kosong) -> bagian "Kepatuhan Pelaporan Shift" (pemakai fungsi yang
  sama) tetap tampil wajar, tidak ada error console/halaman.
- **Konteks:** Ditemukan saat meninjau permintaan pengguna: "tanggal keterangan hari tidak
  masuk tidak pakai logika rentang seperti tanggal bermasalah — berturut dengan alasan yang
  sama pakai rentang, contoh 1-2 Okt 26". Penyebabnya: `ringkasTanggalList` (`rekap.js`,
  dipakai tabel "Ketidakhadiran per Personel" DAN daftar tanggal "Kepatuhan Pelaporan Shift")
  sengaja ditulis baru menggabung jadi rentang kalau LEBIH DARI 2 hari berurutan
  (`j - i + 1 > 2`, baru mulai di hari ke-3) — beda dari `gabungkanCatatan` (data.js, "Alat
  Bermasalah", lihat entri di bawah) yang sudah diperbaiki sehari sebelumnya utk mulai
  menggabung sejak 2 kemunculan berurutan. Akibatnya tepat 2 hari berurutan (persis contoh
  pengguna "1-2 Okt") tetap ditulis terpisah "1 Okt 26, 2 Okt 26".
- **Keputusan:** turunkan ambang jadi 2+ hari berurutan (`j - i + 1 > 1`), menyamakan
  `ringkasTanggalList` dengan `gabungkanCatatan` — keduanya kini konsisten: gabung mulai dari
  kemunculan ke-2 yang berurutan tanpa jeda, bukan baru di kemunculan ke-3.
- **Implementasi:** `rekap.js` — `ringkasTanggalList`, ganti `j - i + 1 > 2` jadi
  `j - i + 1 > 1`; perbarui komentar penjelasnya.

### Bug: rentang tanggal "Alat Bermasalah" di Rekap tidak mengecek jeda hari
- **Status:** Selesai
- **Dicatat:** 2026-10-24
- **Diverifikasi:** Playwright — panggil `AVS_DATA.statFasilitasRentang` langsung dgn data
  rekaan: alat "Rusak" di 1 Okt (keterangan "Bunyi berisik"), lalu "Baik" (tidak bermasalah)
  di 2-3 Okt, lalu "Rusak" lagi di 4 Okt dgn keterangan PERSIS SAMA -> SEBELUM perbaikan
  akan jadi satu baris "1-4 Okt 26"; SESUDAH perbaikan jadi DUA baris terpisah ("2026-10-01"
  & "2026-10-04", masing-masing `kali:1`), krn ada jeda hari di tengah. Kasus kontrol tetap
  benar: 8-9-10 Okt berurutan tanpa jeda & keterangan sama -> tetap satu baris rentang
  "8-10 Okt 26" (`kali:3`); laporan Pagi & Malam di tanggal yang SAMA (15 Okt, dua shift) ->
  tetap digabung jadi satu baris tanggal tunggal (`kali:2`), tidak dianggap berjeda. Regresi:
  `rekap.html` dimuat ulang dgn data Fasilitas tersimpan -> tidak ada error console/halaman.
- **Konteks:** Ditemukan saat meninjau apakah logika rentang tanggal ("1-4 Okt 26") pada
  Rekap diterapkan konsisten di semua tempat yang punya keterangan waktu. Ternyata ADA 3
  tempat yg pakai pola ini (Alat Bermasalah di Fasilitas, Alasan Ketidakhadiran di Personel,
  daftar tanggal di Kepatuhan Pelaporan Shift), tapi cuma 2 dari 3 (`ringkasTanggalList` di
  `rekap.js`, dipakai Ketidakhadiran & Kepatuhan Shift) yang betul-betul mengecek jeda hari
  (`berurutanSebulan`, selisih harus persis H+1 kalender) sebelum menggabung jadi rentang.
  `gabungkanCatatan` (di `data.js`, dipakai Alat Bermasalah) cuma mengecek "kemunculan
  berurutan dalam daftar laporan bermasalah alat itu" + bulan sama + nilai sama, TANPA
  mengecek jeda hari kalender — krn entri `catatan` cuma ditambahkan saat alat itu memang
  dilaporkan bermasalah (hari alat itu "Baik" tidak menghasilkan entri sama sekali), alat yg
  bermasalah di tgl 1 lalu baik-baik saja di tgl 2-3 lalu bermasalah lagi di tgl 4 dgn
  keterangan sama persis akan salah tergabung jadi "1-4 Okt 26" — menyiratkan bermasalah
  terus-menerus 4 hari, padahal sebenarnya sempat baik di tengah.
- **Keputusan:** tambah pengecekan jeda hari (`tanpaJedaHari`, selisih kalender ≤1 hari dari
  `akhir` grup sebelumnya ke `tanggal` kemunculan berikutnya — mengizinkan hari yang SAMA utk
  laporan Pagi+Malam sehari, dan H+1 persis utk hari berikutnya) ke `gabungkanCatatan`,
  SELARAS dgn logika `berurutanSebulan` yang sudah dipakai di dua tempat lain. Begitu ada
  jeda ≥2 hari, baris baru dimulai meski Kondisi/Status/Keterangan masih persis sama.
- **Implementasi:** `data.js` — fungsi baru `tanpaJedaHari(isoAkhir, isoBerikutnya)`;
  `gabungkanCatatan` menambahkan `berurutan` sbg syarat ke-3 (selain `bulanSama` &
  `nilaiSama`) sebelum menggabung baris catatan.

### Penggantian/Penambahan personel per pos + rincian Total per rentang waktu (PDF/WA/Lihat)
- **Status:** Selesai
- **Dicatat:** 2026-10-23 (didiskusikan & mockup disetujui sebelum dikerjakan, lanjutan
  langsung dari entri "Riwayat pergantian personel per pos" di bawah)
- **Diverifikasi:** Playwright — skenario gabungan: pos SSCP diisi Andi (kategori ORGANIK
  PJD 06:00–18:00, entri pertama — tanpa selektor) lalu Budi (kategori IASS PAGI
  08:00–20:00, entri ke-2, ditandai **Penggantian**); pos WALKING PATROL diisi Dedi (tanpa
  kategori, entri pertama) lalu Eko (kategori IASS PP 05:00–17:00, entri ke-2, ditandai
  **Penambahan**). Hasil: status bar "TOTAL PENEMPATAN: 3 PERSONEL (1 pergantian tidak
  dihitung)" (Budi dikecualikan dari hitungan total sederhana, Andi+Dedi+Eko = 3); field
  `jenis` tersimpan benar per entri. Rincian waktu (dihitung dari `hitungData`/
  `AVS_rincianWaktu` langsung, angka dicocokkan manual): Total Hadir 30 Personel
  (08:00–17:00) → 25 (17:00–18:00, IASS PP 5 org selesai) → 15 (18:00–20:00, ORGANIK PJD 10
  org selesai); Total Penempatan 4 Personel (08:00–17:00, Andi+Budi+Dedi+Eko tumpang
  tindih) → 3 (17:00–18:00, Eko selesai) → 2 (18:00–20:00, Andi selesai) — baris-baris ini
  identik persis di tiga tempat: PDF (tabel "I. Kekuatan Personel" & "II. Penempatan
  Personel"), teks WA (`generateReportTextFromData`), dan drawer "Lihat"
  (`renderLihatHTML`, kini menerima parameter `shift`). PDF: kolom "Jam" pada "II.
  Penempatan Personel" terpisah dari kolom "Personel"; lebar kolom kedua tabel (W1=34%,
  W2=11%, W3=11%, W4=11%, W5=33%, `table-layout:fixed`) sama persis shg batas kolom kedua
  tabel sejajar saat ditumpuk; label "Total Hadir"/"Total Penempatan" rata kanan, angka
  Hadir segaris kolom "Hadir", angka Penempatan segaris kolom "Personel", waktu di kolom
  Keterangan/Jam. Regresi: rekaman LAMA (tanpa field `jenis`/`kategoriId`/`jam` sama
  sekali) tidak error di `hitungData`/WA/Lihat/PDF — jatuh balik ke baris Total tunggal
  (tanpa rincian waktu) krn kategori tanpa `mulai`/`selesai` diperlakukan sebagai
  "sepanjang shift" oleh `AVS_rincianWaktu`.
- **Konteks:** Dua masalah terkait dari diskusi yang sama dengan entri "Riwayat
  pergantian personel" di bawah: (1) saat satu pos diisi 2+ nama krn pergantian jam dinas
  (bukan penambahan personel sungguhan), "Total Penempatan" jadi lebih besar dari "Total
  Hadir" shg status balance keliru tampil "Kelebihan Penempatan"; (2) satu angka Total
  Hadir/Penempatan di akhir laporan tidak mencerminkan bahwa jumlah personel yang
  sebenarnya bertugas BERUBAH sepanjang shift mengikuti jam kategori masing-masing (mis.
  pola umum: shift malam ada penambahan jam 05:00 & 07:00; shift pagi ada
  penambahan/pengurangan jam 09:00 & 17:00/19:00).
- **Keputusan:**
  - Selektor **"Penambahan" / "Penggantian"** (radio, default Penambahan) ditambahkan di
    bawah baris Kategori/Jam, HANYA untuk entri ke-2 dst per pos (entri pertama tidak
    punya selektor — selalu dihitung). "Penggantian" dikecualikan dari "Total Penempatan"
    pada status bar (supaya tidak salah tampil "Kelebihan Penempatan" saat satu orang
    digantikan orang lain di jam berbeda dalam pos yang sama); "Penambahan" dihitung
    normal. Riwayat (nama+jam) tetap tampil LENGKAP di semua tempat (web/WA/Lihat/PDF)
    terlepas dari status ini — selektor ini HANYA memengaruhi satu angka ringkasan.
  - Selektor ini SENGAJA tidak memengaruhi perhitungan rincian per rentang waktu — sebuah
    pergantian sungguhan (jam kategori berurutan, tidak tumpang tindih) otomatis TIDAK
    dobel-hitung oleh algoritma irisan waktu apa pun nilai `jenis`-nya, sedang sebuah
    penambahan sungguhan (jam tumpang tindih) otomatis MEMANG dihitung ekstra — kedua
    mekanisme ini saling melengkapi, bukan kontradiktif.
  - Algoritma **rincian waktu** (`segmentasiWaktu`/`AVS_rincianWaktu`, satu-satunya sumber
    dipakai bersama oleh PDF/WA/Lihat lewat `personel-pdf.js`, dimuat lebih dulu di
    `laporan-personel.html`): kumpulkan semua titik waktu mulai/selesai (jam kategori utk
    Kekuatan berbobot jumlah hadir per kategori, jam kategori personel utk Penempatan
    berbobot 1 per orang), potong jadi sub-interval, jumlahkan bobot tiap sub-interval,
    gabung sub-interval berdampingan yang jumlahnya sama. Kategori yang mulai sebelum awal
    shift (mis. 05:00 pada shift 08:00–20:00) dicocokkan lewat percobaan offset
    `[0, -1440, +1440]` menit dipilih irisan terbesar dgn jendela shift — benar menangani
    kategori yang mulai lebih awal, lebih larut, atau melewati tengah malam. Entri tanpa
    kategori/jam tetap (field kosong) diperlakukan sebagai **sepanjang shift**
    (keputusan eksplisit, bukan ambigu). **Penting:** perhitungan ini SELALU pakai jam
    BAKU kategori (`mulai`/`selesai` terstruktur), BUKAN field "Jam" bebas-teks yang
    mungkin sudah diedit manual oleh pengisi laporan.
  - PDF "I. Kekuatan Personel": baris "Total Hadir" tunggal diganti beberapa baris sesuai
    rentang waktu (dari rincian di atas, berbobot headcount per kategori). PDF "II.
    Penempatan Personel": field "Jam" dipindah ke kolom tersendiri (bukan inline dgn
    nama); baris "Total Penempatan" tunggal diganti beberapa baris rentang waktu serupa.
- **Implementasi:** `personel-pdf.js` (`segmentasiWaktu`/`overlapDenganShift`/
  `parseJamShift`/`waktuKeMenit`/`keJamWallclock`, diekspos `root.AVS_rincianWaktu`;
  `tabelKekuatan`/`tabelPenempatan` dirombak dgn lebar kolom W1–W5 bersama); 
  `laporan-personel.html` (field `jenis` di `normReport`, markup selektor Penggantian/
  Penambahan di `renderPenempatan` utk entri ke-2 dst, `updateJenisPos`, `hitungData`
  mengecualikan `jenis==='penggantian'` dari `totalPenempatan` & mengembalikan
  `pergantianCount`, `calculateTotals` menampilkan catatan "(N pergantian tidak
  dihitung)", `rincianHadirWaktu`/`rincianPenempatanWaktu` memanggil `AVS_rincianWaktu`,
  `generateReportTextFromData` & `renderLihatHTML` (kini menerima parameter `shift`)
  menampilkan baris rincian multi-waktu dgn fallback ke baris tunggal lama); 
  `laporan-personel.css` (`.pos-jenis-wrap` utk selektor radio).

### Catatan Kesiapan Tugas (Apel/Briefing) di Log Book + waktu manual + rapikan PDF
- **Status:** Selesai
- **Dicatat:** 2026-10-23
- **Diverifikasi:** Playwright — dropdown Pemimpin terisi benar dari Personel posisi
  POSKO; Lokasi ikut berubah otomatis saat Kegiatan diganti (Apel/Briefing); entri
  baru Catatan Kegiatan punya jam kosong (bukan auto jam sekarang); data tersimpan &
  termuat ulang benar; drawer "Lihat" & PDF menampilkan bagian Kesiapan Tugas dengan
  benar, termasuk judul PDF "Log Book Harian". Regresi: record LAMA tanpa field
  `kesiapanTugas` tetap tampil "Belum diisi" (tidak error) di drawer maupun PDF; form
  baru/kosong tidak error (dropdown Pemimpin cuma "— pilih —").
- **Keputusan (mockup disetujui, https://claude.ai/artifact/Ntu8ie1xLKCqbTEXkrvaBk):**
  - Panel baru **"Catatan Kesiapan Tugas"** di `logbook.html`, ditaruh sebelum panel
    "Catatan Kegiatan". **SATU kartu tetap** per laporan (bukan list berulang) — tidak
    ada tombol tambah/hapus.
  - Field: **Kegiatan** (dropdown Apel/Briefing) — **Lokasi** otomatis mengikuti
    Kegiatan (Apel → "Ruang Kelas Avsec", Briefing → "Whatsapp Grup", field terkunci) —
    **Pemimpin** (dropdown, sumbernya nama personel di posisi POSKO pada Laporan
    Personel utk tanggal+shift+regu yang sama — pola sama seperti "Disusun Oleh") —
    **Materi** (teks manual) — **Waktu Pelaksanaan** (jam mulai s.d. jam selesai).
  - **Catatan Kegiatan** (sudah ada): tombol "+ Tambah Catatan Waktu" **tidak lagi
    otomatis mengisi jam sekarang** — kolom jam kosong, wajib diisi manual.
  - **PDF Log Book** (`logbook-pdf.js`): judul diubah dari "Log Book Serah Terima"
    jadi **"Log Book Harian"**; bagian "Catatan Kesiapan Tugas" ditambahkan tepat
    sebelum "Catatan Kegiatan"; skala tipografi dirapikan (judul 14pt, label kotak
    identitas 6.5pt kapital+spasi huruf, nilai 10pt tebal, judul seksi 9.5pt kapital +
    garis bawah tipis, isi 8.5–9pt, footer 6.5pt) — sebelumnya semua ukuran berkerumun
    di 8.5–11pt.
- **Lingkup:** `logbook.html` + `logbook-pdf.js` saja. Drawer pratinjau WEB milik
  Pantau Posko (`pantau-posko.html`, fungsi `renderLihatLogbook` miliknya sendiri,
  BUKAN PDF) belum ikut diperbarui menampilkan Catatan Kesiapan Tugas — PDF yang
  diunduh dari Pantau Posko tetap ikut (memakai `buildLogbookPdfHTML` yang sama),
  cuma pratinjau teks di drawer web-nya yang belum. Beri tahu kalau ingin disamakan.

### 1. Unduh PDF dari drawer pratinjau (ikon mata) di Pantau Posko — Personel/Fasilitas/Logbook
- **Status:** Selesai
- **Diverifikasi:** mock-server + Playwright — klik mata → tombol Unduh PDF muncul →
  berkas PDF benar-benar terunduh; utk Fasilitas (shift remote-only), "Disusun Oleh"
  terisi nama yang benar (dari `gabunganTerkini.personel`, bukan kosong).
- **Dicatat:** 2026-10-22
- **Konteks:** Admin yang klik ikon mata di Pantau Posko cuma melihat pratinjau web
  (`bukaPratinjau()`), tidak bisa mengunduh PDF-nya langsung dari situ — harus minta
  Posko mengunduhkan sendiri.
- **Temuan saat audit kelayakan:** `personel-pdf.js`/`fasilitas-pdf.js`/`logbook-pdf.js`
  adalah modul murni (bangun HTML dari data record), tidak terikat ke halaman tertentu —
  `pantau-posko.html` sudah punya record lengkapnya di `gabunganTerkini`, jadi bisa
  dipakai lagi. TAPI: PDF Fasilitas & Log Book mencari laporan Personel (Log Book juga
  Fasilitas) yang cocok tanggal+shift+regu untuk mengisi "Disusun Oleh" & ringkasan —
  pencarian itu (`AVS.cariLaporanPersonel`, `AVS.infoPembuatDariPersonel` di `shell.js`)
  SELALU membaca `localStorage` lokal saja, bukan data gabungan. Tanpa perbaikan, PDF
  utk shift yang dilaporkan dari posko LAIN akan punya "Disusun Oleh" kosong.
- **Rencana perbaikan:** muat `html2pdf.bundle.min.js` + 3 modul `*-pdf.js` di
  `pantau-posko.html`; tambah tombol "Unduh PDF" di drawer pratinjau; beri
  `AVS.cariLaporanPersonel`/`AVS.infoPembuatDariPersonel` parameter opsional "daftar
  data" (default: tetap baca lokal seperti sekarang, tidak mengubah 3 halaman editor)
  supaya Pantau Posko bisa mengoper `gabunganTerkini.personel` ke situ.
- **Lingkup:** Personel, Fasilitas, Log Book saja pada tahap ini (lihat #2 di bawah
  utk Kejadian & BAST — berkaitan tapi punya kerumitan tersendiri).

### 2. Kolom keterisian Kejadian & BAST di tabel Pantau Posko (opsional, tampilkan "Nihil")
- **Status:** Selesai
- **Diverifikasi:** mock-server + Playwright — record Kejadian/BAST remote-only tampil
  "Terisi" + ikon mata di baris shift yang benar (BAST dibuktikan masuk baris Malam
  krn jam 21:15), drawer menampilkan isi teks yang benar, tidak ada tombol Unduh PDF.
- **Dicatat:** 2026-10-22
- **Keputusan final:** di tabel Pantau Posko, di samping kolom Log Book, tambah kolom
  Kejadian dan BAST — tidak wajib terisi. Terisi → ikon mata (**pratinjau drawer SAJA,
  TANPA tombol Unduh PDF** — dibatalkan oleh pengguna, lihat alasan di bawah). Tidak
  terisi → tulisan "Nihil".
- **Kenapa Unduh PDF dibatalkan utk Kejadian/BAST di sini (meski secara teknis
  memungkinkan & sederhana — lihat catatan teknis di bawah):** karena sinkronisasi
  Kejadian hanya membawa TEKS (lihat entri sinkronisasi di bawah — foto/tanda tangan
  SENGAJA dibuang sebelum dikirim, demi batas 50.000 karakter/sel Google Sheets), PDF
  yang dibangun dari data gabungan di Pantau Posko tidak akan identik dengan PDF asli
  dari akun Posko (hilang bagian foto lampiran & tanda tangan). Pengguna memutuskan
  lebih baik TIDAK ada tombol Unduh PDF sama sekali di sini daripada ada tombol yang
  hasilnya berbeda/kurang dari yang diharapkan — drawer pratinjau teks saja sudah cukup.
- **Keputusan BAST:** baris shift ditentukan dari jam `waktu` BAST itu sendiri — sebelum
  20:00 = baris shift Pagi, 20:00 ke atas = baris shift Malam.
- **Rencana perbaikan:** perluas `D.statusPantauPosko()` (`data.js`) menerima daftar
  kejadian juga (hasil gabungan `AVS_SYNC.gabung()`, sama pola seperti Personel/
  Fasilitas/Logbook), tambah 2 kolom di `pantau-posko.html`, drawer pratinjau pakai
  render yang sudah ada di `kejadian.html` (disederhanakan utk web, bukan PDF).
- **Prasyarat:** entri "Sinkronisasi Kejadian & BAST" di bawah harus dikerjakan dulu
  (reaktivasi, Opsi A) — tanpa itu kolom ini cuma mencerminkan data lokal Admin sendiri.

### 3. Hilangkan menu "Laporan Kejadian" dari navigasi akun Admin
- **Status:** Selesai
- **Catatan implementasi:** menghapus item ini dari `MENU_ADMIN` (3 item persis
  JUMLAH_TETAP) membuka bug lama di `renderNav()` yang akan menduplikasi menu terakhir
  (slot "dinamis" jatuh ke item yang sudah tampil di "tetap") -- diperbaiki sekaligus
  (`bacaDinamis`/`renderNav` sekarang aman utk menu sepanjang berapa pun).
- **Diverifikasi:** Playwright — menu Admin tampil [Beranda, Pantau Laporan, Rekap,
  Jadwal Dinas] tanpa duplikat & tanpa ikon overflow; menu Posko tidak berubah.
- **Dicatat:** 2026-10-22
- **Rencana:** di `MENU_ADMIN` (`shell.js`), hapus entri `kejadian`. Menu Posko
  (`MENU_POSKO`) tidak berubah — Posko tetap punya akses Laporan Kejadian seperti
  sekarang.
- **Catatan:** `kejadian.html` sendiri memakai gerbang umum (`AVS_gerbangUtama`, bukan
  admin-only) — Admin masih BISA membuka halaman itu lewat URL langsung/bookmark kalau
  tahu alamatnya, cuma tidak ada lagi tautannya di menu. Perlu dikonfirmasi apakah itu
  cukup (sesuai permintaan: "hilangkan **menu**"), atau Admin juga harus diblokir total
  dari halaman itu (perlu gerbang baru, beda dari sekadar menyembunyikan menu).

### 4. Kolom Kondisi/Status/Keterangan pada "Alat Bermasalah" di Rekap
- **Status:** Selesai
- **Diverifikasi:** Playwright — 1 alat rusak 2x dgn keterangan & tanggal berbeda
  tampil sbg 2 baris-dalam di bawah nomor yang sama (rowspan benar), kolom Kondisi/
  Status/Keterangan terisi benar per kemunculan.
- **Dicatat:** 2026-10-22 (diperjelas 2026-10-22)
- **Keputusan final — susunan kolom:** `# | Item | Pos | Kali | Kondisi | Status | Keterangan`.
  - Kolom **"Jenis"** yang ada sekarang (isinya campuran "Rusak"/"Tidak Digunakan")
    **diganti nama jadi "Kondisi"**, isinya khusus **Baik/Rusak** — sesuai field
    `kondisi` yang sudah ada di form Laporan Fasilitas (bentuk A).
  - Kolom baru **"Status"**: **Digunakan/Tidak Digunakan** — sesuai field `status`
    yang sudah ada di form Laporan Fasilitas (bentuk A). Diletakkan ANTARA Kondisi
    dan Keterangan.
  - Kolom baru **"Keterangan"**: teks keterangan asli dari laporan.
  - Kalau alat yang sama (nomor urut yang sama) punya LEBIH DARI SATU kemunculan
    dengan Kondisi/Status/Keterangan berbeda-beda, semua kemunculan itu ditampilkan
    sebagai baris-dalam di bawah nomor yang sama (rowspan pada # /Item/Pos/Kali),
    masing-masing baris-dalam punya Kondisi, Status, Keterangan, DAN tanggal
    laporannya sendiri (supaya tetap bisa dibedakan laporan kapan):
    ```
    [Kondisi 1] [Status 1] [Keterangan 1] [Tanggal 1]
    [Kondisi 2] [Status 2] [Keterangan 2] [Tanggal 2]
    ```
  - Mockup: lihat bagian #5 di https://claude.ai/artifact/Hyh9e8oeG4xDcksj8eWRMH
- **Rencana perbaikan:** kartu "Alat Bermasalah" di Rekap dipakai lewat
  `D.statFasilitasRentang()` (`data.js`) + `tabelFasilitas()` (`rekap.js`) — BUKAN
  fungsi `statFasilitas()`/`tabelFasilitasRingkas()` yang dipakai kartu serupa di
  Beranda (beda fungsi, scope perbaikan ini hanya di Rekap sesuai permintaan).
  `statFasilitasRentang()` saat ini hanya mengagregasi `jumlah`/`jenis` (digabung
  Rusak+Tidak Digunakan jadi satu label) per alat — perlu diubah menyimpan array
  kemunculan `[{ tanggal, kondisi, status, keterangan }]` per alat (field `kondisi`/
  `status`/`keterangan` sudah ada di item Fasilitas bentuk A, tinggal dibaca apa
  adanya), lalu `tabelFasilitas()` dirender ulang dgn `rowspan` per alat.

### 5. Kartu "Shift Belum Lengkap" di Beranda jadi "Kepatuhan Grup" (breakdown per Regu)
- **Status:** Selesai
- **Dicatat:** 2026-10-22 (diperjelas 2026-10-22)
- **Catatan implementasi (berubah dari rencana awal):** ternyata Rekap SUDAH punya
  widget "Kepatuhan Grup" yang lengkap (`cincinKepatuhan`/`grafikKepatuhanPerGrup`/
  `reguBertugasJadwal` di `rekap.js`, sudah ada sebelum sesi ini) -- 4 cincin progres
  per regu, regu tiap shift dipetakan dari Jadwal Dinas yang sudah diunggah
  (`localStorage['savedJadwalDinas']`), BUKAN dari field `regu` di laporan. Ini jauh
  lebih akurat daripada rencana donat-komposisi di bawah (yang tidak punya cara
  mengetahui regu yang BERTUGAS pada shift tanpa laporan sama sekali) -- jadi widget
  ini DIPORTING ke `beranda.js` apa adanya (bukan dibuat ulang dgn `grafikDonat`),
  termasuk aturan "-" abu-abu utk regu yang Jadwal Dinas bulan itu belum diunggah.
- **Keputusan:** judul & ISI kartu "Shift Belum Lengkap" di Beranda diganti jadi
  "Kepatuhan Grup" — isinya breakdown **per Regu (A/B/C/D)**, bukan lagi 3 baris per
  jenis laporan (Personel/Fasilitas/Log Book) seperti sekarang. Ditampilkan sebagai
  **grafik donat** (gaya & pola sama seperti donat yang sudah ada di Rekap/Beranda,
  mis. `grafikDonat`/`grafikDonatPos`) — satu warna per regu + legenda persentase
  kelengkapan di sampingnya, bukan 4 baris progres linear. Saat ikon mata diklik,
  modal yang terbuka TETAP menampilkan "Shift Belum Lengkap" apa adanya (tabel yang
  sudah ada, `tabelKepatuhanPenuh`) — jadi hanya tampilan kartu ringkasnya yang berubah
  sudut pandang & bentuk grafik, detail di modal tidak berubah.
  - Mockup (arah awal, sebelum ditemukan widget Rekap yang sudah ada): bagian #6 di
    https://claude.ai/artifact/Hyh9e8oeG4xDcksj8eWRMH
- **Diverifikasi:** Playwright — data uji dgn Jadwal Dinas (Regu A piket Pagi, Regu B
  piket Malam) + laporan sebagian lengkap: cincin Regu A=50%, Regu B=0%, C/D="-" (tak
  ada jadwal) — sesuai hitungan manual. Tampilan identik Admin vs Posko (dicek HTML
  sama persis). Modal "lihat semua" tetap tabel shift belum lengkap, tidak berubah.
- **Syarat:** tampilan Beranda akun Posko & Admin harus tetap identik (dicek: SAAT INI
  memang sudah identik — `beranda.js` tidak punya percabangan berdasar peran sama
  sekali; kartu baru ini juga tidak boleh beda antar peran).
- **Rencana perbaikan:** `kepatuhanRentang()` (`data.js`) saat ini menghitung
  kepatuhan per JENIS laporan (dipakai `renderKepatuhanIndikator`) — perlu fungsi
  baru (atau perluasan) yang mengelompokkan hasil per REGU: dari shift-shift yang
  jatuh tempo pada rentang terpilih, hitung per regu berapa yang lengkap vs belum
  (gabungan 3 jenis laporan), lalu kartu baru menampilkan 4 baris progres (Regu
  A/B/C/D) menggantikan 3 baris jenis yang ada sekarang.

### Bug: tanggal mundur/maju satu hari saat impor Jadwal Dinas dari Excel (sheet tipe GRUP)
- **Status:** Selesai
- **Dicatat:** 2026-10-21
- **Konteks:** Pengguna melaporkan setelah mengunggah Excel jadwal dinas, tanggal yang
  seharusnya "Libur" di kalender web malah tampil "Masuk Pagi" — kode shift tergeser satu
  hari dari tanggal aslinya.
- **Masalah ditemukan:** di `jadwal-dinas-import.js`, fungsi `parseSheetGrup()` (dipakai
  sheet tipe GRUP, mis. ROSTER ORGANIK & IASS — sheet tipe DATAR mis. NEW IASS TIDAK
  terdampak karena tidak memakai objek `Date` sama sekali, hanya angka 1-31 polos), baris:
  ```js
  jadwal[isoTanggal(date.getFullYear(), date.getMonth(), date.getDate())] = kode.toUpperCase();
  ```
  `date` adalah objek `Date` hasil `XLSX.read(..., { cellDates: true })` (SheetJS 0.18.5,
  `lib/xlsx.core.min.js`). Dibuktikan lewat reproduksi langsung (bikin file Excel dgn
  serial tanggal bersih/tanpa pecahan, baca ulang dgn library yang sama): di zona waktu
  **Asia/Jakarta (WIB)**, objek `Date` yang dihasilkan SheetJS untuk serial tanggal
  tersebut melenceng beberapa detik SEBELUM tengah malam yang dimaksud (bukan pas tengah
  malam) — kemungkinan besar imbas offset historis zona waktu Jakarta era 1899 yang
  dipakai SheetJS sbg basis perhitungan serial. Akibatnya `getFullYear()/getMonth()/
  getDate()` (pembaca waktu LOKAL) membaca tanggal SATU HARI LEBIH MUNDUR dari yang
  sebenarnya — kode shift tanggal 2 tersimpan ke kunci ISO tanggal 1, kode tanggal 3 ke
  tanggal 2, dst. Tidak muncul di UTC atau zona waktu lain yang sudah dicoba (hanya WIB).
- **Keputusan:** disetujui untuk diperbaiki.
- **Rencana perbaikan:** sebelum membaca tanggal dari objek `Date` tsb, geser dulu ke
  tengah hari (+12 jam) supaya kemelesetan beberapa detik/menit itu tidak pernah
  melompati batas hari, baru baca `getFullYear()/getMonth()/getDate()` dari hasil
  geseran itu. Perbaikan lokal di satu fungsi saja, tidak mengubah `XLSX.read()` atau
  cara deteksi sel tanggal (`instanceof Date`).
- **Dampak ke pengguna:** jadwal yang SUDAH terlanjur diunggah dgn tanggal salah (sheet
  tipe GRUP) perlu diunggah ulang setelah perbaikan ini dipasang — perbaikan ini tidak
  mengoreksi data yang sudah tersimpan, hanya mencegah kesalahan yang sama terulang pada
  unggahan berikutnya.
- **Diverifikasi:** reproduksi manual dgn `lib/xlsx.core.min.js` (versi persis yang
  dipakai web ini) di TZ=Asia/Jakarta, TZ=UTC, dan TZ=America/New_York — sebelum
  perbaikan: tanggal mundur satu hari di WIB (benar di UTC/New_York). Sesudah
  perbaikan: benar di ketiganya. Diverifikasi juga lewat `praProsesWorkbook()` yang
  sebenarnya (bukan cuma fungsi tanggalnya saja) dengan sheet GRUP tiruan (5 kolom
  tanggal berurutan + legenda) di ketiga zona waktu tsb — hasil akhir `jadwal{}` persis
  cocok dengan tanggal aslinya di Excel.

### Pulihkan (restore) di Rekap belum ikut tersinkron ke server (sync GAS)
- **Status:** Selesai
- **Dicatat:** 2026-10-20
- **Konteks:** Setelah fitur sinkronisasi lintas perangkat (Google Apps Script) dipasang
  di Pantau Posko, Rekap, dan Beranda (lihat `sync.js`, `AVS_SYNC`), muncul pertanyaan:
  kalau Admin **Memulihkan** data dari berkas cadangan (`Rekap.impor()`), apakah data itu
  ikut menyebar lagi ke Posko di perangkat lain?
- **Masalah ditemukan:** Tidak. `impor()` di `rekap.js` menulis langsung ke
  `localStorage` (`timpaLS()`) dan IndexedDB (`timpaKejadianDB()`) milik browser Admin itu
  sendiri saja — berbeda dari jalur simpan normal (`saveReport()` di 3 halaman editor)
  yang selalu memanggil `AVS_SYNC.kirim()` setelah simpan lokal berhasil. Akibatnya,
  laporan yang dipulihkan di Admin **tidak otomatis terkirim ke Google Sheet**, sehingga
  **tidak muncul di Posko** (atau Admin PC lain) sampai laporan itu disimpan ulang secara
  manual lewat jalur normal.
  - Catatan tambahan (bukan bug baru, tapi berkaitan): proses timpa ini juga tidak
    membandingkan `diperbaruiPada` — beda dari `AVS_SYNC.gabung()` yang memang
    membandingkan waktu untuk menentukan versi mana yang menang. Jadi memulihkan cadangan
    yang lebih lama dari data yang sedang aktif bisa menimpanya jadi versi lama, tanpa
    peringatan. (Tidak menyebabkan data dobel — penimpaan tetap berdasarkan `id` yang
    sama — tapi berisiko menimpa versi yang lebih baru.)
- **Keputusan:** disetujui untuk diperbaiki — Pulihkan harus ikut menyinkronkan data yang
  berhasil dipulihkan ke seluruh pihak (Posko & Admin PC lain), bukan cuma ke perangkat
  Admin yang memulihkan.
- **Rencana perbaikan:** di `impor()` (`rekap.js`), setelah `timpaLS()`/`timpaKejadianDB()`
  berhasil menyimpan tiap record secara lokal, panggil juga `AVS_SYNC.kirim(jenis, record)`
  untuk tiap record yang berhasil dipulihkan (jenis `personel`/`fasilitas`/`logbook`) —
  mengikuti pola aditif yang sama seperti 3 halaman editor. Untuk Kejadian/BAST, lihat
  dulu apakah perlu diskusi terpisah (lihat entri terkait foto lampiran di bawah) sebelum
  diikutkan, karena record Kejadian bisa membawa foto base64 yang belum aman dikirim ke
  backend Google Sheet saat ini.
- **Dampak ke pengguna:** tidak ada perubahan perilaku untuk yang belum memasang
  sinkronisasi (`AVS_SYNC.aktif() === false`) — perbaikan ini murni menambah pengiriman
  di belakang layar, memakai pola aman (antrian retry) yang sudah ada.
- **Bug tersembunyi yang ditemukan & ikut diperbaiki saat verifikasi:** `flush()` di
  `sync.js` menyimpan salinan antrian LOKAL (basi) di awal, lalu menimpa SELURUH antrian
  di `localStorage` dengan salinan itu setiap kali satu entri berhasil terkirim. Karena
  `impor()` memanggil `AVS_SYNC.kirim()` tiga kali beruntun (Personel, Fasilitas, Log Book)
  dalam satu tick yang sama, entri ke-2 & ke-3 yang baru ditambahkan ke antrian SELAGI
  entri ke-1 masih dikirim (fetch belum selesai) ikut tertimpa/hilang — hanya entri
  pertama yang benar-benar terkirim ke server. Diperbaiki dengan membuat `flush()` selalu
  membaca ulang antrian dari `localStorage` di tiap putaran, dan menghapus HANYA entri
  yang baru sukses terkirim (`hapusDariAntrian()`) — bukan menimpa seluruh antrian dengan
  snapshot lama. Ini juga memperbaiki potensi bug yang sama kalau pengguna menyimpan
  beberapa laporan sangat berdekatan waktunya di 3 halaman editor.
- **Diverifikasi:** mock-server + Playwright — Pulihkan 1 record tiap jenis (Personel/
  Fasilitas/Log Book) dari berkas cadangan, ketiganya terkonfirmasi sampai di server
  (sebelum perbaikan `flush()`, hanya 1 dari 3 yang sampai). Kejadian/BAST SENGAJA belum
  diikutkan (lihat entri terkait foto lampiran di bawah). Regresi dicek ulang: Pantau
  Posko (simpan/hapus/offline-retry), Rekap, Beranda, dan kondisi sync belum dikonfigurasi
  — semua tetap sesuai perilaku sebelumnya (errors: bersih).

### Pindahkan akses Cadangkan/Pulihkan dari Admin ke Posko di Rekap
- **Status:** Selesai
- **Diverifikasi:** Playwright — akun Admin: tombol tersembunyi; akun Posko: tombol
  tampil & menu Rekap muncul di navigasi (via ikon overflow, setelah Jadwal Dinas).
- **Dicatat:** 2026-10-22
- **Konteks:** Lanjutan dari perbaikan Pulihkan di atas — setelah Pulihkan ikut
  tersinkron ke server, pengguna memutuskan tombol Cadangkan/Pulihkan sebaiknya dipegang
  Posko (yang mengisi laporan sehari-hari), bukan Admin.
- **Keputusan:**
  - Di akun **Admin**, menu Rekap: tombol **Cadangkan/Pulihkan disembunyikan**. Admin
    tetap bisa membuka Rekap untuk melihat rekap/grafik, hanya tombol itu yang hilang.
  - Di akun **Posko**: menu **Rekap dimunculkan** di navigasi utama, diletakkan
    **setelah menu Jadwal Dinas** (`MENU_POSKO` di `shell.js`). Tombol
    Cadangkan/Pulihkan **dimunculkan** di Rekap milik Posko.
- **Rencana perbaikan:** tambah `rekap` ke `MENU_POSKO` di `shell.js` (urutan setelah
  `jadwal`); di `rekap.html`/`rekap.js`, bungkus tombol Cadangkan/Pulihkan dengan
  pengecekan `AVS_PERAN() === 'posko'` (tampil) vs `=== 'admin'` (sembunyi) — kebalikan
  dari asumsi awal (Pulihkan dikira perlu dibatasi ke Admin demi keamanan; pengguna
  memutuskan sebaliknya).
- **Dampak ke pengguna:** Posko mendapat akses penuh ke Rekap (termasuk grafik/rekap
  yang sebelumnya cuma bisa dilihat Admin) sekaligus Cadangkan/Pulihkan; Admin kehilangan
  tombol Cadangkan/Pulihkan di Rekap miliknya (tapi tetap bisa lihat data).

### Sinkronisasi Laporan Kejadian & BAST lintas perangkat (Opsi A — teks saja)
- **Status:** Selesai (kode repo) — LANGKAH GOOGLE SHEET/CODE.GS BELUM DIKERJAKAN PENGGUNA
- **Diverifikasi (kode repo):** mock-server + Playwright — simpan Kejadian dgn
  fotos[]+ttd terisi → sampai di server TANPA fotos/ttd (field lain penuh); simpan
  BAST → sampai di server LENGKAP; hapus Kejadian → ikut terhapus dari server dgn
  jenis yang benar ('kejadian' vs 'bast', dibedakan dari `r.jenis` sebelum dihapus).
- **PENTING, belum dikerjakan:** langkah di Google Sheet & Code.gs (2 tab baru,
  pemetaan `SHEETS`, redeploy) MASIH PERLU DIKERJAKAN SENDIRI oleh pengguna di
  deployment Apps Script miliknya — tanpa itu, pengiriman akan gagal diam-diam
  (masuk antrian retry selamanya) sampai tab & pemetaannya ada.
- **Dicatat:** 2026-10-20 (dibatalkan 2026-10-22, DIAKTIFKAN KEMBALI 2026-10-22 demi #2)
- **Masalah:** Laporan Kejadian bisa membawa foto lampiran & tanda tangan sebagai
  base64 — berisiko melebihi batas 50.000 karakter per sel Google Sheets yang dipakai
  backend sync. BAST (tanpa foto) aman memakai pola yang sama seperti Personel/
  Fasilitas/Logbook.
- **Riwayat keputusan:** sempat dibatalkan total, lalu diaktifkan kembali karena
  dibutuhkan sebagai prasyarat kolom keterisian Kejadian/BAST di Pantau Posko (lihat
  entri #2 di atas). Lingkupnya dipersempit: **Opsi A saja** (teks, tanpa foto) — Opsi
  B (Google Drive utk foto) TETAP tidak dikerjakan, sudah dikonfirmasi tidak diperlukan
  karena Unduh PDF utk Kejadian/BAST di Pantau Posko juga dibatalkan (lihat #2) — jadi
  tidak ada kebutuhan PDF identik yang butuh foto di sisi Admin.
- **Keputusan akhir:**
  - **BAST:** disinkronkan APA ADANYA (tidak ada foto di model BAST, aman).
  - **Kejadian:** disinkronkan TEKS SAJA — field `fotos` (array foto lampiran) dan
    gambar tanda tangan (`ttd`) **dibuang dari record SEBELUM dikirim** ke GAS, sisanya
    (kronologi, lokasi, dasar hukum, nomor, tindak lanjut, dll) dikirim penuh.
- **Yang perlu dikerjakan di Google Sheet & Code.gs (di luar repo, dikerjakan
  pengguna + saya siapkan teks Code.gs-nya):**
  1. Tambah 2 tab baru di spreadsheet yang SUDAH ADA (bukan spreadsheet baru):
     `Kejadian` dan `BAST`, header sama seperti 3 tab lain
     (`id | tanggal | shift | regu | dataJson | dibuatPada | diperbaruiPada`; kolom
     `shift` boleh kosong utk BAST).
  2. `Code.gs`: tambah `kejadian`/`bast` ke pemetaan `SHEETS` yang sudah ada — logika
     `doGet`/`doPost`/upsert tidak perlu ditulis ulang (sudah generik).
  3. **Redeploy** lewat *Manage deployments → Edit → New version* — URL & TOKEN tidak
     berubah.
- **Rencana perbaikan di kode (repo):** di `kejadian.html`/`kejadian-bast.js`, setelah
  simpan lokal (`simpan()`/BAST-nya) sukses, panggil `AVS_SYNC.kirim('kejadian'|'bast',
  record)` — utk Kejadian, kirim SALINAN record dgn `fotos`/`ttd` dihapus dulu (bukan
  record aslinya, supaya data lokal Kejadian di perangkat itu sendiri tetap lengkap
  dgn foto). Hapus juga disinkronkan (`AVS_SYNC.hapus()`) sama seperti 3 jenis lain.

### Tombol "Muat Ulang" manual di Rekap & Beranda
- **Status:** Selesai
- **Diverifikasi:** Playwright — tombol tampil hanya utk Admin di kedua halaman,
  tersembunyi utk Posko; diklik tidak menimbulkan error.
- **Dicatat:** 2026-10-20 (diaktifkan kembali 2026-10-22)
- **Konteks:** Rekap & Beranda cuma menarik data sinkronisasi sekali saat halaman dimuat
  (tidak ada polling seperti Pantau Posko). Opsi 4 (tombol manual "Muat Ulang" di toolbar
  Rekap / header Beranda) sudah di-mockup, sempat diarsipkan, sekarang dilanjutkan.
- **Keputusan baru:** tombol ini **khusus muncul di akun Admin saja** — dibungkus
  pengecekan `AVS_PERAN() === 'admin'` sebelum dirender, sama seperti pola yang dipakai
  untuk fitur Admin-only lain. Posko tidak melihat tombol ini di Beranda miliknya.
  (Di Rekap otomatis Admin-saja secara praktik, tapi sejak Rekap juga dimunculkan di
  menu Posko — lihat entri di atas — pengecekan peran ini jadi WAJIB, bukan cuma
  kebetulan karena menu tersembunyi.)

### Update daftar "Pos Penempatan" di Laporan Personel (19 pos baru)
- **Status:** Selesai
- **Diverifikasi:** Playwright —
  (1) form baru menampilkan ke-19 pos sesuai urutan & nama baru, simpan ke
  localStorage menyimpan ke-19 entri, PDF memuat ke-19 nama baru lengkap dengan data
  personel yang diisi;
  (2) regresi data lama: record tersimpan yang merujuk id `scp_transit` (dihapus dari
  daftar baru) tetap tampil dengan nama tersimpan "SSCP + (Dep & Arr)" tanpa error;
  record yang merujuk id `scp_vip` (masih ada, namanya diganti) otomatis tampil nama
  baru "PSCP VIP" di PDF; nama-nama personel lama tetap muncul; tidak ada error
  console/halaman di kedua skenario.
- **Dicatat:** 2026-10-22
- **Konteks:** Permintaan pengguna — daftar `POS_BAWAAN` di `kategori.js` diganti dari
  9 pos menjadi 19 pos (beberapa di-rename: `scp_int` "PSCP LAGs" → "LAGs INSPECTION",
  `scp_vip` "SCP VIP" → "PSCP VIP"; `scp_transit` "SSCP + (Dep & Arr)" dihapus total,
  dipecah jadi 5 pos baru yang lebih rinci: `sscp`, `sscp_ci`, `sscp_ad`, `sscp_ai`,
  `sscp_remote`; ditambah 9 pos baru lain: `ph_dz`, `ph_pz`, `walking_P`, `vp_r4`,
  `P_15`, `P_33`).
- **Analisis sebelum ubah kode:** `laporan-personel.html` dan `personel-pdf.js`
  terbukti 100% generik terhadap isi `POS_BAWAAN` (dibangun lewat `.map()`, hanya satu
  id yang hardcode yaitu `'posko'` untuk kolom "Disusun Oleh" — id ini tidak berubah).
  Jadi **satu-satunya perubahan kode yang diperlukan adalah array `POS_BAWAAN` di
  `kategori.js`** — tidak ada baris lain yang perlu disentuh di kedua berkas tsb.
  `kejadian.html` (daftar pos jaga) juga generik, otomatis ikut ke-19 nama baru.
- **Mekanisme graceful fallback (sudah ada, tidak diubah):** `AVS.namaPosPersonelTerbaru`
  di `shell.js` membuat laporan LAMA otomatis ikut nama BARU kalau id-nya masih ada di
  `POS_BAWAAN` (contoh: `scp_vip`), dan tetap tampil dengan nama yang tersimpan dulu
  (tanpa error) kalau id-nya sudah dihapus dari daftar (contoh: `scp_transit`).
- **Belum dikerjakan / perlu konfirmasi pengguna:** `fasilitas-data.js` punya daftar
  `POS_FASILITAS_BAWAAN` TERPISAH (nama/id ditulis sendiri, bukan diturunkan otomatis
  dari `POS_BAWAAN`) yang sengaja disamakan id-nya dengan sebagian pos di
  `POS_BAWAAN` untuk rujukan silang (mis. kolom "Dibuat oleh" di Fasilitas mengambil
  nama orang pertama di pos POSKO dari Laporan Personel). Perubahan di atas TIDAK
  merambat ke `fasilitas-data.js` — saat ini nama pos di Fasilitas untuk `scp_int`
  masih "PSCP LAGs" (belum "LAGs INSPECTION") dan `scp_transit` masih ada sebagai satu
  pos checklist peralatan (padahal di Personel sudah dipecah jadi 5 pos). `scp_vip` di
  Fasilitas juga masih belum punya checklist peralatan sama sekali (TODO lama, lihat
  Tahap 1). Pengguna perlu memutuskan apakah/bagaimana checklist Fasilitas ingin
  disesuaikan menyusul perubahan ini — lingkupnya sengaja dibatasi hanya ke Laporan
  Personel sesuai permintaan, tidak menyentuh Fasilitas tanpa konfirmasi.

### Sinkronkan penamaan pos di Fasilitas dengan daftar Pos Penempatan baru (Personel)
- **Status:** Selesai
- **Diverifikasi:** Playwright — form baru Fasilitas menampilkan `scp_int` sbg "LAGs
  INSPECTION", pos SSCP kini id `sscp` nama "SSCP" (bukan lagi `scp_transit`/"SSCP +
  (Dep & Arr)"), `ph_protection` kini "PUBLIC HALL" (huruf besar, konsisten dgn
  Personel); `scp_vip` & 6 pos patroli baru (ph_dz/ph_pz/walking_P/vp_r4/P_15/P_33)
  sengaja TIDAK ditambahkan (lihat keputusan di bawah); regresi — record Fasilitas
  LAMA yang merujuk id `scp_transit` (sudah di-rename) tetap tampil dgn nama
  tersimpan "SSCP + (Dep & Arr)" tanpa error, PDF tetap terunduh normal.
- **Dicatat:** 2026-10-22
- **Konteks:** Lanjutan dari entri "Update daftar Pos Penempatan di Laporan Personel"
  — pengguna minta semua disesuaikan dgn perubahan kategori. `fasilitas-data.js`
  (`POS_FASILITAS_BAWAAN`) punya nama/id ditulis manual sendiri (bukan diturunkan
  otomatis dari `POS_BAWAAN`), jadi tidak ikut berubah otomatis dan perlu disunting
  manual: `scp_int` "PSCP LAGs" → "LAGs INSPECTION"; `scp_transit` (id) → `sscp` (id),
  nama "SSCP + (Dep & Arr)" → "SSCP" (SSCP di Personel kini dipecah jadi 5 pos
  `sscp`/`sscp_ci`/`sscp_ad`/`sscp_ai`/`sscp_remote` untuk penugasan personel, tapi
  checklist peralatan fisiknya tetap satu — dipakai bersama); `ph_protection` nama
  "Public Hall" → "PUBLIC HALL" (menyamakan huruf besar dgn Personel).
- **Keputusan pengguna (ditanya via pertanyaan singkat):**
  - **PSCP VIP** (id `scp_vip`): checklist peralatan **belum diisi** — pengguna pilih
    isi sendiri nanti, TODO di `fasilitas-data.js` tetap dipertahankan.
  - **6 pos patroli baru** (Drop Zone, Pick Up Zone, Walking Patrol, Patroli R.4,
    Perimeter 15, Perimeter 33): **sengaja tidak ditambahkan** ke Fasilitas —
    sifatnya mobile/patroli, tidak punya checklist peralatan tetap tersendiri.
- **Tidak diubah:** `fasilitas.html` dan `fasilitas-pdf.js` (sudah generik terhadap
  isi `POS_FASILITAS_BAWAAN`, sama seperti Laporan Personel).

### Perkecil donat "Kepatuhan Grup" (Rekap & Beranda) + gabung baris "Alat Bermasalah" per rentang tanggal
- **Status:** Selesai
- **Diverifikasi:** Playwright —
  (1) ukuran SVG donat Kepatuhan Grup kini maksimal 78x78px di Rekap & Beranda (sebelumnya
  auto-membesar mengikuti kartu sebelahnya, bisa >150px kalau kartu "Daftar Shift Belum
  Lengkap"-nya tinggi/kosong);
  (2) tabel "Alat Bermasalah" di Rekap — data uji 6 laporan berurutan (1-4 Okt nilai sama,
  5-6 Okt nilai lain, 1 Nov nilai sama persis dgn 5-6 Okt tapi beda bulan) menghasilkan TEPAT
  3 baris catatan: "1-4 Okt 26", "5-6 Okt 26", dan "1 Nov 26" terpisah sendiri (tidak ikut
  digabung ke 5-6 Okt meski nilainya identik — krn beda bulan, sesuai aturan tidak pernah
  menggabung lintas bulan);
  (3) regresi — tabel kosong (belum ada data) tetap tampil pesan "Belum ada masalah..." tanpa
  error; kemunculan tunggal (cuma 1 laporan) tetap tampil tanggal tunggal (bukan format
  rentang); item Bentuk B (checklist jumlah/rusak, tanpa konsep Status) tetap tampil normal.
- **Dicatat:** 2026-10-22
- **Konteks:** 2 permintaan pengguna sekaligus (sudah dikonfirmasi lewat mockup sebelum
  dikerjakan):
  1. Donat "Kepatuhan Grup" terlalu besar karena CSS-nya auto-fit penuh ke tinggi kartu
     (`max-width:100%;max-height:100%`) — diubah jadi dibatasi tetap (`max-width:78px;
     max-height:78px`), masih `width:auto;height:auto` di bawah batas itu jadi tetap menyusut
     kalau ruang kartu sungguhan lebih kecil (layar sempit). Perubahan identik dilakukan di
     `rekap.js` (`cincinKepatuhan`) dan `beranda.js` (`cincinKepatuhan`, duplikat fungsi yang
     sama — lihat komentar "porting PERSIS dari rekap.js" di beranda.js).
  2. Tabel "Alat Bermasalah" di Rekap sebelumnya membuat satu baris per LAPORAN (jadi kalau
     satu alat rusak dgn keterangan sama dilaporkan 10 hari berturut-turut, tampil 10 baris
     identik). Sekarang kemunculan BERURUTAN (diurutkan tanggal+shift naik) yang Kondisi/
     Status/Keterangan-nya PERSIS SAMA digabung jadi satu baris rentang tanggal (mis.
     "1-4 Okt 26"); begitu salah satu dari ketiganya berubah pada kemunculan berikutnya,
     mulai baris baru. Penggabungan TIDAK PERNAH melewati batas bulan (supaya format label
     rentang tanggal tetap benar — pola yang sama dgn `ringkasTanggalList` yang sudah ada).
     Logika gabung (`gabungkanCatatan`) ditaruh di `data.js` (`statFasilitasRentang`, sumber
     data), bukan di `rekap.js` (lapisan tampilan) — `tabelFasilitas` di rekap.js tinggal
     pakai field `mulai`/`akhir` hasil gabungan utk membentuk label (reuse `labelTunggal`/
     `labelRentang` yang sudah ada).
- **Tidak diubah:** `rekap-pdf.js` (PDF Rekap menangkap DOM yang sudah dirender, jadi otomatis
  ikut tabel yang sudah digabung tanpa perlu disentuh).

### Log Book: hapus label "(otomatis)" pada Lokasi + waktu tunggal utk Briefing
- **Status:** Selesai
- **Diverifikasi:** Playwright — label kt-fld tidak ada lagi yang berisi "(otomatis)"; mode
  Apel (default) tetap tampil rentang Waktu Mulai/s.d./Waktu Selesai seperti sebelumnya
  (regresi: isi 07:00–07:30 tetap tampil rentang di drawer Lihat & PDF, Lokasi "Ruang Kelas
  Avsec" tetap benar); ganti Kegiatan ke Briefing (Lokasi otomatis jadi "Whatsapp Grup") ->
  field berubah jadi satu "Waktu" tunggal (s.d. & Waktu Selesai disembunyikan); isi 07:30 ->
  drawer Lihat & PDF tampil "07:30" tunggal, tidak ada tanda rentang "–"; tidak ada error
  console/halaman di kedua mode.
- **Dicatat:** 2026-10-22
- **Konteks:** 2 permintaan pengguna:
  1. Label "Lokasi (otomatis)" di Catatan Kesiapan Tugas disederhanakan jadi "Lokasi" saja
     (field tetap non-aktif/auto-terisi dari Kegiatan, cuma teks "(otomatis)"-nya dihapus).
  2. Briefing (lokasi "Whatsapp Grup") sifatnya beda dari Apel (lokasi "Ruang Kelas Avsec")
     — briefing lewat WA grup biasanya tercatat sbg satu waktu kirim, bukan rentang
     mulai-selesai seperti apel tatap muka. Field waktu kini otomatis berubah jadi satu
     "Waktu" tunggal saat Lokasi = "Whatsapp Grup", dan kembali jadi rentang "Waktu Mulai
     s.d. Waktu Selesai" saat Lokasi = "Ruang Kelas Avsec".
- **Keputusan desain:** nilai `waktuSelesai` yang sudah tersimpan TIDAK dihapus saat
  berpindah ke mode tunggal (field cuma disembunyikan) — supaya kalau Kegiatan diganti
  balik ke Apel, isian rentang sebelumnya tidak hilang. Toggle mode ditentukan dari nilai
  `kesiapanTugas.lokasi === 'Whatsapp Grup'` (dicek di `logbook.html`: form + drawer "Lihat",
  dan `logbook-pdf.js`: PDF) — konsisten di ketiga tempat yang menampilkan Waktu Pelaksanaan.

### Bug: Kejadian & BAST di Beranda Admin tidak muncul meski sinkronisasi sudah aktif
- **Status:** Selesai
- **Diverifikasi:** Playwright —
  (1) simulasi sinkronisasi aktif dgn data Kejadian/BAST yg HANYA ada di "server" (remote,
  via AVS_SYNC.ambilSemua yg di-mock), TIDAK ada di IndexedDB lokal (persis kasus Admin yg
  Beranda-nya dibuka di komputer lain dari Posko yg membuat laporan itu) -> kartu "Daftar
  Kejadian Terbaru" & "Daftar BAST Terbaru" sekarang menampilkan laporan tsb (sebelum
  perbaikan: tetap kosong);
  (2) regresi — sinkronisasi nonaktif (placeholder, keadaan default repo) tetap jalan normal,
  kartu kosong tampil pesan "Belum ada..." seperti sebelumnya, tanpa error.
- **Dicatat:** 2026-10-22
- **Dilaporkan oleh pengguna:** setelah deploy ke Netlify sungguhan, Kejadian & BAST di
  Beranda Admin tidak muncul.
- **Akar masalah:** `beranda.js` (`mulai()`) membaca `kejadian` HANYA dari IndexedDB lokal
  (`await D.bacaKejadian()`) tanpa pernah digabung dgn salinan server lewat `AVS_SYNC`,
  BERBEDA dari Personel/Fasilitas/Log Book yang sudah digabung dgn benar di `muatData()`, dan
  BERBEDA dari `pantau-posko.html` yang sudah menggabung Kejadian/BAST remote dgn benar sejak
  awal (lihat `render()`/`pollRemote()` di situ). Jadi Kejadian/BAST yang dibuat Posko di
  komputer lain tidak pernah sampai ke Beranda Admin, meski laporan itu sudah tersimpan di
  Google Sheet lewat sinkronisasi — gap murni di sisi Beranda, bukan di `sync.js`/`Code.gs`.
- **Perbaikan:** `muatData()` di `beranda.js` kini juga membaca Kejadian (IndexedDB) +
  menggabungnya dgn `AVS_SYNC.ambilSemua('kejadian')` & `AVS_SYNC.ambilSemua('bast')` —
  `remote.kejadian` & `remote.bast` digabung jadi SATU array sebelum di-`AVS_SYNC.gabung()`
  dgn salinan lokal (karena `D.statKejadianRentang` mengharapkan satu list LK+BAST tercampur,
  dipisah via field `jenis`; `AVS_SYNC.gabung()` sendiri cuma mencocokkan by `id`, tidak peduli
  jenis, jadi aman digabung). `mulai()` disederhanakan supaya kejadian ikut dibaca di dalam
  `muatData()` (dulu dibaca terpisah SEBELUM `muatData()`, jadi tidak pernah ikut tergabung
  dgn remote). Tombol "Muat Ulang" (Admin) otomatis ikut memperbaiki ini juga krn memanggil
  `muatData()` yang sama.
- **Prasyarat di luar kode (perlu dicek pengguna):** perbaikan ini hanya berlaku kalau
  sinkronisasi memang AKTIF — `sync.js` yang di-deploy ke Netlify sudah berisi GAS_URL/TOKEN
  ASLI (bukan placeholder), DAN tab `Kejadian`/`BAST` + pemetaannya di `Code.gs` sudah
  dikerjakan (lihat entri "Sinkronisasi Laporan Kejadian & BAST lintas perangkat" di atas).

### Ikon mata Kejadian/BAST di Beranda Admin buka modal "lihat semua" (bukan pindah halaman)
- **Status:** Selesai
- **Diverifikasi:** Playwright — klik ikon mata di kartu "Daftar Kejadian Terbaru" membuka
  modal "DAFTAR KEJADIAN — OKTOBER 2026" berisi 8 item (bukan cuma 5 teratas spt pratinjau
  kartu); klik ikon mata di "Daftar BAST Terbaru" membuka modal serupa berisi 6 item; kedua
  modal bisa ditutup lewat tombol X maupun "Tutup"; item di modal tetap bisa diklik (href ke
  `kejadian.html#ubah=<id>`, sama seperti item di kartu pratinjau); tidak ada error.
- **Dicatat:** 2026-10-22 (mockup disetujui sebelum dikerjakan)
- **Konteks:** Sebelumnya ikon mata di kedua kartu itu cuma `<a href="kejadian.html#tersimpan">`
  — pindah halaman ke Laporan Kejadian, bukan menampilkan rangkuman di Beranda itu sendiri.
  Pengguna minta diganti jadi modal "lihat semua" yang menampilkan SELURUH Kejadian/BAST bulan
  terpilih (bukan dibatasi 5 seperti pratinjau kartu), tanpa pindah halaman.
- **Implementasi:** Pola disamakan PERSIS dgn modal "Daftar Shift Belum Lengkap" yang sudah ada
  (`bukaKepatuhan`/`tutupKepatuhan`) — 2 modal baru `kejadianPenuhOverlay`/`bastPenuhOverlay`
  (markup di `index.html`), fungsi `bukaKejadianPenuh`/`tutupKejadianPenuh`/`bukaBastPenuh`/
  `tutupBastPenuh` di `beranda.js`. `daftarKejadianLK`/`daftarBAST` ditambah parameter `limit`
  opsional (default 5, dipakai di kartu pratinjau; `Infinity` dipakai di modal). Hasil
  `D.statKejadianRentang` dari `renderBulanan()` kini disimpan ke `kejadianCache` module-level
  (pola sama spt `kepatuhanCache`) supaya bisa dipakai lagi oleh fungsi buka-modal tanpa
  menghitung ulang.
- **Styling:** `.evlist/.ev` (item daftar) aslinya didesain utk kartu putih (dcard), sedangkan
  latar `modal-body` gelap (`--console-bg`) — ditambah kelas `.evlist-modal` (beranda.css) yang
  membungkus daftar dgn kartu putih, pola yang sama spt override `#kepatuhanBody table.tp`
  yang sudah ada utk masalah kontras serupa.

### Ganti PIN Posko/Admin oleh Admin, tersimpan ke backend Spreadsheet (GAS)
- **Status:** Selesai (kode repo) — LANGKAH GOOGLE SHEET/CODE.GS BELUM DIKERJAKAN PENGGUNA
- **Diverifikasi (kode repo):** Playwright dgn AVS_SYNC di-mock sbg "server" —
  (1) Admin ganti PIN Posko saja (Admin dikosongkan) → record di "server" berisi posko baru
  & admin tetap fallback lama, cache lokal (`avsPinCache`) ikut diperbarui, modal tampil
  pesan sukses & bisa ditutup;
  (2) logout lalu login ulang sbg Posko: PIN LAMA (hardcoded) ditolak, PIN BARU hasil ganti
  diterima — membuktikan `pinAktif()` benar-benar dipakai gerbang login, bukan cuma UI;
  (3) sinkronisasi nonaktif (placeholder, keadaan default repo) → Simpan ditolak dgn pesan
  "Perlu koneksi ke server...", cache lokal TIDAK berubah sama sekali (sesuai keputusan:
  tidak boleh cuma berlaku di satu perangkat utk sementara);
  (4) kedua field dikosongkan (sinkronisasi aktif) → validasi "Isi minimal salah satu PIN
  baru." tanpa memanggil server; tidak ada error console/halaman di semua skenario.
- **Dicatat:** 2026-10-22 (mockup disetujui sebelum dikerjakan)
- **Konteks:** PIN Posko/Admin sebelumnya hardcoded di `akses.js` (`const PIN = {...}`) —
  mengubahnya perlu edit kode & redeploy Netlify. Pengguna minta Admin bisa mengganti PIN
  langsung dari aplikasi, tersimpan ke backend Spreadsheet (GAS) yang sudah dipakai utk
  sinkronisasi 5 jenis laporan, supaya berlaku di semua perangkat tanpa redeploy.
- **Keputusan desain (dari pertanyaan sebelum coding):** cukup Admin yang sedang login,
  TANPA konfirmasi ulang PIN lama; DITOLAK TOTAL kalau offline (tidak ada simpan-lokal-
  dulu-kirim-nanti, supaya PIN baru tidak pernah "beda-beda" antar perangkat utk sementara);
  TIDAK ada riwayat/log perubahan — PIN lama langsung ditimpa.
- **Implementasi:**
  - `sync.js`: tambah `kirimLangsung(jenis, record)` — POST langsung (bypass antrian retry
    `kirim()`/`flush()` yang fire-and-forget) & `await` hasil sukses/gagal sesungguhnya,
    reuse `kirimSatu()` yang sudah ada.
  - `akses.js`: PIN login sekarang dicek lewat `pinAktif(peran)` (cache lokal `avsPinCache`
    hasil sinkronisasi, jatuh ke `PIN` hardcoded sbg fallback) — bukan `PIN[peran]` langsung
    lagi. `segarkanPinCache()` dipanggil di `AVS_gerbangUtama`/`AVS_gerbangAdminSaja` (latar
    belakang, tidak memblokir form login) utk menyegarkan cache dari Sheet (jenis
    `'pengaturan'`) tiap gerbang dibuka. `root.AVS_gantiPin(poskoBaru, adminBaru)` — fungsi
    inti: tolak kalau `!AVS_SYNC.aktif()`, validasi minimal satu field, ambil record
    `pengaturan` TERBARU dulu (hindari menimpa perubahan yang belum sempat disinkron),
    gabung dgn field yang diisi, `kirimLangsung`, baru perbarui cache lokal kalau sukses.
    `formGantiPin()`/`root.AVS_bukaGantiPin` — modal dibangun dinamis (bukan markup statis
    per halaman) pakai class `.modal-overlay`/`.modal-container` yang sudah ada di
    `style.css` (dimuat di semua halaman) — jadi tombolnya otomatis berfungsi di halaman
    manapun tanpa perlu nambah markup ke 8 file HTML satu-satu.
  - `shell.js`: `renderProfil()` — tombol "Ganti PIN" (ikon gembok, `IC.kunci` baru) di
    dropdown profil, HANYA utk peran admin, di atas "Keluar".
  - `layout.css`: `.prof-ganti-pin` (styling tombol, mengikuti pola `.prof-keluar`).
  - `Code.gs` (diserahkan sbg teks ke pengguna, bukan bagian repo): tambah
    `pengaturan: 'Pengaturan'` ke pemetaan `SHEETS` yang sudah ada — `doGet`/`doPost`/upsert
    generik, tidak perlu endpoint baru.
- **Yang perlu dikerjakan di Google Sheet & Code.gs (di luar repo, dikerjakan pengguna +
  saya siapkan teks Code.gs-nya):**
  1. Tambah 1 tab baru di spreadsheet yang SUDAH ADA: `Pengaturan`, header sama seperti tab
     lain (`id | tanggal | shift | regu | dataJson | dibuatPada | diperbaruiPada`; tanggal/
     shift/regu boleh kosong, sama seperti BAST).
  2. `Code.gs`: tambah `pengaturan` ke pemetaan `SHEETS` yang sudah ada.
  3. **Redeploy** lewat *Manage deployments → Edit → New version* — URL & TOKEN tidak
     berubah.
- **Catatan keamanan (sama seperti fitur sinkronisasi lain):** level keamanan PIN TETAP
  SAMA seperti sebelumnya (deteren UI) — cuma tempat penyimpanan yang pindah dari hardcoded
  ke Sheet, bukan ditingkatkan jadi autentikasi kriptografis. Siapa pun yang tahu TOKEN
  sinkronisasi secara teknis bisa memanggil endpoint `pengaturan` yang sama — konsisten
  dgn level proteksi seluruh sistem saat ini, bukan celah baru.

### Riwayat pergantian personel per pos (field "Jam" + Kategori, auto-isi dari jam kategori)
- **Status:** Selesai
- **Diverifikasi:** Playwright —
  (1) pilih kategori "SECWAN ORGANIK (05:00–17:00)" di satu nama di pos SSCP -> field Jam
  otomatis terisi "05:00–17:00"; diedit manual jadi "05:00–17:30" -> tersimpan sesuai
  editan manual (bukan ketimpa balik ke jam baku kategori), `kategoriId` tersimpan benar;
  orang ke-2 di pos yang sama (kategori IASS PAGI, 08:00–20:00) tersimpan dgn jam berbeda ->
  kedua jam tampil berurutan di PDF ("1. Andi Saputra (05:00–17:00) 2. Budi Santoso
  (17:00–20:00)" versi contoh lain), drawer "Lihat", dan tabel web;
  (2) kategori TANPA jam tetap (ORGANIK SHIFT PAGI/MALAM, mulai/selesai kosong di
  kategori.js) -> field Jam TETAP KOSONG saat kategori itu dipilih, tidak error;
  (3) regresi -- record LAMA (sebelum fitur ini ada, field `kategoriId`/`jam` tidak ada
  sama sekali di data tersimpan) dibuka utk diedit -> dropdown Kategori & field Jam
  tampil kosong wajar, tidak ada error console/halaman.
- **Dicatat:** 2026-10-23 (didiskusikan & mockup disetujui sebelum dikerjakan)
- **Konteks:** Laporan Personel dibuat SEKALI per shift (Pagi 08:00–20:00 / Malam
  20:00–08:00, satu laporan per tanggal+shift+regu — tidak boleh duplikat). Tapi kategori
  "Kekuatan Personel" di `kategori.js` punya jam dinas yang LEBIH PENDEK & beda-beda dari
  jendela 12 jam itu (mis. SECWAN ORGANIK 05:00–17:00, ORGANIK PJD 06:00–18:00, IASS PP
  05:00–17:00, PERSONEL RDO 07:00–19:00) — jadi personel yang jam dinasnya berakhir di
  tengah shift lalu digantikan orang lain untuk sisa waktu TIDAK tercatat riwayat
  pergantiannya, krn laporan cuma snapshot sekali (siapa yang ada SAAT laporan diisi/
  disimpan), bukan sepanjang shift.
- **Solusi dipilih (dari beberapa opsi yang didiskusikan):** memanfaatkan satu pos yang
  SUDAH BISA diisi lebih dari satu nama ("+ Tambah personel") — tambah field "Jam" per
  nama (teks bebas, mis. "05:00–17:00"), PLUS dropdown "Kategori" (opsional, diambil dari
  `kategoriKekuatan` LAPORAN INI, bukan daftar baku global) yang kalau dipilih OTOMATIS
  mengisi field Jam dari `mulai`/`selesai` kategori itu. Field Jam TETAP bisa diedit manual
  stlh terisi otomatis (keputusan: jam dinas sungguhan kadang beda dari jam baku kategori).
  Kategori tanpa jam tetap (mis. "ORGANIK SHIFT PAGI/MALAM") sengaja membiarkan Jam kosong
  (keputusan: tidak ada jam baku yg relevan utk diisi).
- **Implementasi:**
  - `laporan-personel.html`: `posPenempatan[].personel[]` dapat 2 field baru opsional:
    `kategoriId` (referensi ke id di `kategoriKekuatan` LAPORAN INI, bukan id global) &
    `jam` (teks bebas, snapshot beku — TIDAK berubah otomatis lagi kalau kategori yang
    dirujuk nanti diedit/dihapus, konsisten dgn pola graceful-fallback yang sudah ada di
    app ini). `opsiKategoriPos()` (baru) membangun opsi dropdown + menjaga kategori yang
    sudah dihapus dari laporan tetap tampil sbg opsi tersendiri (ditandai), biar pilihan
    tidak hilang diam-diam. `updateKategoriPos()`/`updateJamPos()` (baru) menangani
    perubahan. `normReport()`, teks WA (`generateReportTextFromData`), dan drawer "Lihat"
    (`renderLihatHTML`) semuanya disesuaikan ikut menampilkan `jam`.
  - `laporan-personel.css`: baris ke-2 per nama (`.pos-jam-wrap`, grid-column 2/4, sejajar
    di bawah nama+peran) berisi dropdown Kategori + field Jam; field Jam berubah warna
    (teal) saat terisi, menandakan ada catatan jam.
  - `personel-pdf.js`: `tabelPenempatan()` menambahkan `(jam)` di belakang nama kalau
    field `jam` terisi — otomatis berlaku jg utk record lama tanpa field ini (kosong ->
    tidak nambah apa-apa, tidak error).

### Rename kategori "ORGANIK (SHIFT PAGI/MALAM)" menjadi "ORGANIK"
- **Status:** Selesai
- **Diverifikasi:** Playwright — kategori pertama di `kategoriKekuatan` (laporan baru) kini
  "ORGANIK" (bukan lagi "ORGANIK (SHIFT PAGI/MALAM)"); dropdown Kategori di tiap nama pos
  (fitur Jam + Kategori) ikut menampilkan nama baru; tidak ada error.
- **Dicatat:** 2026-10-23
- **Konteks:** Permintaan pengguna — nama kategori disederhanakan.
- **Implementasi:** `kategori.js` — field `nama` kategori id `org_pagi` diubah dari
  "ORGANIK (SHIFT PAGI/MALAM)" jadi "ORGANIK" (mulai/selesai tetap kosong, kategori ini
  tetap tidak punya jam tetap). Komentar contoh terkait di `laporan-personel.html`
  (`updateKategoriPos`) disesuaikan. Tidak ada mekanisme live-rename utk nama kategori
  (beda dari POS_BAWAAN) — laporan LAMA yang sudah tersimpan tetap menyimpan nama lamanya
  sendiri (`kategoriKekuatan` disalin ke tiap laporan saat disimpan, bukan dirujuk live by
  id), konsisten dengan desain yang sudah ada sebelumnya untuk Kekuatan Personel.

### Update daftar Pos Penempatan Laporan Personel (22 pos)
- **Status:** Selesai
- **Diverifikasi:** Playwright — 22 pos tampil, semua id unik (tidak ada duplikat);
  `sscp_remote_dom`/`sscp_remote_int`, `vp_r4_ls`/`vp_r4_as`, `rdo` ada; `walking_p`
  (huruf kecil) ada, `walking_P` lama tidak lagi di daftar aktif; regresi — record lama yang
  memakai id yang sudah dihapus/diganti (`sscp_remote`, `walking_P`, `vp_r4`) tetap tampil
  dengan nama tersimpannya sendiri di PDF tanpa error (graceful fallback yang sudah ada).
- **Dicatat:** 2026-10-23
- **Konteks:** Permintaan pengguna — update lanjutan daftar `POS_BAWAAN`:
  - `REMOTE ARR` dipecah jadi 2 pos: `REMOTE ARR DOM` & `REMOTE ARR INT`.
  - `PATROLI R.4` dipecah jadi 2 pos: `PATROLI R.4 Landside` & `PATROLI R.4 Airside/
    Perimeter`.
  - Pos baru ditambahkan: `RUMAH DINAS (RDO)`.
  - Id `walking_P` → `walking_p` (huruf kecil) — **perubahan ID, bukan cuma nama tampilan**
    (dikonfirmasi disengaja oleh pengguna); laporan lama yang masih pakai `walking_P` tetap
    aman (fallback), tapi sejak ini dianggap pos yang sudah dihapus dari daftar aktif.
- **Masalah di permintaan awal pengguna, sudah dikonfirmasi & diperbaiki sebelum
  diterapkan:**
  1. `REMOTE ARR DOM` dan `REMOTE ARR INT` sama-sama diberi id `sscp_remote` (dobel) di
     permintaan awal — kalau dibiarkan, pos kedua akan menimpa/mengganggu yang pertama.
     Dipisah jadi `sscp_remote_dom`/`sscp_remote_int`.
  2. Id `vp_r4-as` pakai tanda hubung (beda dari konvensi id pos lain, huruf kecil +
     underscore) — disamakan jadi `vp_r4_as`.

### Update daftar Kategori Kekuatan Personel (10 kategori)
- **Status:** Selesai
- **Diverifikasi:** Playwright — 10 kategori tampil, id unik semua; "SECWAN ORGANIK" sudah
  tidak ada di daftar baru (dikonfirmasi sengaja dihapus); `rdo_pagi`/`rdo_malam` ada;
  `iass_ojt` sekarang bernama "IASS NEW PP" dgn jam 05:00-17:00; regresi — laporan LAMA
  yang menyimpan kategori lama ("SECWAN ORGANIK", "PERSONEL RDO") tetap tampil normal di
  PDF tanpa error (kategoriKekuatan disalin ke tiap laporan saat disimpan, bukan rujukan
  live by id, jadi aman dari perubahan daftar baku ini — beda mekanismenya dari
  POS_BAWAAN).
- **Dicatat:** 2026-10-23
- **Konteks:** Permintaan pengguna — update lanjutan daftar `KATEGORI_BAWAAN`:
  - **"SECWAN ORGANIK" dihapus** (dikonfirmasi sengaja sebelum diterapkan — sempat
    ditanyakan krn tidak ada di daftar baru yang dikirim, padahal ada di daftar lama).
  - `iass_ojt`/`iass_ojt1`/`iass_ojt2` (dulu semua bernama "IASS OJT" dgn jam beda-beda)
    diganti nama & jamnya: "IASS NEW PP" (05:00-17:00), "IASS NEW PS" (07:00-19:00),
    "IASS NEW PM" (09:00-21:00 — sempat tertulis 09:30, dikoreksi pengguna jadi 09:00
    pada 2026-10-23).
  - `rdo` ("PERSONEL RDO") dipecah jadi 2: `rdo_pagi` ("IASS RDO PAGI", 07:00-19:00) &
    `rdo_malam` ("IASS RDO MALAM", 19:00-07:00, lewat tengah malam).
