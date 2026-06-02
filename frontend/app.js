const API = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');
let allTasks = [];
let currentStatusFilter = 'all';
let currentPriorityFilter = 'all';
let editingTaskId = null;
let selectedDate = null;
let viewMode = 'by-day';

window.onload = () => {
  if (token && currentUser) showApp();
};

// ========================
// AUTH
// ========================
function switchTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
  document.querySelector(`#${tab}-form`).classList.add('active');
  event.target.classList.add('active');
}

async function register() {
  const username = document.getElementById('reg-username').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const errorEl = document.getElementById('register-error');
  errorEl.textContent = '';
  if (!username || !email || !password) { errorEl.textContent = 'All fields are required.'; return; }
  if (password.length < 6) { errorEl.textContent = 'Password must be at least 6 characters.'; return; }
  try {
    const res = await fetch(`${API}/auth/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    const data = await res.json();
    if (!res.ok) { errorEl.textContent = data.error; return; }
    saveSession(data.token, data.user); showApp();
  } catch { errorEl.textContent = 'Connection error.'; }
}

async function login() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorEl = document.getElementById('login-error');
  errorEl.textContent = '';
  if (!email || !password) { errorEl.textContent = 'Email and password are required.'; return; }
  try {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) { errorEl.textContent = data.error; return; }
    saveSession(data.token, data.user); showApp();
  } catch { errorEl.textContent = 'Connection error.'; }
}

function saveSession(t, user) {
  token = t; currentUser = user;
  localStorage.setItem('token', t);
  localStorage.setItem('user', JSON.stringify(user));
}

function logout() {
  token = null; currentUser = null;
  localStorage.removeItem('token'); localStorage.removeItem('user');
  document.getElementById('app-page').classList.remove('active');
  document.getElementById('auth-page').classList.add('active');
}

// ========================
// SHOW APP
// ========================
function showApp() {
  document.getElementById('auth-page').classList.remove('active');
  document.getElementById('app-page').classList.add('active');
  document.getElementById('username-display').textContent = currentUser.username;
  loadTasks();
}

// ========================
// TASKS
// ========================
async function loadTasks() {
  try {
    const res = await fetch(`${API}/tasks`, { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json();
    allTasks = data.tasks || [];
    renderTasks(); updateStats();
  } catch { console.error('Failed to load tasks'); }
}

const PRIORITY_ORDER = { high: 1, medium: 2, low: 3 };

function getFilteredTasks() {
  let tasks = allTasks;
  // Status filter
  if (currentStatusFilter === 'completed') tasks = tasks.filter(t => t.status === 'completed');
  else if (currentStatusFilter === 'not-completed') tasks = tasks.filter(t => t.status !== 'completed');
  // Priority filter
  if (currentPriorityFilter === 'high') tasks = tasks.filter(t => t.priority === 'high');
  else if (currentPriorityFilter === 'low') tasks = tasks.filter(t => t.priority === 'low');
  return tasks;
}

function getPageTitle() {
  const statusLabels = { all: '', completed: 'Completed', 'not-completed': 'Not Completed' };
  const priorityLabels = { all: '', high: 'High Priority', low: 'Low Priority' };
  const parts = [];
  if (currentStatusFilter !== 'all') parts.push(statusLabels[currentStatusFilter]);
  if (currentPriorityFilter !== 'all') parts.push(priorityLabels[currentPriorityFilter]);
  return parts.length > 0 ? parts.join(' + ') : 'All Tasks';
}

function groupTasksByDate(tasks) {
  const groups = {};
  tasks.forEach(task => {
    const key = task.due_date || 'no-date';
    if (!groups[key]) groups[key] = [];
    groups[key].push(task);
  });
  Object.keys(groups).forEach(key => {
    groups[key].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
  });
  const sorted = Object.keys(groups).sort((a, b) => {
    if (a === 'no-date') return 1;
    if (b === 'no-date') return -1;
    return new Date(a) - new Date(b);
  });
  return { groups, sorted };
}

function formatDayCardDate(dateStr) {
  if (dateStr === 'no-date') return { weekday: '📋', date: 'No Due Date', month: '' };
  const date = new Date(dateStr + 'T00:00:00');
  return {
    weekday: date.toLocaleDateString('en-US', { weekday: 'long' }),
    date: date.toLocaleDateString('en-US', { day: 'numeric' }),
    month: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  };
}

function formatDateHeader(dateStr) {
  if (dateStr === 'no-date') return '📋 No Due Date';
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date(); today.setHours(0,0,0,0);
  const diff = Math.ceil((date - today) / (1000*60*60*24));
  const formatted = date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  if (diff < 0) return `📅 ${formatted} — ⚠️ Overdue`;
  if (diff === 0) return `📅 ${formatted} — 🔴 Today`;
  if (diff === 1) return `📅 ${formatted} — 🟡 Tomorrow`;
  return `📅 ${formatted}`;
}

function getDateClass(dateStr) {
  if (dateStr === 'no-date') return '';
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date(); today.setHours(0,0,0,0);
  const diff = Math.ceil((date - today) / (1000*60*60*24));
  if (diff < 0) return 'date-overdue';
  if (diff === 0) return 'date-today';
  if (diff === 1) return 'date-tomorrow';
  return '';
}

function getDayBadge(dateStr) {
  if (dateStr === 'no-date') return '';
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date(); today.setHours(0,0,0,0);
  const diff = Math.ceil((date - today) / (1000*60*60*24));
  if (diff < 0) return '<span class="day-status overdue">Overdue</span>';
  if (diff === 0) return '<span class="day-status today">Today</span>';
  if (diff === 1) return '<span class="day-status tomorrow">Tomorrow</span>';
  return `<span class="day-status future">in ${diff} days</span>`;
}

// ========================
// FILTERS
// ========================
function setStatusFilter(filter, e) {
  currentStatusFilter = filter;
  selectedDate = null;
  document.querySelectorAll('[data-status]').forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-status="${filter}"]`)?.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  e?.target?.closest('.nav-item')?.classList.add('active');
  document.getElementById('page-title').textContent = getPageTitle();
  renderTasks();
}

function setPriorityFilter(filter, e) {
  currentPriorityFilter = filter;
  selectedDate = null;
  document.querySelectorAll('[data-priority]').forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-priority="${filter}"]`)?.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  e?.target?.closest('.nav-item')?.classList.add('active');
  document.getElementById('page-title').textContent = getPageTitle();
  renderTasks();
}

function resetAllFilters(e) {
  currentStatusFilter = 'all';
  currentPriorityFilter = 'all';
  selectedDate = null;
  document.querySelectorAll('[data-status]').forEach(b => b.classList.remove('active'));
  document.querySelector('[data-status="all"]')?.classList.add('active');
  document.querySelectorAll('[data-priority]').forEach(b => b.classList.remove('active'));
  document.querySelector('[data-priority="all"]')?.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  e?.target?.closest('.nav-item')?.classList.add('active');
  document.getElementById('page-title').textContent = 'All Tasks';
  renderTasks();
}

// ========================
// VIEW MODE
// ========================
function setViewMode(mode) {
  viewMode = mode;
  selectedDate = null;
  document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-view="${mode}"]`).classList.add('active');
  renderTasks();
}

