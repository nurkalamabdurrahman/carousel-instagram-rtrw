# Materi Konten Visual Art — PixelDeck Carousel Studio

Dokumen ini berisi kumpulan materi pengembangan **Visual Art & 2D Pixel Art** yang sudah diformat sesuai struktur template **PixelDeck** (`1080 × 1350 px`):
- **Hook Cover** (Full Layar: `editorial-split`, `bento-hero`, `minimal-poster`)
- **Slide Materi / Tutorial Step** (`label`, `heading`, `body` ≤ 35 kata)
- **Code Block** (≤ 14 baris, ≤ 48 karakter/baris, font ≥ 22px)
- **Color Swatch** (5 warna HEX) & **Pixel Art Frame** (Integer Scale `2× / 4× / 8×`)
- **CTA Penutup**

> **Catatan:** Ketiga materi di bawah juga dapat dimuat langsung 1-klik di aplikasi melalui tombol **`📚 PACK VISUAL ART`** pada Top Bar.

---

## Materi 01 — Integer Scaling & Pixel Art Tajam

- **Tema Kanvas:** Obsidian Dark (`#121214`)
- **Gaya Hook:** `editorial-split`
- **Jumlah Slide:** 5 Slide

### Slide 1 — Hook (`editorial-split`)
- **Badge:** `PIXEL ART // 01`
- **Meta:** `INTEGER SCALING`
- **Headline:** `RAHASIA SPRITE`
- **Accent Headline:** `TAJAM 100%`
- **Subhook:** `Cara mengunci skala pixel art 2D agar tetap crisp tanpa blur di layar ponsel maupun monitor.`
- **CTA Cue:** `SWIPE UNTUK BEDAH`

### Slide 2 — Step 01 (`role: step`, `stepNumber: 1`)
- **Label:** `01 // MASALAH UTAMA`
- **Judul:** `KENAPA SPRITE\nJADI BURAM?`
- **Isi:** `Skala pecahan seperti 1.5x memaksa GPU mencampur warna piksel bersebelahan lewat filter bilinear.`
- **Code Block (`viewport.gd` • `gdscript` • Focus baris 2, 3):**
```gdscript
func lock_pixel_scale(win: Vector2i):
	var scale := floor(win.y / 270.0)
	var safe_scale = max(1, int(scale))
	return Vector2i(480, 270) * safe_scale
```

### Slide 3 — Step 02 (`role: step`, `stepNumber: 2`)
- **Label:** `02 // INTEGER LOCK`
- **Judul:** `KUNCI KELIPATAN\nBULAT (2X, 4X, 8X)`
- **Isi:** `Setiap 1 piksel asli menjadi blok 4x4 piksel identik sehingga tepi sprite tetap tajam sempurna.`
- **Visual:** Asset Pixel Art `8x INTEGER SCALE (256PX)` dengan border frame aktif.

### Slide 4 — Step 03 (`role: step`, `stepNumber: 3`)
- **Label:** `03 // SHADER SNAP`
- **Judul:** `MATIKAN FILTER\nLINEAR DI GLSL`
- **Isi:** `Paksa UV koordinat membulat ke grid texel sebelum sampling warna dari sprite sheet.`
- **Code Block (`pixel_snap.glsl` • `glsl` • Focus baris 2, 3):**
```glsl
vec2 snapUV(vec2 uv, vec2 texSize) {
  vec2 texel = floor(uv * texSize) + 0.5;
  return texel / texSize;
}
// Gunakan nearest-neighbor sampling
```

### Slide 5 — CTA
- **Judul Studio:** `PIXELDECK VISUAL LAB`
- **Genre:** `2D Pixel Art & Shader`
- **Platform:** `Save & Share Post`
- **Status:** `Siap Dipakai di Engine`
- **Tombol CTA:** `FOLLOW UNTUK BEDAH VISUAL ART`

---

## Materi 02 — Palet Warna & Hue Shifting

- **Tema Kanvas:** Warm Alabaster (`#F2EFE9`)
- **Gaya Hook:** `bento-hero`
- **Jumlah Slide:** 5 Slide

### Slide 1 — Hook (`bento-hero`)
- **Badge:** `COLOR LAB // 02`
- **Meta:** `HUE SHIFTING`
- **Headline:** `SHADING HIDUP`
- **Accent Headline:** `ANTI KUSAM`
- **Subhook:** `Cara menggeser rona warna saat membuat bayangan dan highlight agar pixel art lebih berkarakter.`
- **CTA Cue:** `SWIPE UNTUK BEDAH`

