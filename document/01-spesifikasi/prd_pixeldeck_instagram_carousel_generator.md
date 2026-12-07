# Product Requirements Document (PRD)
**Nama Produk:** PixelDeck (Instagram Carousel Generator untuk Studio Game 2D)  
**Target Platform:** Desktop Web Browser (Minimal resolusi layar `1280px`)  
**Output Akhir:** Gambar statis PNG rasio Instagram 4:5 (`1080 x 1350 px`)  
**Status Dokumen:** Ready for Design & Engineering Review (v1.1 — Added Code Block Specs)  

---

## 1. Latar Belakang & Tujuan Produk
### Masalah
Tim pengembang game memiliki banyak aset *2D Pixel Art* (karakter, *tileset*, *environment*, *UI game*) serta cuplikan kode teknis (*shader*, mekanik gerak, logika AI), tetapi kesulitan mempromosikan dan membagikannya secara konsisten di Instagram. Alat desain umum (seperti Canva) merusak ketajaman *pixel art* karena algoritma penghalusan gambar (*anti-aliasing*), sementara menempelkan *screenshot* kode dari IDE merusak estetika visual dan sering tidak terbaca di layar ponsel.

### Tujuan (Objectives)
1. Memangkas waktu pembuatan materi promosi dan edukasi *carousel* Instagram tim dari hitungan jam menjadi di bawah 15 menit.
2. Menjaga integritas visual *2D Pixel Art* (ketajaman 100% tanpa blur) serta keterbacaan cuplikan kode (*code snippet*) di layar ponsel.
3. Memberikan batasan tata letak (*smart constraints*) agar anggota tim non-desainer tetap bisa menghasilkan konten berstandar studio profesional.

---

## 2. Target Pengguna (*User Persona*)
* **Game Artist / Animator:** Ingin memamerkan karya piksel, proses pembuatan (*before-after*), dan palet warna tanpa repot mengatur tipografi.
* **Game Designer / Programmer:** Ingin membagikan *devlog*, mekanik game, *shader*, atau edukasi teknis dengan cuplikan kode yang rapi, terstruktur, dan mudah dibaca.
* **Community / Social Media Manager:** Membutuhkan *template* cepat untuk pengumuman *update*, *lore* cerita, dan ajakan *wishlist*.

---

## 3. Spesifikasi Fitur Utama (*Functional Requirements*)

### A. Arsitektur Workspace (Halaman Utama)
Halaman utama langsung berfungsi sebagai **Editor Interaktif** tanpa halaman *landing* pemasaran yang bertele-tele:
* **Top Bar:** Judul proyek (*inline editable*), pemilih 3 Mode Layout, tombol *Toggle Safe-Zone IG*, dan tombol utama `EXPORT ZIP`.
* **Left Panel (Asset & Layer Bin - 280px):** Area *drag-and-drop* file PNG/GIF, tombol tambah komponen (**Add Text**, **Add Code Block**, **Add Sticker**), daftar *layer* per slide, dan pengatur skala piksel bulat.
* **Center Canvas (Horizontal Infinite Strip):** Menampilkan seluruh slide berjejer menyamping secara bersamaan agar pengguna bisa melihat kesinambungan visual antar-slide saat digeser (*swipe*).
* **Right Panel (Contextual Inspector - 300px):** Menampilkan properti elemen yang sedang dipilih (teks, pengaturan *syntax* & *line focus* kode, warna latar, stiker, atau garis bantu).

### B. 3 Layout Utama (*Core Templates*)
Sistem mengunci struktur dasar tiap layout agar estetika tetap terjaga:

1. **Layout 1: Game Showcase (*Pamer Visual & Atmosfer*)**
   * **Slide 1 (Cover):** Gambar *full-bleed* dengan judul besar menumpuk (*overlapping*) dan stiker *badge* miring (`-4 deg`, misal: *"DEVLOG #12"*).
   * **Slide 2–4 (Panoramic Seamless View):** Fitur **Potong Panorama Otomatis**. Satu gambar *map/level* lebar (contoh: `3240 x 1350 px`) otomatis terbelah menjadi 3 slide yang menyambung mulus saat digeser di Instagram.
   * **Slide Terakhir (CTA):** Kartu ringkasan informasi game (Genre, Platform, status rilis, dan ajakan *Wishlist*).

2. **Layout 2: Game Dev Tutorial (*Langkah Pembuatan & Breakdown*)**
   * **Header Konsisten:** Penomoran langkah otomatis (`STEP 01`, `STEP 02`) dengan indikator *progress bar* di bagian atas slide.
   * **Split-Screen / Comparison Box:** Bingkai ganda berbatas garis tegas untuk membandingkan *Sketch/Blockout* vs *Final Pixel Art*, atau **Mode Code + Pixel Preview** (blok kode *shader*/mekanik di satu sisi dan hasil visual pikselnya di sisi lain).
   * **Annotation Callouts:** Panah siku tajam (`90 derajat`) untuk menunjuk detail piksel atau baris kode tertentu disertai kotak teks penjelasan singkat.

