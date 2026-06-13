# 🐸 Nyebrang (Isometric Crossy Road Clone)

**Nyebrang** adalah game berbasis web 2.5D dengan grafis *Isometric* murni yang terinspirasi dari mekanik game klasik *Crossy Road*. Game ini dibangun menggunakan **HTML5 Canvas**, **CSS murni**, dan **Vanilla JavaScript** tanpa menggunakan *asset* gambar atau *library* eksternal tambahan. Project ini dirancang sepenuhnya responsif agar dapat dimainkan dengan nyaman di layar laptop (keyboard) maupun HP/Tablet (layar sentuh).

## 🚀 Demo Live
Mainkan game langsung di browser kamu melalui GitHub Pages:
👉 **(https://RayanHakim.github.io/Nyebrang/)** *(Sesuaikan dengan URL repositori kamu)*

---

## ✨ Fitur Unggulan

* **Grafis Isometric 2.5D Murni:** Semua objek (karakter, jalan, mobil, kayu, pohon) dirender secara matematis menggunakan proyeksi poligon canvas 2D.
* **Anti Z-Fighting Render Sorting:** Algoritma *depth-sorting* yang memastikan objek di atas lantai tidak akan pernah tertimpa atau tenggelam oleh elemen latar belakang.
* **Fisika Menyebrang Sungai:** Karakter akan otomatis ikut hanyut/terseret menyamping jika berhasil melompat dan berdiri di atas batang kayu yang bergerak.
* **Animasi Dinamis:** Dilengkapi dengan efek visual ombak air sungai (*Sine wave*), animasi melompat melambung (Z-axis parabola), dan bayangan objek (*shadows*).
* **Grid Snapping Otomatis:** Posisi karakter akan otomatis diluruskan kembali ke grid ubin setelah hanyut di atas kayu agar gerakan berikutnya tidak melenceng.
* **100% Responsif & Mobile Friendly:** Dilengkapi dengan D-Pad virtual berbasis *Pointer Events* yang instan tanpa *delay* sentuhan di perangkat *mobile*.

---

## 🎮 Cara Bermain

Tujuan utama game ini adalah melompat sejauh mungkin ke depan untuk mengumpulkan skor tertinggi sambil menghindari rintangan yang ada.

### Kontrol PC / Laptop:
* **W / Arrow Up**: Melompat ke Depan
* **S / Arrow Down**: Melompat ke Belakang
* **A / Arrow Left**: Melompat ke Kiri
* **D / Arrow Right**: Melompat ke Kanan

### Kontrol HP / Tablet:
* Gunakan tombol **▲, ▼, ◀, ▶** pada D-Pad virtual yang otomatis muncul di bagian bawah layar smartphone kamu.

### Peraturan Game:
1. **Awas Ditabrak!** Jangan sampai badan karakter bertabrakan dengan mobil berwarna-warni yang melaju di aspal.
2. **Jangan Tenggelam!** Sungai biru adalah area mematikan. Kamu hanya bisa menyebrang dengan melompat tepat di atas batang kayu yang mengapung.
3. **Batas Jembatan:** Jangan biarkan karakter hanyut terlalu jauh ke samping hingga keluar dari pulau/lintasan layang.
4. **Terhalang Objek:** Kamu tidak bisa melompat ke petak yang sudah ditempati oleh pohon hijau atau tosca.

---

## 🛠️ Struktur Project

Project ini dibuat terpisah secara murni agar kode mudah dibaca, dirawat, dan dikembangkan lebih lanjut:

```text
Nyebrang/
│
├── index.html     # Struktur UI Layer, Canvas, dan Kontrol D-Pad Virtual
├── style.css      # Desain tema gelap, Glassmorphism UI, dan Layout Responsif
├── script.js     # Engine Isometric, Sistem Input, Fisika Sungai, & Game Loop
└── README.md      # Dokumentasi Proyek