### Slide 2 — Materi 01 (`role: editorial`)
- **Label:** `01 // HUE SHIFTING`
- **Judul:** `JANGAN GELAPKAN\nPAKAI HITAM MURNI`
- **Isi:** `Geser hue bayangan menuju ungu atau biru dingin, dan arahkan highlight ke kuning hangat.`
- **Color Swatch (`PALET HUE SHIFT`):**
  - `#FFE066` (Highlight Hangat)
  - `#FF9F1C` (Midtone Cerah)
  - `#FF4D2D` (Base Color)
  - `#7B2CBF` (Shadow Dingin)
  - `#1E1B4B` (Deep Shadow)

### Slide 3 — Materi 02 (`role: editorial`)
- **Label:** `02 // VALUE CONTRAST`
- **Judul:** `PISAHKAN KARAKTER\nDARI BACKGROUND`
- **Isi:** `Jaga background tetap rendah saturasi agar karakter utama dengan aksen kontras langsung terbaca.`
- **Visual:** Asset Pixel Art dengan label `HIGH VALUE SEPARATION`.

### Slide 4 — Materi 03 (`role: editorial`)
- **Label:** `03 // PALETTE SWAP`
- **Judul:** `REMAPPING PALET\nOTOMATIS DI GLSL`
- **Isi:** `Gunakan tekstur 1D lookup table (LUT) untuk mengganti skin warna karakter tanpa menggambar ulang.`
- **Code Block (`palette_swap.glsl` • `glsl` • Focus baris 4, 5):**
```glsl
uniform sampler2D palette_lut;
void fragment() {
  vec4 src = texture(TEXTURE, UV);
  vec4 pal = texture(palette_lut, vec2(src.r, 0.5));
  COLOR = vec4(pal.rgb, src.a);
}
```

### Slide 5 — CTA
- **Judul Studio:** `COLOR LAB STUDIO`
- **Genre:** `Visual Art & Color Theory`
- **Platform:** `Save & Bagikan Post`
- **Status:** `Praktikkan di Kanvas`
- **Tombol CTA:** `FOLLOW UNTUK MATERI ART LAINNYA`

---

## Materi 03 — Siluet & Outline Karakter 2D

- **Tema Kanvas:** Obsidian Dark (`#121214`)
- **Gaya Hook:** `minimal-poster`
- **Jumlah Slide:** 5 Slide

### Slide 1 — Hook (`minimal-poster`)
- **Badge:** `CHARACTER // 03`
- **Meta:** `SILUET & OUTLINE`
- **Headline:** `DESAIN KARAKTER`
- **Accent Headline:** `MUDAH DIBACA`
- **Subhook:** `Tiga prinsip visual art untuk menjaga siluet karakter 2D tetap kuat dan bebas garis patah.`
- **CTA Cue:** `SWIPE UNTUK BEDAH`

### Slide 2 — Step 01 (`role: step`, `stepNumber: 1`)
- **Label:** `01 // SILHOUETTE TEST`
- **Judul:** `KENALI KARAKTER\nDARI BAYANGAN`
- **Isi:** `Uji sprite dengan warna solid gelap. Senjata, tanduk, atau jubah harus tetap jelas terbaca.`
- **Visual:** Asset Pixel Art dengan label `SILUET KARAKTER KUAT`.

### Slide 3 — Step 02 (`role: step`, `stepNumber: 2`)
- **Label:** `02 // CLEAN OUTLINE`
- **Judul:** `SHADER OUTLINE 2D\nSECARA DINAMIS`
- **Isi:** `Deteksi piksel transparan di samping piksel solid untuk menggambar outline 1px secara otomatis.`
- **Code Block (`outline_2d.glsl` • `glsl` • Focus baris 4, 5):**
```glsl
vec2 ps = TEXTURE_PIXEL_SIZE;
float a = texture(TEXTURE, UV + vec2(ps.x, 0)).a;
a += texture(TEXTURE, UV - vec2(ps.x, 0)).a;
if (COLOR.a == 0.0 && a > 0.0) {
  COLOR = vec4(0.07, 0.07, 0.08, 1.0);
}
```

### Slide 4 — Step 03 (`role: step`, `stepNumber: 3`)
- **Label:** `03 // SEL-OUT TINT`
- **Judul:** `WARNA GARIS TEPI\nMENGIKUTI MATERIAL`
- **Isi:** `Ganti outline hitam pekat dengan versi lebih gelap dari warna material agar sprite terlihat halus.`
- **Color Swatch (`TINTED OUTLINE PALETTE`):**
  - `#C8F135` (Highlight Acid)
  - `#3A5A12` (Outline Hijau Gelap)
  - `#FF4D2D` (Highlight Merah)
  - `#6E1409` (Outline Merah Gelap)
  - `#121214` (Obsidian Ink)

### Slide 5 — CTA
- **Judul Studio:** `SPRITE STUDIO`
- **Genre:** `2D Character & Visual Art`
- **Platform:** `Save & Share Post`
- **Status:** `Eksperimen di Kanvas`
- **Tombol CTA:** `FOLLOW UNTUK BEDAH VISUAL ART`
