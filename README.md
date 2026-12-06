# PixelDeck — Instagram Carousel Generator

PixelDeck adalah aplikasi web statis berbasis HTML, CSS, dan Vanilla JavaScript untuk menyusun dan mengekspor konten Instagram Carousel beresolusi `1080 x 1350 px` (rasio 4:5). Aplikasi ini dirancang khusus untuk kebutuhan visual art, pengembangan gim 2D, serta penyajian potongan kode yang tetap tajam dan terbaca pada layar perangkat seluler.

## Fitur Utama

1. **Kanvas 4:5 dengan Rendering Presisi**
   - Ukuran kanvas tetap `1080 x 1350 px` dengan ekspor gambar PNG melalui Canvas 2D (`imageSmoothingEnabled = false`) untuk menjaga ketajaman piksel.
   - Dukungan pengelompokan batch ekspor ke dalam arsip `.zip` menggunakan pustaka JSZip.

2. **Sistem Tata Letak Statis dan Fleksibel**
   - Pengaturan wadah per slide menggunakan mode `Flex Kolom`, `Flex Baris`, dan `Grid 2 Kolom` beserta kontrol jarak (gap) dan perataan sumbu X/Y.
   - Penguncian posisi tata letak statis dengan elemen `Callout 90°` yang kedua titik ujungnya dapat disesuaikan secara interaktif.

3. **Template Slide dan Paket Materi Visual Art**
   - Pemilihan template per slide yang mencakup tiga variasi tata letak Hook layar penuh (`editorial-split`, `bento-hero`, `minimal-poster`), tiga variasi Materi, tiga variasi CTA, serta kanvas kosong.
   - Paket materi siap guna bertema Visual Art dan pengembangan pixel art 2D yang tersimpan di dalam aplikasi dan terdokumentasi di direktori `document/`.

4. **Palet Warna Global**
   - Pengubahan skema warna secara serentak untuk seluruh slide dalam satu dek melalui preset palet studio maupun pengaturan warna kustom.

5. **Ekspor dan Impor Format Konten**
   - Pengunduhan struktur isi dek aktif ke dalam format Markdown (`.md`) dan JSON (`.json`), serta pemuatan kembali berkas format `.json` ke dalam editor.

## Struktur Proyek

```text
.
├── document/
│   ├── materi_konten_visual_art_pixeldeck.md
│   ├── prd_pixeldeck_instagram_carousel_generator.md
│   ├── slab_carousel_studio.html
│   └── ui_ux_design_guide_pixeldeck_structured_anti_design.md
├── src/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
└── index.html
```

## Cara Menjalankan

Aplikasi ini tidak memerlukan proses build atau dependensi Node.js.

1. Buka berkas `index.html` secara langsung di peramban modern, atau jalankan melalui server statis lokal (misalnya ekstensi Live Server).
2. Pilih paket materi pada menu **Pack Visual Art** atau susun slide menggunakan tombol **+ Slide** dan panel komponen di sisi kiri.
3. Sesuaikan tata letak, palet warna global, serta konten teks maupun kode pada panel inspektor di sisi kanan.
4. Gunakan tombol **Export ZIP** untuk mengunduh seluruh slide dalam format PNG `1080 x 1350 px`, atau **Unduh .MD** untuk menyimpan naskah konten dalam format Markdown.

## Tipografi dan Spesifikasi Desain

- **Display:** Syne (700, 800)
- **Teks Isi:** Plus Jakarta Sans (400, 500, 600, 700)
- **Kode dan Label:** JetBrains Mono (400, 500, 700)
- **Standar Desain:** Mengacu pada dokumen `document/prd_pixeldeck_instagram_carousel_generator.md` dan `document/ui_ux_design_guide_pixeldeck_structured_anti_design.md`.