// ========================
// RENDER
// ========================
function renderTasks() {
  if (viewMode === 'all') {
    renderAllTasks();
  } else if (selectedDate !== null) {
    renderDayDetail(selectedDate);
  } else {
    renderDayGrid();
  }
}

function renderDayGrid() {
  const container = document.getElementById('tasks-container');
  const tasks = getFilteredTasks();

  if (tasks.length === 0) {
    container.innerHTML = `<div class="empty-state"><i class="fas fa-inbox"></i><p>No tasks found</p></div>`;
    return;
  }

  const { groups, sorted } = groupTasksByDate(tasks);

  container.innerHTML = `<div class="day-grid">
    ${sorted.map(dateKey => {
      const dayTasks = groups[dateKey];
      const completed = dayTasks.filter(t => t.status === 'completed').length;
      const total = dayTasks.length;
      const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
      const { weekday, date, month } = formatDayCardDate(dateKey);
      return `
        <div class="day-card ${getDateClass(dateKey)}" onclick="selectDay('${dateKey}')">
          <div class="day-card-top">
            <div class="day-card-date">
              <span class="day-weekday">${weekday}</span>
              <span class="day-number">${date}</span>
              <span class="day-month">${month}</span>
            </div>
            ${getDayBadge(dateKey)}
          </div>
          <div class="day-card-progress">
            <div class="progress-track">
              <div class="progress-fill" style="width:${progress}%"></div>
            </div>
            <span class="progress-text">${completed}/${total} done</span>
          </div>
          <div class="day-card-footer">
            <span class="task-count"><i class="fas fa-tasks"></i> ${total} task${total > 1 ? 's' : ''}</span>
            <div class="priority-dots">
              ${dayTasks.slice(0, 5).map(t => `<span class="pdot pdot-${t.priority}"></span>`).join('')}
              ${total > 5 ? `<span class="pdot-more">+${total - 5}</span>` : ''}
            </div>
          </div>
        </div>`;
    }).join('')}
  </div>`;
}