3. **Layout 3: Edukasi & Lore (*Infografis, Arsitektur Kode, & Tips Desain*)**
   * **Editorial Grid Layout:** Tata letak bergaya majalah desain modern dengan hierarki judul besar, sub-judul, kotak ilustrasi *pixel art* asimetris, dan dukungan komponen blok kode edukasi.
   * **Auto Color Swatch Strip:** Sistem otomatis mengekstrak **5 warna dominan** dari gambar *pixel art* yang diunggah dan menampilkannya sebagai daftar kode Hex di sisi kartu.

### C. Spesifikasi Komponen Modular Code Block
* **Dukungan Bahasa Pemrograman Game:** *Syntax highlighting* bawaan khusus ekosistem pengembangan game: **GDScript (Godot)**, **C# (Unity)**, **C++ (Unreal)**, **GLSL/HLSL (Shader)**, **Lua**, dan **JSON**.
* **Window Header Kustom:** Bilah atas kotak kode yang menampilkan nama file yang dapat diedit (contoh: `player_dash.gd` atau `crt_shader.glsl`) dan *badge* bahasa di pojok kanan.
* **Fitur *Line Focus / Dimming*:** Pengguna dapat menandai 1–3 baris kode paling penting. Baris yang tidak disorot otomatis meredup (`opacity: 35%`), sedangkan baris utama mendapat sorotan latar tipis dan indikator garis tegas di sisi kiri.
* **Toggle Nomor Baris:** Opsi untuk menyalakan/mematikan nomor baris (`01`, `02`, `03`) guna menghemat ruang horizontal jika baris kode sedikit panjang.

### D. Fitur Teknis Kritis & Penjaga Kualitas (*Anti-Halu Guardrails*)
1. **Nearest-Neighbor Rendering (`image-rendering: pixelated`):** Wajib diterapkan pada pratinjau kanvas maupun proses *rendering* ekspor agar pembesaran piksel selalu tajam.
2. **Integer Scaling Lock:** Pembesaran gambar dikunci pada kelipatan bulat (`1x`, `2x`, `4x`, `8x`) untuk mencegah distorsi bentuk piksel (*mixels*).
3. **Hard Code Line & Character Limiter:** Sistem memberikan peringatan kuning jika blok kode melebihi **14 baris** atau **48 karakter per baris**, serta melarang pengecilan ukuran font kode di bawah `22px` agar tetap terbaca jelas di layar ponsel.
4. **No Horizontal Scrollbar pada Ekspor Kode:** Teks kode tidak boleh terpotong *scrollbar* saat dirender ke PNG; sistem menampilkan garis batas aman margin kanan di dalam editor kode.
5. **Instagram UI Safe-Zone Overlay:** Garis bantu transparan yang menandai area tertutup antarmuka Instagram (indikator angka slide `1/7` di kanan atas, titik navigasi dan area *caption* di bagian bawah).
6. **Sprite Sheet Frame Cropper:** Kemampuan memilih dan memotong 1 *frame* statis dari file *sprite sheet* animasi secara langsung di dalam aplikasi.
7. **Smart Text Density Limiter:** Peringatan visual (indikator kuning) jika teks narasi dalam satu kotak melebihi **35 kata**.
8. **Batch Export (.ZIP):** Mengunduh seluruh slide sekaligus dalam resolusi `1080 x 1350 px` dengan penamaan berurutan (`01-cover.png`, `02-slide.png`, dst.).

---

## 4. Batasan Ruang Lingkup (*Out of Scope* — Fase 1)
* **Bukan Editor Gambar Piksel:** Pengguna tidak bisa menggambar piksel per piksel di web ini (pembuatan aset tetap dilakukan di Aseprite/Photoshop).
* **Bukan Code Compiler / Runner:** Blok kode murni digunakan untuk kebutuhan visual presentasi dan edukasi, bukan untuk menjalankan kode game secara langsung di browser.
* **Tidak Ada Auto-Post ke Instagram:** Ekspor hanya berupa unduhan file lokal `.ZIP` untuk menghindari kompleksitas izin Meta Graph API.
* **Tidak Mendukung Ekspor Video/MP4:** Fokus pada gambar statis resolusi tinggi pada versi awal.

---

## 5. Metrik Keberhasilan (*Success Metrics*)
* **Efisiensi Produksi:** Rata-rata waktu pembuatan 1 set *carousel* (5–7 slide) di bawah 15 menit.
* **Kualitas Teknis & Keterbacaan:** 0% keluhan gambar buram (*blurry pixels*), kode terpotong, atau teks tertutup UI Instagram setelah dipublikasikan.
* **Adopsi Tim:** Minimal 80% konten *carousel* studio diproduksi menggunakan alat ini dalam 1 bulan pertama.