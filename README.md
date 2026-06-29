# 🎮 PokéExplorer

Aplikasi mobile React Native untuk menjelajahi data Pokémon menggunakan [PokeAPI](https://pokeapi.co). Dibangun sebagai bagian dari Misi 11 Praktikum Pemrograman Mobile(React Native).

---

## 📱 Deskripsi Aplikasi

PokéExplorer memungkinkan pengguna untuk menelusuri daftar Pokémon, mencari berdasarkan nama atau nomor, melihat detail lengkap, menyimpan favorit, serta mengurutkan dan memfilter data semuanya dengan UI yang responsif dan animasi yang halus.

---

## 🌐 API yang Digunakan

| Detail | Keterangan |
|--------|------------|
| **API** | [PokeAPI](https://pokeapi.co) |
| **Endpoint List** | `https://pokeapi.co/api/v2/pokemon?limit=20&offset=0` |
| **Endpoint Detail** | `https://pokeapi.co/api/v2/pokemon/{name}` |
| **Auth** | Tidak diperlukan (gratis, tanpa API key) |
| **Format** | JSON |

---

## ✅ Daftar Fitur

### 🟢 Level 1 — Core (Wajib)
- [x] **Fetch data** dari PokeAPI dengan `async/await` + `fetch`
- [x] **`useEffect`** dengan dependency array `[]` (fetch sekali saat mount)
- [x] **3 kondisi UI**: Loading (Skeleton), Error (pesan + tombol Coba Lagi), Success (data tampil)
- [x] **`try/catch/finally`** — error handling lengkap, loading selalu dimatikan di `finally`
- [x] **`FlatList`** dengan `data`, `renderItem`, `keyExtractor`
- [x] **Kartu item** menampilkan: sprite/gambar, nama, nomor ID, tipe Pokémon (3+ field)
- [x] **Tombol Retry** yang memanggil ulang fungsi fetch saat error

### 🟡 Level 2 — Pengembangan (4 dari 6)
- [x] 🔄 **Pull-to-Refresh** — `RefreshControl` dengan `refreshing` & `onRefresh`
- [x] 🔎 **Search / Filter** — TextInput filter lokal berdasarkan nama & nomor ID
- [x] 📄 **Layar Detail** — Modal bottom-sheet dengan info lengkap (stats, tinggi, berat, kemampuan)
- [x] ⭐ **Favorit Lokal** — tandai favorit, disimpan ke `AsyncStorage`, filter tampil favorit saja
- [x] 🎨 **Empty State** — tampilan ramah saat hasil pencarian kosong (emoji + teks deskriptif)

### 🔴 Level 3 — Bonus
- [x] 📜 **Pagination / Infinite Scroll** — `onEndReached` memuat 20 Pokémon tambahan otomatis
- [x] 🔃 **Sorting** — urutkan berdasarkan Nomor ID (naik/turun) dan Nama (A-Z / Z-A)
- [x] 💀 **Skeleton Loading** — placeholder abu-abu beranimasi pulse saat data loading (bukan spinner biasa)
- [x] 🎞️ **Animasi Fade-in** — kartu muncul dengan animasi `Animated.timing` saat data berhasil dimuat

---

## 📸 Screenshot

| Loading (Skeleton) | Success | Error |
|---|---|---|
| ![Loading](assets/screenshots/1-loading.jpeg) | ![Success](assets/screenshots/2-success.jpeg) | ![Error](assets/screenshots/3-error.jpeg) |

| Detail Modal | Search / Filter | Favorit |
|---|---|---|
| ![Detail](assets/screenshots/4-detail.jpeg) | ![Search](assets/screenshots/5-search.jpeg) | ![Favorit](assets/screenshots/6-favorit.jpeg) |

| Empty State |
|---|
| ![Empty State](assets/screenshots/7-empty-state.jpeg) |

---

## 🛠️ Tech Stack

| Teknologi | Versi | Kegunaan |
|-----------|-------|----------|
| React Native | 0.73 | Framework UI mobile |
| Expo | ~56.0 | Build & development toolchain |
| `fetch` (built-in) | Native | HTTP request ke PokeAPI |
| `AsyncStorage` | 1.21.0 | Persistensi data favorit |
| `Animated` API | Built-in RN | Animasi fade-in & skeleton pulse |

---

## 🚀 Cara Menjalankan

### Prasyarat
- Node.js 18+
- npm atau yarn
- Expo Go di HP (iOS / Android)

### Langkah

```bash
# 1. Clone repository
git clone https://github.com/eykelagitha/PokeExplorer.git
cd poke-explorer

# 2. Install dependencies
npm install

# 3. Jalankan development server
npx expo start

# 4. Scan QR Code di Expo Go
```

> **Catatan:** Pastikan HP dan laptop terhubung ke WiFi yang sama.

---

## 🔗 Link

- **Expo Snack:** [https://snack.expo.dev/@eykel21/pokeexplorer](https://snack.expo.dev)
- **GitHub Repo:** [https://github.com/eykelagitha/PokeExplorer.git](https://github.com)

---

## 📝 Penjelasan Teknis

### Mengapa `fetch` bukan `axios`?

Aplikasi ini menggunakan `fetch` bawaan JavaScript karena:
1. **Tidak perlu install dependency tambahan** — `fetch` sudah tersedia di React Native
2. **Lebih ringan** — tidak menambah ukuran bundle
3. **Cukup untuk kebutuhan GET request** sederhana ke REST API publik

Jika menggunakan `axios`, codenya akan seperti:
```javascript
// fetch (digunakan di app ini)
const res = await fetch('https://pokeapi.co/api/v2/pokemon');
const data = await res.json();

// axios (alternatif)
const { data } = await axios.get('https://pokeapi.co/api/v2/pokemon');
```

`axios` lebih unggul untuk: interceptor request/response, timeout otomatis, dan transformasi data otomatis.

### Arsitektur State

```
allPokemon[]      ← raw data dari API
     ↓ filter + sort
displayed[]       ← ditampilkan di FlatList
```

---

## 👤 Informasi

- **Nama:** Eykel Agitha Kemabaren
- **NIM:** 243303621275
- **Program Studi:** Sistem Informasi — UNPRI
- **Mata Kuliah:** Praktikum Pemrograman Mobile (Reeact Native)

---

