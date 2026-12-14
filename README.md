# Mentari Mart — Point of Sale (Web POS)

Aplikasi kasir (*Point of Sale*) modern bergaya minimarket berbasis web yang dibangun menggunakan **HTML5, CSS3, dan Vanilla JavaScript**. Aplikasi ini berjalan langsung di browser tanpa memerlukan server, database eksternal, ataupun proses instalasi, dengan penyimpanan data lokal menggunakan `localStorage` dan `sessionStorage`.

Panduan lengkap penggunaan aplikasi tersedia dalam format Word: [Unduh Panduan Aplikasi Mentari Mart](Panduan_Aplikasi_Mentari_Mart.docx).

## Fitur Utama

### Transaksi & Katalog Kasir
- **Katalog Produk Interaktif**: Pencarian nama/kode barang, filter kategori, pengurutan (nama, harga, stok), serta pilihan tampilan kotak (*grid*) dan daftar (*list*).
- **Scan & Barcode Uji**: Pemindaian barcode produk melalui kamera atau unggah foto, serta daftar barcode uji siap pakai.
- **Keranjang Belanja & Tahan Pesanan**: Tambah/kurangi jumlah item, lencana stok menipis, fitur tahan (*hold*) pesanan, dan unggah foto produk kustom.
- **Layanan Digital (Top Up)**: Simulasi pembelian **Pulsa**, **Token Listrik (PLN)**, dan **Top Up E-Wallet** (OVO, ShopeePay, DANA, GoPay).

### Pembayaran & Struk
- **Multi-Metode Pembayaran**: Mendukung **Tunai** (dengan tombol nominal cepat & hitung kembalian otomatis), **QRIS** (bisa unggah QRIS toko sendiri), dan **Debit**.
- **Diskon & Member**: Diskon member (dapat diatur persentasenya) dan diskon per barang.
- **Struk & Riwayat**: Tampilan struk transaksi siap cetak dan riwayat transaksi harian.

### Manajemen & Panel Admin
- **Login Berbasis Peran**: Pemisahan hak akses antara **Kasir** dan **Admin**.
- **Kelola Barang & Restock**: Tambah produk baru, pembaruan stok, dan manajemen diskon.
- **Laporan Harian & Untung/Rugi**: Rekap penjualan, modal, diskon, kerugian barang kedaluwarsa, serta cetak laporan harian.
- **Stok, Supplier & Kedaluwarsa**: Peringatan stok menipis dan barang mendekati/melewati tanggal kedaluwarsa, serta manajemen data supplier.
- **Impor/Ekspor Data**: Pengaturan harga modal via CSV serta ekspor/impor cadangan data dalam format JSON.
- **Personalisasi**: Mode tema terang/gelap serta pengaturan nama dan foto profil kasir di header.

## Struktur Folder

```text
mentari-mart/
├── assets/
│   ├── products/        # Foto produk berdasarkan kode barang (<kode>.jpg)
│   ├── services/        # Ikon & foto layanan (pulsa, listrik, e-wallet, provider)
│   ├── avatar.png       # Foto profil kasir bawaan
│   ├── login-bg.jpg     # Latar halaman login
│   ├── MENTARI logo.svg # Logo Mentari Mart
│   └── qris-toko.png    # Gambar QRIS toko
├── css/                 # Stylesheet modular (base, layout, catalog, cart, admin, dll.)
├── js/                  # Modul logika aplikasi (auth, catalog, cart, receipt, layanan, admin, dll.)
├── index.html           # Halaman utama aplikasi
└── README.md            # Dokumentasi proyek
```

## Cara Menjalankan

1. Unduh atau *clone* repositori ini.
2. Buka file `index.html` langsung menggunakan browser modern (Chrome, Edge, Firefox, dll.).
3. Masuk menggunakan akun bawaan berikut:

| Peran | Username | Password | Akses |
| :--- | :--- | :--- | :--- |
| **Kasir** | `kasir` | `kasir123` | Transaksi, katalog, keranjang, layanan top up, kelola barang |
| **Admin** | `admin` | `admin123` | Seluruh fitur kasir + laporan harian, stok, supplier, cadangan data |

> **Catatan:** Kredensial dapat diubah pada objek `AKUN` di file `js/auth.js`. Karena autentikasi berjalan di sisi klien (*browser-only*), sistem login ini ditujukan untuk simulasi alur kerja dan bukan pengaman data produksi.

## Teknologi yang Digunakan
- **HTML5**
- **CSS3** (Custom Properties, Grid, Flexbox, Responsive Mobile Bar)
- **JavaScript (ES6+)**
- **Web Storage API** (`localStorage` & `sessionStorage`)