function renderAllTasks() {
  const container = document.getElementById('tasks-container');
  const tasks = getFilteredTasks();

  if (tasks.length === 0) {
    container.innerHTML = `<div class="empty-state"><i class="fas fa-inbox"></i><p>No tasks found</p></div>`;
    return;
  }

  const { groups, sorted } = groupTasksByDate(tasks);

  container.innerHTML = sorted.map(dateKey => `
    <div class="date-group">
      <div class="date-header ${getDateClass(dateKey)}">
        <span>${formatDateHeader(dateKey)}</span>
        <span class="date-count">${groups[dateKey].length} task${groups[dateKey].length > 1 ? 's' : ''}</span>
      </div>
      <div class="date-tasks">
        ${groups[dateKey].map(task => buildTaskRow(task)).join('')}
      </div>
    </div>
  `).join('');
}

function selectDay(dateKey) {
  selectedDate = dateKey;
  renderDayDetail(dateKey);
}

function goBack() {
  selectedDate = null;
  renderDayGrid();
}

function buildTaskRow(task) {
  return `
    <div class="task-row priority-${task.priority} ${task.status === 'completed' ? 'task-completed' : ''}">
      <div class="task-row-left">
        <button class="btn-toggle ${task.status === 'completed' ? 'completed' : ''}" onclick="toggleComplete(${task.id}, '${task.status}')">
          <i class="fas ${task.status === 'completed' ? 'fa-check-circle' : 'fa-circle'}"></i>
        </button>
        <div class="task-row-info">
          <span class="task-title ${task.status === 'completed' ? 'strikethrough' : ''}">${task.title}</span>
          ${task.description ? `<span class="task-description">${task.description}</span>` : ''}
          <div class="task-badges">
            <span class="badge badge-${task.priority}">${task.priority}</span>
            <span class="badge badge-${task.status}">${task.status}</span>
          </div>
        </div>
      </div>
      <div class="task-row-right">
        <button class="btn-edit" onclick="openEditModal(${task.id})"><i class="fas fa-pen"></i></button>
        <button class="btn-delete" onclick="deleteTask(${task.id})"><i class="fas fa-trash"></i></button>
      </div>
    </div>`;
}

