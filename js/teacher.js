import { createId, deleteRecord, getData, normalizeText, saveData, updateRecord } from './storage.js';

const COLLECTIONS = {
  concept: { key: 'concepts', title: 'khái niệm' },
  simulation: { key: 'simulations', title: 'mô phỏng' },
  exercise: { key: 'exercises', title: 'bài tập' }
};

function seedTeacherContent() {
  if (!getData('topics', []).length) {
    saveData('topics', [
      { id: 1, title: 'Cung và cầu', category: 'Kinh tế vi mô' },
      { id: 2, title: 'Can thiệp thị trường', category: 'Kinh tế vi mô' },
      { id: 3, title: 'Kinh tế vĩ mô cơ bản', category: 'Kinh tế vĩ mô' }
    ]);
  }
  if (!getData('concepts', []).length) {
    saveData('concepts', [{ id: 1, title: 'Cân bằng thị trường', description: 'Mức giá tại đó lượng cầu bằng lượng cung.', formula: 'Qd = Qs', example: 'Qd = 100 − 2P; Qs = 20 + 2P; P* = 20.', topicId: 1 }]);
  }
  if (!getData('simulations', []).length) {
    saveData('simulations', [{ id: 1, title: 'Tác động của thuế', description: 'Khảo sát phần thuế người mua và người bán gánh chịu.', type: 'tax', demand: 'Qd = 100 − 2P', supply: 'Qs = 20 + 2P', explanation: 'Thuế tạo khoảng chênh giữa giá mua và giá bán.' }]);
  }
  if (!getData('exercises', []).length) {
    saveData('exercises', [{ id: 1, title: 'Tìm giá cân bằng', question: 'Cho Qd = 100 − 2P và Qs = 20 + 2P. Tìm P*.', type: 'calculation', options: ['10', '20', '30', '40'], correctAnswer: '20', explanation: 'Đặt Qd = Qs, suy ra 100 − 2P = 20 + 2P và P* = 20.', difficulty: 'Cơ bản', topicId: 1 }]);
  }
}

