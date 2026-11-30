# Forum Diskusi & Sesi Tanya Jawab — Kelompok 10 ISD

Aplikasi web interaktif real-time untuk sesi presentasi mata kuliah **Ilmu Sosial Dasar** (*Pertentangan Sosial & Integrasi Masyarakat*) oleh **Kelompok 10: Agung Frakoso & Elifa Baryza Ramadani**.

## Fitur Utama

1. **Forum Tanya Jawab Real-Time (Firebase Firestore)**
   - Ajukan pertanyaan dengan Nama, Kelompok/Kelas, dan Referensi Slide (1–28, opsional).
   - Pembaruan real-time (`onSnapshot`) di seluruh perangkat audiens & proyektor tanpa refresh.
   - Verifikasi PIN Presenter sederhana (`1010` secara default) untuk menjawab pertanyaan dengan label **Dijawab oleh Kelompok 10**.
   - Upvote/dukung pertanyaan, filter status (*Semua*, *Belum Dijawab*, *Sudah Dijawab*), dan pencarian cepat.

2. **Materi PPT (`ISBD_2.pdf` Viewer)**
   - Slide viewer interaktif dengan navigasi *Slide Sebelumnya* / *Slide Selanjutnya*, *Fullscreen*, dan *Download Materi (PDF)*.
   - Panel **Daftar Isi & Lompat Cepat Bab** (Slide 1–3, 4–7, 8–9, 10–19, 20–23, 24–28).

3. **Mini Games (Anti-Bosan)**
   - **Kuis Kilat ISD**: 5 soal pilihan ganda interaktif beserta skor akhir dan pembahasan singkat.
   - **Spin Wheel / Acak Penanya**: Roda putar untuk memilih kelompok audiens secara acak (Kelompok 1–12, dapat ditambah/dihapus).

---

## Panduan Setup Sebelum Deploy ke Vercel

### 1. Penempatan File Materi (`public/ISBD_2.pdf`)
Letakkan file PDF materi presentasi Anda ke dalam folder `public/` dengan nama persis:
```
public/ISBD_2.pdf
```
> **Catatan:** Pastikan penulisan huruf besar/kecil sama persis (`ISBD_2.pdf`), karena Vercel/Linux bersifat *case-sensitive*.

### 2. Setup Firebase Firestore & Security Rules
1. Buka [Firebase Console](https://console.firebase.google.com/) dan buat proyek baru (atau gunakan proyek yang sudah ada).
2. Aktifkan **Cloud Firestore** (pilih lokasi terdekat, misalnya `asia-southeast2` Jakarta atau `asia-southeast1` Singapore).
3. Masuk ke tab **Firestore Database -> Rules**, lalu salin isi file `firestore.rules` dari repositori ini dan klik **Publish**:
   - Aturan ini mengizinkan semua peserta membaca pertanyaan (`allow read: if true`), membuat pertanyaan baru dengan validasi field, serta melakukan update upvote atau jawaban presenter tanpa mengizinkan penghapusan sembarangan.
4. Masuk ke **Project Settings -> Your apps -> Add app (Web)** untuk mendapatkan konfigurasi Firebase (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).

### 3. Konfigurasi Environment Variables
Salin `.env.example` menjadi `.env.local` untuk pengembangan lokal:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_PRESENTER_PIN=1010
```

### 4. Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

### 5. Deploy ke Vercel
1. Push kode ke GitHub/GitLab/Bitbucket (pastikan `public/ISBD_2.pdf` ikut ter-commit).
2. Import proyek di [Vercel](https://vercel.com/).
3. Pada bagian **Environment Variables** di Vercel, masukkan keenam variabel `NEXT_PUBLIC_FIREBASE_*` (dan opsional `NEXT_PUBLIC_PRESENTER_PIN`).
4. Klik **Deploy**.
