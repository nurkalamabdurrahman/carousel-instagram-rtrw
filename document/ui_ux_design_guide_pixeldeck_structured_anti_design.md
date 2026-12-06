# UI/UX Design Guide: PixelDeck
**Tema Visual:** Controlled Neo-Brutalism / Structured Anti-Design  
**Karakter Merek:** Avant-Garde, Tajam, Editorial, & Premium  
**Versi Dokumen:** v1.1 — Termasuk Spesifikasi Visual Blok Kode  

---

## 1. Filosofi Desain: Menghindari Kesan "Primitif"
Menggabungkan *Anti-Design*, *Pixel Art*, dan cuplikan kode pemrograman memiliki risiko tinggi terlihat berantakan atau murahan jika tidak dikendalikan dengan aturan ketat. Panduan ini menerapkan **Structured Anti-Design**:

1. **Eksposur Struktur, Bukan Kekacauan:** Garis *grid* tata letak ditampilkan secara jujur dan tegas, namun posisi alat navigasi (*toolbar*) tetap mengikuti pola standar aplikasi kreatif agar mudah dipelajari.
2. **Kontras Era:** Karya *pixel art* yang bersifat retro dipadukan dengan **tipografi editorial modern** dan ruang kosong (*negative space*) yang lega untuk menciptakan kesan galeri seni kontemporer yang mahal (*premium*).
3. **Anti-Neon Primer & Anti-IDE Cliché:** Menghindari warna standar komputer lama (`#FF0000`, `#0000FF`) maupun tampilan *screenshot* VS Code generik (ikon tiga titik bulat macOS), serta menggantinya dengan komponen kontainer kode bergaya arsitektural yang harmonis dengan warna tema utama.

---

## 2. Sistem Warna (*Premium High-Contrast Palette*)

### A. Palet Warna Utama Workspace & Kanvas
Latar belakang aplikasi menggunakan nuansa gelap hangat agar mata desainer tidak cepat lelah dan warna asli pada karya *pixel art* terlihat akurat.

| Token Warna | Nama Visual | Kode Hex | Fungsi & Aturan Penggunaan |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | **Obsidian Ink** | `#121214` | Latar belakang utama *workspace* dan area kanvas gelap. |
| `--bg-surface` | **Charcoal Slate** | `#1C1C20` | Latar panel samping (*Left & Right Inspector*). |
| `--bg-terminal` | **Deep Terminal** | `#0D0D0F` | Latar belakang kontainer blok kode (*code snippet*). |
| `--bg-paper` | **Warm Alabaster** | `#F2EFE9` | Warna dasar slide terang (*editorial paper*) dan kartu kontras. |
| `--accent-primary` | **Acid Lime** | `#C8F135` | Tombol aksi utama (*Export*, *Add Slide*), penanda tab aktif. |
| `--accent-secondary` | **Electric Vermilion** | `#FF4D2D` | Stiker *badge* miring, indikator peringatan teks/kode, aksen garis. |
| `--border-grid` | **Graphite Steel** | `#2E2E34` | Garis pembatas antar panel dan *grid* struktural (`1.5px` solid). |
| `--text-light` | **Off-White** | `#F7F6F2` | Teks utama di atas latar gelap (Rasio kontras > 14:1). |
| `--text-dark` | **Deep Ink** | `#121214` | Teks utama di atas latar *Warm Alabaster* dan *Acid Lime*. |

### B. Palet Khusus *Syntax Highlighting* Blok Kode
Untuk menjaga kesan premium dan mencegah tabrakan warna dengan aset *pixel art*, pewarnaan kode dibatasi pada 5 warna kontras tinggi di atas latar **Deep Terminal (`#0D0D0F`)**:

| Elemen Sintaks | Token Warna | Kode Hex | Contoh Penerapan |
| :--- | :--- | :--- | :--- |
| **Keyword & Control Flow** | *Electric Vermilion* | `#FF4D2D` | `func`, `if`, `else`, `return`, `void`, `var` |
| **Function, Class & Type** | *Acid Lime* | `#C8F135` | `move_and_slide()`, `Vector2`, `float`, `ShaderMaterial` |
| **Angka, String & Value** | *Warm Amber* | `#F4D06F` | `120.0`, `"idle_anim"`, `true`, `#FF0000` |
| **Variabel & Operator** | *Crisp Off-White* | `#F7F6F2` | `velocity`, `delta`, `+=`, `==` |
| **Komentar (*Comment*)** | *Muted Slate* | `#7A7A85` | `// Hitung gravitasi karakter` |

---

## 3. Tipografi (*Non-Primitive Pairing*)
Penggunaan font *pixel* jadul (seperti *Press Start 2P*) **dilarang** pada antarmuka maupun paragraf konten karena menurunkan keterbacaan dan memberikan kesan amatir.

### 1. Display & Judul Utama: **Syne** (Google Fonts)
* **Karakter:** Lebar, artistik, *avant-garde*, memberikan identitas *anti-design* yang kuat.
* **Penggunaan:** Judul sampul *carousel* (*Cover*), judul utama bagian edukasi, dan header besar.
* **Aturan:** Berat `700 (Bold)` atau `800 (ExtraBold)`, *letter-spacing* rapat `-0.03em`, *line-height* `1.05`.