function renderDayDetail(dateKey) {
  const container = document.getElementById('tasks-container');
  const tasks = allTasks.filter(t => (t.due_date || 'no-date') === dateKey);
  tasks.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
  const completed = tasks.filter(t => t.status === 'completed').length;

  container.innerHTML = `
    <div class="day-detail">
      <div class="day-detail-header">
        <button class="btn-back" onclick="goBack()">
          <i class="fas fa-arrow-left"></i> Back
        </button>
        <div class="detail-title">
          <h3>${formatDateHeader(dateKey)}</h3>
          <span class="detail-count">${completed}/${tasks.length} completed</span>
        </div>
        <button class="btn-add-day" onclick="openModalForDate('${dateKey === 'no-date' ? '' : dateKey}')">
          <i class="fas fa-plus"></i> Add Task
        </button>
      </div>
      <div class="day-detail-tasks">
        ${tasks.length === 0 ?
          `<div class="empty-state"><i class="fas fa-inbox"></i><p>No tasks for this day</p></div>` :
          tasks.map(task => buildTaskRow(task)).join('')
        }
      </div>
    </div>`;
}

function openModalForDate(date) {
  openModal();
  if (date) document.getElementById('task-due-date').value = date;
}

async function toggleComplete(id, currentStatus) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;
  const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
  try {
    await fetch(`${API}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ title: task.title, description: task.description, priority: task.priority, due_date: task.due_date, status: newStatus })
    });
    loadTasks();
  } catch { console.error('Toggle failed'); }
}

function updateStats() {
  document.getElementById('stat-all').textContent = allTasks.length;
  document.getElementById('stat-done').textContent = allTasks.filter(t => t.status === 'completed').length;
  document.getElementById('stat-notdone').textContent = allTasks.filter(t => t.status !== 'completed').length;
}

async function searchTasks() {
  const keyword = document.getElementById('search-input').value.trim();
  if (!keyword) { loadTasks(); return; }
  try {
    const res = await fetch(`${API}/tasks/search?keyword=${keyword}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json();
    allTasks = data.tasks || [];
    selectedDate = null;
    renderTasks();
  } catch { console.error('Search failed'); }
}

// ========================
// MODAL
// ========================
function openModal() {
  editingTaskId = null;
  document.getElementById('modal-title').textContent = 'New Task';
  document.getElementById('task-title').value = '';
  document.getElementById('task-description').value = '';
  document.getElementById('task-priority').value = 'medium';
  document.getElementById('task-status').value = 'pending';
  document.getElementById('task-due-date').value = '';
  document.getElementById('modal-error').textContent = '';
  document.getElementById('task-modal').classList.add('active');
}

function openEditModal(id) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;
  editingTaskId = id;
  document.getElementById('modal-title').textContent = 'Edit Task';
  document.getElementById('task-title').value = task.title;
  document.getElementById('task-description').value = task.description || '';
  document.getElementById('task-priority').value = task.priority;
  document.getElementById('task-status').value = task.status === 'in-progress' ? 'pending' : task.status;
  document.getElementById('task-due-date').value = task.due_date || '';
  document.getElementById('modal-error').textContent = '';
  document.getElementById('task-modal').classList.add('active');
}

function closeModal() {
  document.getElementById('task-modal').classList.remove('active');
}

async function saveTask() {
  const title = document.getElementById('task-title').value.trim();
  const description = document.getElementById('task-description').value.trim();
  const priority = document.getElementById('task-priority').value;
  const status = document.getElementById('task-status').value;
  const due_date = document.getElementById('task-due-date').value;
  const errorEl = document.getElementById('modal-error');
  errorEl.textContent = '';
  if (!title) { errorEl.textContent = 'Title is required.'; return; }
  const url = editingTaskId ? `${API}/tasks/${editingTaskId}` : `${API}/tasks`;
  const method = editingTaskId ? 'PUT' : 'POST';
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ title, description, priority, status, due_date })
    });
    const data = await res.json();
    if (!res.ok) { errorEl.textContent = data.error; return; }
    closeModal(); loadTasks();
  } catch { errorEl.textContent = 'Failed to save task.'; }
}

async function deleteTask(id) {
  if (!confirm('Are you sure you want to delete this task?')) return;
  try {
    await fetch(`${API}/tasks/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
    loadTasks();
  } catch { console.error('Delete failed'); }
}