# Rebecca Malvaroza: Personal Website

Website personal responsif dan bilingual (**ID / EN**) untuk **Rebecca Malvaroza**.

## Struktur File
- `index.html`: struktur halaman dan metadata
- `styles.css`: tata letak dan komponen
- `tokens.css`: warna, font, ukuran, dan jarak (ganti tampilan dari sini)
- `base.css`: aturan dasar
- `data.js`: seluruh isi teks dalam Bahasa Indonesia dan English
- `script.js`: ganti bahasa, filter prestasi, detail prestasi, salin kontak, form ke WhatsApp/Email
- `assets/crown.js`: mahkota 3D dan aksen 3D (pita, bintang, hati, permata, mikrofon, clapperboard, topi wisuda), Three.js lisensi MIT, dimuat setelah halaman selesai terbuka
- `assets/`: foto, font, ikon, dan gambar preview link

## Cara Membuka
Klik dua kali `index.html`.

## Cara Menambah Bukti Prestasi
Di `data.js`, cari prestasinya di bagian `achievements`, lalu isi:
```js
photo: "assets/puteri-nusantara.jpg",
link: "https://...",
```
Foto dan link muncul saat "Lihat detail" dibuka. Kalau kosong, tidak ditampilkan.

## Cara Ganti Foto Utama
Timpa `assets/rebecca-portrait.jpg` dengan foto vertikal resolusi tinggi.

## Cara Update di GitHub
Upload semua file dan folder ini ke repo, timpa yang lama. GitHub Pages akan memperbarui web-nya sendiri.

## Lisensi Font
Lilita One dan Nunito (SIL Open Font License), lihat `assets/OFL.txt`.

- `assets/galeri/`: foto galeri. Tambah foto baru di `data.js` bagian `gallery`.