### 2. Body & Penjelasan: **Plus Jakarta Sans** (Google Fonts)
* **Karakter:** Geometris modern, bersih, sangat nyaman dibaca di layar ponsel ukuran kecil.
* **Penggunaan:** Isi penjelasan tutorial, paragraf edukasi, dan label menu aplikasi.
* **Aturan:** Berat `400 (Regular)` dan `500 (Medium)`, *line-height* `1.5`, ukuran minimal di kanvas Instagram adalah `32px`.

### 3. Technical, Metadata & Blok Kode: **JetBrains Mono** (Google Fonts)
* **Karakter:** *Monospace* presisi tinggi yang mencerminkan dunia pemrograman game.
* **Penggunaan:** Nomor slide (`01 / 07`), label langkah (`STEP 01`), dimensi piksel (`64x64 PX`), kode warna Hex pada *Color Swatch*, serta seluruh isi **Blok Kode**.
* **Aturan Khusus Blok Kode:**
  * Ukuran font minimal di kanvas `1080x1350 px` adalah **`24px`** (ideal **`26px–28px`**). Tidak boleh dikecilkan di bawah `22px`.
  * *Line-height*: `1.45` agar tanda baca (`;`, `{}`, `_`) tidak menempel.
  * **Nonaktifkan Font Ligatures (`font-variant-ligatures: none`):** Operator seperti `!=`, `==`, atau `>=` wajib tampil sebagai dua karakter terpisah agar pembaca tutorial tidak bingung saat menyalin kode.

---

## 4. Bentuk, Garis, & Kedalaman (*Shapes & Elevation*)
* **Sudut Tajam (`border-radius: 0px`):** Seluruh panel editor, tombol utama, kotak gambar, kartu infografis, dan **kontainer blok kode** wajib menggunakan sudut siku `0px`.
* **Pengecualian Stiker (`border-radius: 999px`):** Bentuk kapsul (*pill*) hanya digunakan secara kontras untuk elemen dekoratif stiker label kecil (contoh: badge *"NEW BUILD"* atau *"GDSCRIPT"* yang diputar `-4 deg`).
* **Garis Tegas (*Exposed Grid*):** Setiap pemisah komponen menggunakan garis solid `1.5px` (`#2E2E34` pada mode gelap, `#121214` pada kartu terang).
* **Hard Offset Shadow:** Tidak menggunakan *drop-shadow* buram (*blur*). Elemen yang menonjol menggunakan bayangan padat tanpa *blur*:
  * Pada kartu terang & blok kode di latar terang: `box-shadow: 4px 4px 0px #121214;`
  * Pada tombol aksi gelap & blok kode di latar gelap: `box-shadow: 4px 4px 0px #C8F135;`

---

## 5. Anatomi Komponen Blok Kode (*Code Block UI*)
1. **Header Bar (`44px` tinggi):**
   * Latar `#1C1C20` dengan batas bawah `1.5px solid #2E2E34`.
   * Kiri: Nama file berhuruf kecil/teknis (contoh: `water_ripple.gdshader`) menggunakan *JetBrains Mono* `18px` warna `#F7F6F2`.
   * Kanan: Label kotak bahasa (contoh: `GLSL`) dengan latar `#C8F135` dan teks `#121214` tebal.
   * *Dilarang* menggunakan tiga titik bulat lampu lalu lintas ala macOS.
2. **Area Isi Kode (`padding: 28px`):**
   * Nomor baris di sisi kiri berwarna `#7A7A85` dengan jarak `24px` dari teks kode.
   * **Line Focus State:** Baris yang disorot mendapatkan latar `rgba(200, 241, 53, 0.12)` dan garis vertikal `3px solid #C8F135` di sisi paling kiri; baris lain otomatis diredupkan menjadi `opacity: 0.35`.

---

## 6. Tata Letak & Aturan Komposisi (*Layout Rules*)

### A. Proporsi Kanvas Instagram (1080 x 1350 px)
* **Margin Luar (*Outer Padding*):** Minimal `64px` di setiap sisi agar konten memiliki ruang bernapas yang mewah.
* **Zona Aman Instagram (*Safe Zone*):**
  * `120px` dari tepi atas bebas dari teks penting (menghindari ikon angka slide Instagram).
  * `140px` dari tepi bawah bebas dari teks penting (menghindari titik navigasi *carousel*).

### B. Interaksi & Micro-Interactions UI
* **Hover State:** Tombol yang diarahkan kursor langsung bergeser `-2px` ke kiri atas disertai penebalan bayangan keras (*hard shadow*) tanpa transisi lambat (`transition: all 0.1s steps(2)` — memberikan sensasi responsif khas game).
* **Pixel Grid Overlay:** Pengguna dapat mengaktifkan garis bantu kotak-kotak halus di atas gambar *pixel art* untuk memperkuat kesan teknis di slide tutorial.