function safeText(value) {
  return normalizeText(String(value ?? '')).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function fieldValue(form, name) { return normalizeText(form.elements[name]?.value.trim() ?? ''); }

function showFormError(form, message) {
  const target = form.querySelector('[data-form-message]');
  target.textContent = normalizeText(message);
}

function renderConcepts() {
  const body = document.querySelector('#concept-table-body');
  if (!body) return;
  const topics = getData('topics', []);
  const query = normalizeText(document.querySelector('#concept-search').value.trim()).toLocaleLowerCase('vi');
  const topicFilter = document.querySelector('#concept-topic-filter').value;
  const concepts = getData('concepts', []).filter(item => {
    const matchesQuery = `${item.title} ${item.description} ${item.formula}`.toLocaleLowerCase('vi').includes(query);
    return matchesQuery && (!topicFilter || String(item.topicId) === topicFilter);
  });
  body.innerHTML = concepts.map(item => `<tr><td>${safeText(item.title)}</td><td>${safeText(topics.find(topic => topic.id === Number(item.topicId))?.title || 'Chưa phân loại')}</td><td>${safeText(item.formula)}</td><td><button class="table-action" data-edit="${item.id}">Sửa</button><button class="table-action danger" data-delete="${item.id}">Xóa</button></td></tr>`).join('');
  document.querySelector('#concept-empty').hidden = concepts.length > 0;
}

function populateTopicSelects() {
  const topics = getData('topics', []);
  document.querySelectorAll('[data-topic-select]').forEach(select => {
    select.innerHTML = topics.map(topic => `<option value="${topic.id}">${safeText(topic.title)}</option>`).join('');
  });
  const filter = document.querySelector('#concept-topic-filter');
  if (filter) filter.innerHTML = '<option value="">Tất cả chủ đề</option>' + topics.map(topic => `<option value="${topic.id}">${safeText(topic.title)}</option>`).join('');
}

function setupConceptManagement() {
  const form = document.querySelector('#concept-form');
  if (!form) return;
  let editingId = null;
  populateTopicSelects();
  const resetForm = () => { form.reset(); editingId = null; form.elements.id.value = ''; document.querySelector('#concept-form-title').textContent = 'Tạo khái niệm'; document.querySelector('#concept-cancel-edit').hidden = true; };
  form.addEventListener('submit', event => {
    event.preventDefault();
    const title = fieldValue(form, 'title');
    const description = fieldValue(form, 'description');
    const formula = fieldValue(form, 'formula');
    if (!title || !description || !formula) return showFormError(form, 'Vui lòng nhập tiêu đề, mô tả và công thức.');
    const concepts = getData('concepts', []);
    const record = { id: editingId ?? createId(concepts), title, description, formula, example: fieldValue(form, 'example'), topicId: Number(fieldValue(form, 'topicId')) };
    updateRecord('concepts', record);
    resetForm(); renderConcepts();
  });
  document.querySelector('#concept-table-body').addEventListener('click', event => {
    const id = Number(event.target.dataset.edit || event.target.dataset.delete);
    if (!id) return;
    if (event.target.dataset.delete) {
      const record = getData('concepts', []).find(item => item.id === id);
      if (window.confirm(`Xóa khái niệm “${record?.title}”?`)) { deleteRecord('concepts', id); renderConcepts(); }
      return;
    }
    const record = getData('concepts', []).find(item => item.id === id);
    if (!record) return;
    editingId = id;
    for (const key of ['title', 'description', 'formula', 'example', 'topicId']) form.elements[key].value = record[key] ?? '';
    document.querySelector('#concept-form-title').textContent = 'Chỉnh sửa khái niệm';
    document.querySelector('#concept-cancel-edit').hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.querySelector('#concept-search').addEventListener('input', renderConcepts);
  document.querySelector('#concept-topic-filter').addEventListener('change', renderConcepts);
  document.querySelector('#concept-cancel-edit').addEventListener('click', resetForm);
  renderConcepts();
}

function renderBuilderList(type) {
  const config = COLLECTIONS[type];
  const target = document.querySelector(`#${type}-list`);
  if (!target) return;
  target.innerHTML = getData(config.key, []).map(item => `<article class="builder-item"><div><h3>${safeText(item.title)}</h3><p>${safeText(item.description || item.question || item.explanation)}</p><small>${safeText(item.type || item.difficulty || '')}</small></div><div><button class="table-action" data-edit="${item.id}">Sửa</button><button class="table-action danger" data-delete="${item.id}">Xóa</button></div></article>`).join('');
  document.querySelector(`#${type}-empty`).hidden = getData(config.key, []).length > 0;
}

function setupBuilder(type) {
  const config = COLLECTIONS[type];
  const form = document.querySelector(`#${type}-form`);
  const list = document.querySelector(`#${type}-list`);
  if (!form || !list) return;
  let editingId = null;
  populateTopicSelects();
  const resetForm = () => { form.reset(); editingId = null; form.elements.id.value = ''; document.querySelector(`#${type}-cancel-edit`).hidden = true; document.querySelector(`#${type}-submit`).textContent = `Lưu ${config.title}`; };
  form.addEventListener('submit', event => {
    event.preventDefault();
    const record = { id: editingId ?? createId(getData(config.key, [])) };
    Array.from(form.elements).filter(element => element.name && element.name !== 'id').forEach(element => {
      record[element.name] = element.type === 'number' || element.dataset.numeric ? Number(element.value) : normalizeText(element.value.trim());
    });
    const required = type === 'exercise' ? ['question', 'correctAnswer', 'explanation'] : ['title', 'description', 'explanation'];
    if (required.some(key => !record[key])) return showFormError(form, 'Vui lòng hoàn thành các trường bắt buộc.');
    if (type === 'exercise') record.options = (record.optionsText || '').split('\n').map(normalizeText).map(option => option.trim()).filter(Boolean);
    delete record.optionsText;
    updateRecord(config.key, record);
    resetForm(); renderBuilderList(type);
  });
  list.addEventListener('click', event => {
    const id = Number(event.target.dataset.edit || event.target.dataset.delete);
    if (!id) return;
    const items = getData(config.key, []);
    const record = items.find(item => item.id === id);
    if (event.target.dataset.delete) {
      if (window.confirm(`Xóa ${config.title} “${record?.title || record?.question}”?`)) { deleteRecord(config.key, id); renderBuilderList(type); }
      return;
    }
    if (!record) return;
    editingId = id;
    Object.entries(record).forEach(([key, value]) => {
      const element = form.elements[key === 'options' ? 'optionsText' : key];
      if (element) element.value = key === 'options' ? value.join('\n') : value;
    });
    document.querySelector(`#${type}-cancel-edit`).hidden = false;
    document.querySelector(`#${type}-submit`).textContent = `Cập nhật ${config.title}`;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.querySelector(`#${type}-cancel-edit`).addEventListener('click', resetForm);
  renderBuilderList(type);
}

function renderGrading() {
  const tbody = document.querySelector('#grading-table-body');
  if (!tbody) return;
  const users = getData('users', []);
  const exercises = getData('exercises', []);
  const submissions = getData('submissions', []).sort((a, b) => b.id - a.id);
  tbody.innerHTML = submissions.map(record => `<tr><td>${safeText(users.find(user => user.id === record.userId)?.name || 'Khách học')}</td><td>${safeText(record.title)}</td><td>${record.score}/${record.total}</td><td><input class="grade-input" type="number" min="0" max="100" value="${record.grade ?? record.accuracy}" aria-label="Điểm số"></td><td><input class="grade-comment" type="text" value="${safeText(record.comment || '')}" placeholder="Nhận xét" aria-label="Nhận xét"></td><td><button class="table-action" data-save-grade="${record.id}">Lưu</button></td></tr>`).join('');
  document.querySelector('#grading-empty').hidden = submissions.length > 0;
  document.querySelector('#grading-table-body').onclick = event => {
    const id = Number(event.target.dataset.saveGrade);
    if (!id) return;
    const row = event.target.closest('tr');
    const grade = Math.max(0, Math.min(100, Number(row.querySelector('.grade-input').value) || 0));
    const comment = normalizeText(row.querySelector('.grade-comment').value.trim());
    const record = getData('submissions', []).find(item => item.id === id);
    updateRecord('submissions', { ...record, grade, comment, status: 'graded' });
    event.target.textContent = 'Đã lưu';
  };
}

function setupTeacherDashboard() {
  if (document.body.dataset.page !== 'teacher-dashboard') return;
  seedTeacherContent();
  const students = getData('users', []).filter(user => user.role === 'student' && user.status !== 'inactive').length;
  const concepts = getData('concepts', []).length;
  const exercises = getData('exercises', []).length;
  const submissions = getData('submissions', []);
  const average = submissions.length ? Math.round(submissions.reduce((sum, item) => sum + (item.grade ?? item.accuracy ?? 0), 0) / submissions.length) : 0;
  document.querySelector('#teacher-stats').innerHTML = `<article><span>Sinh viên</span><strong>${students}</strong></article><article><span>Khái niệm</span><strong>${concepts}</strong></article><article><span>Bài tập</span><strong>${exercises}</strong></article><article><span>Điểm trung bình</span><strong>${average}%</strong></article>`;
  document.querySelector('#teacher-activity').textContent = submissions.length ? `${submissions.length} lượt làm bài đã được ghi nhận.` : 'Chưa có lượt làm bài nào. Hãy chia sẻ bộ bài tập với sinh viên.';
}

export function setupTeacher() {
  seedTeacherContent();
  setupConceptManagement();
  setupBuilder('simulation');
  setupBuilder('exercise');
  renderGrading();
  setupTeacherDashboard();
  const previewButton = document.querySelector('#simulation-preview');
  previewButton?.addEventListener('click', () => {
    const form = document.querySelector('#simulation-form');
    const title = fieldValue(form, 'title') || 'Bản xem trước mô phỏng';
    const description = fieldValue(form, 'description') || 'Nhập mô tả để hoàn thiện kịch bản.';
    const demand = fieldValue(form, 'demand');
    const supply = fieldValue(form, 'supply');
    window.alert(normalizeText(`${title}\n\n${description}\n\nHàm cầu: ${demand}\nHàm cung: ${supply}`));
  });
}
