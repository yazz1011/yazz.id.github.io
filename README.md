# MateriKu — Perpustakaan Digital PDF

Website statis GitHub Pages + Supabase. Pengunjung dapat mengirim PDF; materi berstatus `pending` dan baru terlihat setelah admin mengubahnya menjadi `approved`.

## 1. Buat project Supabase
1. Buka https://supabase.com/ lalu buat project baru.
2. Buka **Project Settings → API** (atau API Keys).
3. Salin Project URL dan publishable/anon key.
4. Buka **SQL Editor**, tempel seluruh isi `supabase/setup.sql`, lalu klik Run.

## 2. Hubungkan website
Buka `js/config.js` dan ganti:
- `TEMPEL_PROJECT_URL_DI_SINI` dengan Project URL.
- `TEMPEL_PUBLISHABLE_ATAU_ANON_KEY_DI_SINI` dengan publishable key atau anon key.

Gunakan hanya publishable/anon key di website. JANGAN pernah memasukkan `service_role` atau secret key ke file frontend/GitHub.

## 3. Upload ke GitHub
1. Buka repository `yazz.id.github.io`.
2. Klik **Add file → Upload files**.
3. Upload semua isi folder project ini (index.html, css, js, supabase, README.md).
4. Klik **Commit changes**.
5. Buka **Settings → Pages**.
6. Pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu Save.
7. Tunggu deployment selesai. Buka alamat Pages yang ditampilkan GitHub.

## 4. Cara menyetujui materi
1. Buka Supabase → **Table Editor → materials**.
2. Cari baris dengan status `pending`.
3. Periksa judul, kategori, deskripsi, dan file yang dikirim.
4. Jika layak, ubah `status` menjadi `approved`.
5. Jika tidak layak, ubah `status` menjadi `rejected`.
6. Materi approved akan muncul di website setelah halaman dimuat ulang.

Untuk melihat file, buka **Storage → materiku-pdf**.

## Catatan keamanan penting
- Bucket disetel public agar PDF yang sudah disetujui dapat dibaca publik dengan URL biasa. Artinya, file yang belum disetujui secara teknis juga dapat diakses jika seseorang sudah mengetahui URL file-nya. Moderasi pada versi awal ini mengatur tampilan katalog, bukan kerahasiaan file pending.
- Upload publik dapat disalahgunakan untuk spam. Batas ukuran dan tipe file membantu, tetapi belum menggantikan CAPTCHA, rate limit, pemindaian malware, dan proses moderasi yang lebih kuat.
- Jangan menyimpan dokumen pribadi, data sensitif, atau materi yang tidak memiliki izin untuk dibagikan.
- Jangan pernah memasukkan Supabase service role key ke JavaScript frontend.
- Untuk produksi dengan file pending yang benar-benar privat, gunakan bucket private dan proses server/Edge Function untuk membuat signed URL hanya bagi materi yang sudah disetujui.

## Struktur
- `index.html`: halaman utama.
- `css/style.css`: desain responsif.
- `js/config.js`: konfigurasi Supabase.
- `js/app.js`: daftar materi, pencarian, upload.
- `supabase/setup.sql`: bucket, tabel, dan policies.
