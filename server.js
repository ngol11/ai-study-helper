require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Middleware untuk membaca JSON dan menyajikan folder public
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// 2. Endpoint API: kirim catatan ke Groq AI (Llama 3.3)
app.post("/api/generate", async (req, res) => {
  const { notes, count = 5 } = req.body;

  if (!notes || typeof notes !== "string" || notes.trim().length < 20) {
    return res.status(400).json({
      error: "Catatan minimal 20 karakter agar bisa diproses.",
    });
  }

  const groqApiKey = process.env.GROQ_API_KEY?.trim();
  if (!groqApiKey || groqApiKey === "ISI_GROQ_API_KEY_KAMU_DI_SINI") {
    return res.status(500).json({
      error: "GROQ_API_KEY belum diisi di file .env. Silakan isi dulu lalu restart server.",
    });
  }

  const questionCount = Math.min(Math.max(Number(count) || 5, 1), 10);

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `Kamu adalah guru yang ramah dan jelas.
Selalu balas HANYA dalam format JSON valid dengan struktur persis seperti ini:
{
  "summary": ["poin ringkasan 1", "poin ringkasan 2", "poin ringkasan 3"],
  "quiz": [
    {
      "question": "Teks pertanyaan?",
      "options": ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
      "answerIndex": 0,
      "explanation": "Penjelasan singkat mengapa jawaban tersebut benar."
    }
  ]
}
Pastikan answerIndex berupa angka 0, 1, 2, atau 3 sesuai indeks pilihan yang benar. Gunakan bahasa Indonesia.`,
          },
          {
            role: "user",
            content: `Buatkan 3-5 poin ringkasan dan tepat ${questionCount} soal pilihan ganda berdasarkan catatan pelajaran berikut:\n\n"""\n${notes.trim()}\n"""`,
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Error Groq API:", data);
      return res.status(500).json({
        error: data?.error?.message || "Gagal menghubungi Groq AI. Cek kembali API Key kamu.",
      });
    }

    const content = data.choices?.[0]?.message?.content;
    const result = JSON.parse(content);
    return res.json(result);
  } catch (err) {
    console.error("Error Server:", err);
    return res.status(500).json({
      error: "Gagal menghubungi Groq AI. Pastikan API Key benar dan koneksi internet lancar.",
    });
  }
});

// 3. Jalankan server
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
