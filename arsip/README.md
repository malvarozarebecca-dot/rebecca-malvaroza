# Rebecca Malvaroza — Personal Branding Website

Website personal branding responsif dan bilingual (**ID / EN**) untuk **Rebecca Malvaroza**, dirancang dengan gaya *Warm Editorial Luxury × Modern Indonesian Cultural Heritage* (palet Ivory `#FAF7F2`, Deep Burgundy `#7A1E2B`, dan Antique Gold `#B68D40`).

## Struktur File
- `index.html` — Struktur semantik halaman & metadata SEO/OpenGraph
- `styles.css` — Design system lengkap, responsif (mobile/tablet/desktop), animasi halus, dan style cetak CV (`@media print`)
- `data.js` — Seluruh data CV (Prestasi, Pengalaman Brand Ambassador, Organisasi, Media & Film, Pendidikan, Skills) dalam Bahasa Indonesia & English
- `script.js` — Interaktivitas (toggle ID/EN, filter prestasi + modal detail, tab pengalaman, copy kontak + toast, form kolaborasi ke WhatsApp/Email, scroll spy)
- `assets/rebecca-portrait.jpg` — Foto potret Rebecca yang diekstrak dari CV PDF

## Cara Membuka
Cukup klik dua kali file `index.html` untuk membukanya langsung di browser (tanpa perlu install Node.js atau build step).

## Cara Ganti Foto dengan Foto HD / Photoshoot
Untuk tampilan lebih maksimal, timpa file:
```
assets/rebecca-portrait.jpg
```
dengan foto potret resolusi tinggi (rasio vertikal `3:4` atau `4:5` sangat disarankan).

## Cara Deploy Gratis
Website ini adalah *pure static site* sehingga bisa langsung di-deploy gratis dalam hitungan detik ke:
- **Vercel** / **Netlify** (drag & drop folder `rebecca-malvaroza`)
- **GitHub Pages** (push semua file ke repo GitHub lalu aktifkan Pages)
