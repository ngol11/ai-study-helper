# AI Study Helper

Aplikasi web sederhana berbasis AI untuk mengubah catatan pelajaran menjadi **ringkasan poin penting** dan **kuis pilihan ganda interaktif** secara otomatis.

## Fitur Utama
- Input catatan pelajaran bebas dengan validasi otomatis.
- Pilihan jumlah soal latihan (3 atau 5 soal).
- Ringkasan materi terstruktur yang dihasilkan AI.
- Kuis pilihan ganda interaktif dengan pemeriksaan jawaban otomatis, skor, dan penjelasan di tiap soal.
- Keamanan API Key menggunakan Backend Express dan file `.env`.

## Teknologi yang Digunakan
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`fetch` API)
- **Backend:** Node.js, Express.js, `dotenv`
- **AI Provider:** Groq API (`openai/gpt-oss-20b`) dengan JSON Structured Output

## Arsitektur Singkat
```text
Browser (public/index.html + app.js)
        │  POST /api/generate
        ▼
Backend Express (server.js)
        │  Bearer GROQ_API_KEY (.env)
        ▼
Groq AI API (JSON Response)
```

## Cara Menjalankan di Lokal
1. Clone repository ini, lalu masuk ke folder proyek:
   ```bash
   cd ai-study-helper
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Salin `.env.example` menjadi `.env`, lalu isi `GROQ_API_KEY` dari [GroqCloud Console](https://console.groq.com/keys):
   ```env
   GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
   PORT=3000
   ```
4. Jalankan server:
   ```bash
   node --use-system-ca server.js
   ```
5. Buka browser dan kunjungi `http://localhost:3000`.
