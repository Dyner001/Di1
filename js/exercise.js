import { getData, saveData } from './storage.js';

const QUESTIONS = [
  { topic: 'Cung cầu cơ bản', difficulty: 'Cơ bản', question: 'Cho Qd = 100 − 2P và Qs = 20 + 2P. Giá cân bằng P* bằng bao nhiêu?', options: ['10', '20', '30', '40'], answer: 1, steps: ['Tại cân bằng: Qd = Qs.', '100 − 2P = 20 + 2P.', '80 = 4P, do đó P* = 20.'] },
  { topic: 'Cung cầu cơ bản', difficulty: 'Cơ bản', question: 'Với mức giá P = 15 trong hai hàm trên, thị trường sẽ có trạng thái nào?', options: ['Thiếu hụt 20 đơn vị', 'Dư thừa 20 đơn vị', 'Cân bằng', 'Thiếu hụt 40 đơn vị'], answer: 0, steps: ['Qd = 100 − 2 × 15 = 70.', 'Qs = 20 + 2 × 15 = 50.', 'Qd − Qs = 20, nên thị trường thiếu hụt 20 đơn vị.'] },
  { topic: 'Cung cầu cơ bản', difficulty: 'Trung bình', question: 'Nếu cầu tăng trong khi cung không đổi, điểm cân bằng mới thường có đặc điểm nào?', options: ['Giá giảm, lượng giảm', 'Giá tăng, lượng tăng', 'Giá giảm, lượng tăng', 'Giá không đổi, lượng giảm'], answer: 1, steps: ['Cầu tăng làm đường cầu dịch sang phải.', 'Tại mỗi mức giá, người mua muốn mua nhiều hơn.', 'Giao điểm mới với đường cung có giá và lượng cân bằng cao hơn.'] }
];

let currentIndex = 0;
let score = 0;
let answered = false;
let startedAt = Date.now();

function renderQuestion() {
  const question = QUESTIONS[currentIndex];
  document.querySelector('#exercise-progress').textContent = `Câu ${currentIndex + 1} / ${QUESTIONS.length}`;
  document.querySelector('#exercise-question').textContent = question.question;
  document.querySelector('#exercise-difficulty').textContent = question.difficulty;
  document.querySelector('#exercise-options').innerHTML = question.options.map((option, index) => `
    <label class="answer-option" for="answer-${index}">
      <input id="answer-${index}" type="radio" name="answer" value="${index}">
      <span class="option-letter">${String.fromCharCode(65 + index)}</span>
      <span>${option}</span>
    </label>`).join('');
  document.querySelector('#exercise-feedback').innerHTML = '';
  document.querySelector('#submit-answer').hidden = false;
  document.querySelector('#next-question').hidden = true;
  answered = false;
}

function checkAnswer(event) {
  event.preventDefault();
  if (answered) return;
  const selected = document.querySelector('input[name="answer"]:checked');
  const feedback = document.querySelector('#exercise-feedback');
  if (!selected) {
    feedback.innerHTML = '<p class="feedback-error">Hãy chọn một đáp án trước khi kiểm tra.</p>';
    return;
  }
  answered = true;
  const question = QUESTIONS[currentIndex];
  const correct = Number(selected.value) === question.answer;
  if (correct) score += 1;
  document.querySelectorAll('.answer-option').forEach((option, index) => {
    if (index === question.answer) option.classList.add('answer-correct');
    else if (index === Number(selected.value)) option.classList.add('answer-incorrect');
  });
  feedback.innerHTML = `<p class="${correct ? 'feedback-correct' : 'feedback-error'}">${correct ? 'Chính xác!' : 'Chưa chính xác.'}</p><ol>${question.steps.map(step => `<li>${step}</li>`).join('')}</ol>`;
  document.querySelector('#submit-answer').hidden = true;
  document.querySelector('#next-question').hidden = false;
  document.querySelector('#next-question').textContent = currentIndex === QUESTIONS.length - 1 ? 'Xem kết quả →' : 'Câu tiếp theo →';
}

function finishExercise() {
  const user = JSON.parse(localStorage.getItem('econplay_currentUser') || 'null');
  const record = { id: Date.now(), userId: user?.id ?? null, title: 'Luyện tập cung cầu', score, total: QUESTIONS.length, accuracy: Math.round(score / QUESTIONS.length * 100), durationSeconds: Math.round((Date.now() - startedAt) / 1000), submittedAt: new Date().toISOString() };
  saveData('submissions', [...getData('submissions', []), record]);
  document.querySelector('#exercise-form').hidden = true;
  document.querySelector('#exercise-summary').hidden = false;
  document.querySelector('#final-score').textContent = `${score}/${QUESTIONS.length}`;
  document.querySelector('#score-message').textContent = `Độ chính xác ${record.accuracy}%. Kết quả đã được lưu trên thiết bị này.`;
}

export function setupExercise() {
  const form = document.querySelector('#exercise-form');
  const nextButton = document.querySelector('#next-question');
  if (!form || !nextButton) return;
  form.addEventListener('submit', checkAnswer);
  nextButton.addEventListener('click', () => {
    if (currentIndex < QUESTIONS.length - 1) { currentIndex += 1; renderQuestion(); }
    else finishExercise();
  });
  renderQuestion();
}

export function renderResults() {
  const target = document.querySelector('#result-history-body');
  if (!target) return;
  const user = JSON.parse(localStorage.getItem('econplay_currentUser') || 'null');
  const records = getData('submissions', []).filter(record => !user || record.userId === user.id).sort((first, second) => second.id - first.id);
  document.querySelector('#result-empty').hidden = records.length > 0;
  target.innerHTML = records.map(record => `<tr><td>${record.title}</td><td>${new Date(record.submittedAt).toLocaleDateString('vi-VN')}</td><td>${record.score}/${record.total}</td><td>${Math.round(record.score / record.total * 100)}%</td><td>${record.accuracy}%</td></tr>`).join('');
  const average = records.length ? Math.round(records.reduce((sum, record) => sum + record.accuracy, 0) / records.length) : 0;
  document.querySelector('#result-overview').innerHTML = `<article><span>Số lần luyện tập</span><strong>${records.length}</strong></article><article><span>Điểm trung bình</span><strong>${average}%</strong></article><article><span>Câu đúng gần nhất</span><strong>${records[0] ? `${records[0].score}/${records[0].total}` : '—'}</strong></article>`;
}
