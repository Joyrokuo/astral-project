# Arena Cup - Website Pengelola Turnamen Game

Website statis (HTML, CSS, JavaScript) untuk mengelola turnamen game.

## Fitur

- Banner turnamen dengan hitung mundur
- Daftar tim dan pemain, dengan foto tim (unggah sendiri, atau foto default bawaan jika kosong)
- Jadwal otomatis dan bracket gugur (BYE otomatis untuk jumlah tim ganjil)
- Leaderboard, podium, dan halaman hasil pertandingan
- Mode admin (PIN demo: 1234) dan mode terang/gelap

## Struktur file

| File | Fungsi |
|------|--------|
| index.html | Halaman utama |
| style.css | Tampilan |
| script.js | Logika (tim, bracket, skor, leaderboard) |
| README.md | Dokumentasi |

## Menjalankan di lokal

Buka `index.html` di browser. Tidak perlu server atau instalasi.

## Deploy ke GitHub Pages

### Cara 1: lewat browser (tanpa terminal)

1. Daftar atau login di https://github.com.
2. Klik tanda **+** di kanan atas, pilih **New repository**.
3. Isi nama repository, misalnya `arena-cup`. Pilih **Public**, lalu **Create repository**.
4. Klik **uploading an existing file** (atau **Add file > Upload files**).
5. Unggah `index.html`, `style.css`, `script.js`, dan `README.md`, lalu klik **Commit changes**.
6. Buka **Settings > Pages**.
7. Di bagian **Build and deployment**, pada **Source** pilih **Deploy from a branch**.
8. Pada **Branch** pilih `main` dan folder `/ (root)`, lalu **Save**.
9. Tunggu beberapa menit (bisa sampai 10 menit), lalu buka:
   `https://USERNAME.github.io/arena-cup/`

### Cara 2: lewat terminal (Git)

Buat repository kosong di GitHub dulu, lalu di folder proyek:

```
git init
git add .
git commit -m "Website turnamen game"
git branch -M main
git remote add origin https://github.com/USERNAME/arena-cup.git
git push -u origin main
```

Saat diminta password, gunakan Personal Access Token (Settings > Developer settings > Personal access tokens), bukan password akun.
Setelah itu lanjutkan dari langkah 6 di Cara 1.

### Memperbarui website

Unggah ulang file yang diubah (atau `git add . && git commit -m "update" && git push`). Situs akan diperbarui otomatis.

## Catatan penting

- Nama file harus huruf kecil semua dan persis sama. GitHub Pages membedakan huruf besar dan kecil.
- `index.html`, `style.css`, dan `script.js` harus berada di folder yang sama.
- GitHub Pages hanya hosting statis. Data tim dan skor disimpan di browser (localStorage) masing-masing pengguna, sehingga perubahan admin tidak terlihat oleh pengunjung lain.
- PIN admin ada di `script.js` (fungsi `login`). Ini hanya simulasi, bukan keamanan sungguhan.
- GitHub Pages gratis untuk repository Public.
