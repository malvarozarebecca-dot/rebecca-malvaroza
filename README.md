# Rebecca Malvaroza

Website portofolio pribadi Rebecca Malvaroza, dalam Bahasa Indonesia dan English.

**[Buka websitenya](https://malvarozarebecca-dot.github.io/rebecca-malvaroza/)** · [Versi pertama (arsip)](https://malvarozarebecca-dot.github.io/rebecca-malvaroza/arsip/)

![Tampilan website Rebecca Malvaroza](assets/og.jpg)

## Isi website

- **Perjalanan 2020 sampai sekarang**, dari lomba nyanyi solo sampai kuliah di Jakarta
- **15 prestasi**, masing-masing dengan foto atau sertifikatnya
- **Lemari piala** dan mahkota 3D yang bisa diputar
- **Galeri**, pengalaman brand dan organisasi, media dan film, pendidikan
- **Kontak** yang langsung menyiapkan pesan WhatsApp atau email

## Struktur folder

```
index.html        halaman utama
css/
  tokens.css      warna, font, ukuran (ganti tampilan dari sini)
  base.css        aturan dasar
  styles.css      tata letak dan komponen
js/
  data.js         semua isi teks, ID dan EN
  script.js       interaksi halaman
  aksen-3d.js     mahkota, piala, dan aksen 3D (hasil build)
assets/
  foto/           foto utama
  galeri/         foto galeri
  bukti/          sertifikat dan foto prestasi
  font/           font dan lisensinya
  og.jpg          gambar saat link dibagikan
arsip/            versi pertama website, disimpan utuh
sumber-3d/        kode asal aksen 3D
```

## Cara mengubah isi

Hampir semua teks ada di `js/data.js`. Edit langsung di GitHub (ikon pensil), lalu **Commit changes**. Website ikut berubah beberapa menit kemudian.

**Menambah bukti prestasi.** Taruh gambarnya di `assets/bukti/`, lalu isi `photo` pada prestasinya di bagian `achievements`:

```js
photo: "assets/bukti/nama-file.webp",
link: "https://...",   // opsional
```

**Menambah foto galeri.** Taruh fotonya di `assets/galeri/`, lalu tambahkan di bagian `gallery`.

**Mengganti foto utama.** Timpa `assets/foto/rebecca-portrait.jpg` dengan foto vertikal.

> Repo dan website ini publik. Tutup dulu NIM, NIP, alamat, atau data orang lain sebelum mengunggah sertifikat dan foto.

## Menjalankan di komputer

Klik dua kali `index.html`. Tidak perlu memasang apa pun.

Aksen 3D hanya perlu dibangun ulang kalau modelnya diubah:

```bash
cd sumber-3d
npm install
npm run build
```

## Lisensi pihak ketiga

- Font Lilita One dan Nunito: SIL Open Font License (`assets/font/OFL.txt`)
- Three.js: MIT
