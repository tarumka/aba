

// ===== ОБЩИЕ ДАННЫЕ =====
let tasks = [];
let categories = ['Работа', 'Личное', 'Учеба'];

// Загрузка при старте
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    
    // Определяем страницу
    const page = window.location.pathname.split('/').pop() || 'index.html';
    
    if (page === 'index.html') initTodoPage();
    if (page === 'settings.html') initSettingsPage();
});

// ===== РАБОТА С ДАННЫМИ =====
function loadData() {
    // Задачи
    const saved = localStorage.getItem('twodays_tasks');
    if (saved) {
        tasks = JSON.parse(saved);
    } else {
        // Пример для первого запуска
        tasks = [
            { id: 1, text: 'Позвонить маме', category: 'Личное', priority: 'высокий', done: false, important: true },
            { id: 2, text: 'Купить продукты', category: 'Личное', priority: 'средний', done: false, important: false },
        ];
        saveTasks();
    }
    
    // Категории
    const savedCats = localStorage.getItem('twodays_categories');
    if (savedCats) categories = JSON.parse(savedCats);
    else localStorage.setItem('twodays_categories', JSON.stringify(categories));
    
    // Тема
    const theme = localStorage.getItem('twodays_theme') || 'light';
    document.body.className = theme;
}

function saveTasks() {
    localStorage.setItem('twodays_tasks', JSON.stringify(tasks));
}

// ===== ГЛАВНАЯ СТРАНИЦА =====
function initTodoPage() {
    renderTasks();
    
    // Кнопка добавления
    document.getElementById('addBtn').onclick = () => {
        const input = document.getElementById('taskInput');
        const text = input.value.trim();
        if (!text) return alert('Введите задачу');
        
        tasks.push({
            id: Date.now(),
            text: text,
            category: document.getElementById('categorySelect').value,
            priority: document.getElementById('prioritySelect').value,
            done: false,
            important: false
        });
        
        input.value = '';
        saveTasks();
        renderTasks();
    };
    
    // Фильтры
    document.querySelectorAll('.filter').forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderTasks();
        };
    });
    
    // Сортировка
    document.getElementById('sortSelect').onchange = () => renderTasks();
}

function renderTasks() {
    const filter = document.querySelector('.filter.active')?.dataset.filter || 'all';
    const sort = document.getElementById('sortSelect')?.value || 'new';
    
    // Фильтрация
    let filtered = [...tasks];
    if (filter === 'active') filtered = filtered.filter(t => !t.done);
    if (filter === 'completed') filtered = filtered.filter(t => t.done);
    
    // Сортировка
    if (sort === 'new') filtered.sort((a, b) => b.id - a.id);
    if (sort === 'old') filtered.sort((a, b) => a.id - b.id);
    if (sort === 'important') filtered.sort((a, b) => (b.important ? 1 : 0) - (a.important ? 1 : 0));
    
    // Отрисовка
    const list = document.getElementById('taskList');
    list.innerHTML = filtered.map(t => `
        <div class="task-item ${t.done ? 'done' : ''}" data-id="${t.id}">
            <input type="checkbox" class="task-check" ${t.done ? 'checked' : ''}>
            <div class="task-content">
                <div class="task-text">${escapeHtml(t.text)}</div>
                <div class="task-meta">
                    <span class="category">${t.category}</span>
                    <span class="priority-${t.priority}">${t.priority}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="star ${t.important ? 'active' : ''}">${t.important ? '⭐' : '☆'}</button>
                <button class="delete">🗑️</button>
            </div>
        </div>
    `).join('');
    
    // Статистика
    document.getElementById('totalCount').textContent = tasks.length;
    document.getElementById('activeCount').textContent = tasks.filter(t => !t.done).length;
    
    // Обработчики
    document.querySelectorAll('.task-item').forEach(item => {
        const id = Number(item.dataset.id);
        
        item.querySelector('.task-check')?.addEventListener('change', (e) => {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.done = e.target.checked;
                saveTasks();
                renderTasks();
            }
        });
        
        item.querySelector('.star')?.addEventListener('click', () => {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.important = !task.important;
                saveTasks();
                renderTasks();
            }
        });
        
        item.querySelector('.delete')?.addEventListener('click', () => {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks();
        });
    });
}

function escapeHtml(text) {
    return text.replace(/[&<>"]/g, function(m) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m];
    });
}

// ===== СТРАНИЦА НАСТРОЕК =====
function initSettingsPage() {
    renderCategories();
    
    // Добавление категории
    document.getElementById('addCategoryBtn').onclick = () => {
        const input = document.getElementById('newCategory');
        const cat = input.value.trim();
        if (!cat) return alert('Введите название');
        if (categories.includes(cat)) return alert('Уже есть');
        
        categories.push(cat);
        localStorage.setItem('twodays_categories', JSON.stringify(categories));
        input.value = '';
        renderCategories();
    };
    
    // Тема
    const themeSelect = document.getElementById('themeSelect');
    themeSelect.value = localStorage.getItem('twodays_theme') || 'light';
    themeSelect.onchange = (e) => {
        document.body.className = e.target.value;
        localStorage.setItem('twodays_theme', e.target.value);
    };
    
    // Очистка задач
    document.getElementById('clearTasksBtn').onclick = () => {
        if (confirm('Удалить все задачи?')) {
            tasks = [];
            saveTasks();
            alert('Задачи удалены');
        }
    };
}

function renderCategories() {
    const list = document.getElementById('categoriesList');
    list.innerHTML = categories.map(cat => `
        <div class="category-item">
            <span>${cat}</span>
            ${!['Работа', 'Личное', 'Учеба'].includes(cat) ? 
                `<button onclick="deleteCategory('${cat}')">✖</button>` : ''}
        </div>
    `).join('');
}

function deleteCategory(cat) {
    categories = categories.filter(c => c !== cat);
    localStorage.setItem('twodays_categories', JSON.stringify(categories));
    renderCategories();
}