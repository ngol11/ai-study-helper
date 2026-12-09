// Ambil elemen HTML yang akan kita kontrol lewat JavaScript
const notesInput = document.getElementById("notes-input");
const questionCount = document.getElementById("question-count");
const generateBtn = document.getElementById("generate-btn");
const loadingBox = document.getElementById("loading");
const errorBox = document.getElementById("error-box");
const resultSection = document.getElementById("result-section");
const summaryList = document.getElementById("summary-list");
const quizContainer = document.getElementById("quiz-container");
const checkAnswersBtn = document.getElementById("check-answers-btn");
const scoreBadge = document.getElementById("score-badge");

// Simpan data kuis terakhir di memori browser agar bisa dinilai
let currentQuiz = [];

// Jalankan fungsi saat tombol "Buat Ringkasan & Kuis" diklik
generateBtn.addEventListener("click", async () => {
  const notes = notesInput.value.trim();

  // Validasi sederhana: pastikan catatan tidak kosong
  if (notes.length < 20) {
    showError("Masukkan catatan minimal 20 karakter supaya AI bisa membuat ringkasan.");
    return;
  }

  // Atur tampilan ke mode loading
  hideError();
  resultSection.classList.add("hidden");
  loadingBox.classList.remove("hidden");
  generateBtn.disabled = true;

  try {
    // Kirim data catatan ke Backend kita sendiri (/api/generate)
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        notes,
        count: Number(questionCount.value),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Terjadi kesalahan di server.");
    }

    renderResult(data);
  } catch (err) {
    showError(err.message);
  } finally {
    loadingBox.classList.add("hidden");
    generateBtn.disabled = false;
  }
});

// Tampilkan ringkasan dan daftar soal ke halaman web
function renderResult(data) {
  // 1. Render daftar ringkasan
  summaryList.innerHTML = "";
  (data.summary || []).forEach((point) => {
    const li = document.createElement("li");
    li.textContent = point;
    summaryList.appendChild(li);
  });

  // 2. Render soal kuis
  currentQuiz = data.quiz || [];
  quizContainer.innerHTML = "";
  scoreBadge.classList.add("hidden");

  currentQuiz.forEach((item, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = "question-item";

    const title = document.createElement("p");
    title.className = "question-title";
    title.textContent = `${index + 1}. ${item.question}`;
    wrapper.appendChild(title);

    item.options.forEach((optionText, optIndex) => {
      const label = document.createElement("label");
      label.className = "option-label";
      label.dataset.qIndex = index;
      label.dataset.optIndex = optIndex;

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `question-${index}`;
      radio.value = optIndex;
      radio.style.marginRight = "0.5rem";

      label.appendChild(radio);
      label.appendChild(document.createTextNode(optionText));
      wrapper.appendChild(label);
    });

    const explanation = document.createElement("p");
    explanation.className = "explanation hidden";
    explanation.id = `explanation-${index}`;
    explanation.textContent = `Penjelasan: ${item.explanation}`;
    wrapper.appendChild(explanation);

    quizContainer.appendChild(wrapper);
  });

  checkAnswersBtn.classList.toggle("hidden", currentQuiz.length === 0);
  resultSection.classList.remove("hidden");
}

// Periksa jawaban dan hitung skor saat tombol "Periksa Jawaban" diklik
checkAnswersBtn.addEventListener("click", () => {
  let score = 0;

  currentQuiz.forEach((item, index) => {
    const selected = document.querySelector(`input[name="question-${index}"]:checked`);
    const labels = document.querySelectorAll(`.option-label[data-q-index="${index}"]`);

    labels.forEach((label) => {
      label.classList.remove("correct", "wrong");
      const optIndex = Number(label.dataset.optIndex);

      if (optIndex === item.answerIndex) {
        label.classList.add("correct");
      } else if (selected && Number(selected.value) === optIndex) {
        label.classList.add("wrong");
      }
    });

    if (selected && Number(selected.value) === item.answerIndex) {
      score++;
    }

    const exp = document.getElementById(`explanation-${index}`);
    if (exp) exp.classList.remove("hidden");
  });

  scoreBadge.textContent = `Skor: ${score} / ${currentQuiz.length}`;
  scoreBadge.classList.remove("hidden");
});

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

function hideError() {
  errorBox.classList.add("hidden");
}
