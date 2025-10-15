// Global dəyişənlər
let tasks = [];
let currentDate = new Date();
let currentView = 'inbox';
let currentTheme = 'light';

// DOM elementləri
const inboxBtn = document.getElementById('inboxBtn');
const addTaskBtn = document.getElementById('addTaskBtn');
const calendarBtn = document.getElementById('calendarBtn');
const completedBtn = document.getElementById('completedBtn');

// View elementləri
const addTaskView = document.getElementById('addTaskView');
const inboxView = document.getElementById('inboxView');
const calendarView = document.getElementById('calendarView');
const completedView = document.getElementById('completedView');

// Form elementləri
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskDate = document.getElementById('taskDate');
const taskDescription = document.getElementById('taskDescription');

// List elementləri
const tasksList = document.getElementById('tasksList');
const completedTasksList = document.getElementById('completedTasksList');

// Filter elementləri
const dateFilter = document.getElementById('dateFilter');
const completedDateFilter = document.getElementById('completedDateFilter');

// Calendar elementləri
const currentMonth = document.getElementById('currentMonth');
const prevMonth = document.getElementById('prevMonth');
const nextMonth = document.getElementById('nextMonth');
const calendarGrid = document.getElementById('calendarGrid');

// Modal elementləri
const editModal = document.getElementById('editModal');
const editTaskForm = document.getElementById('editTaskForm');
const editTaskId = document.getElementById('editTaskId');
const editTaskInput = document.getElementById('editTaskInput');
const editTaskDate = document.getElementById('editTaskDate');
const editTaskDescription = document.getElementById('editTaskDescription');
const cancelEdit = document.getElementById('cancelEdit');
const closeModal = document.querySelector('.close');

// Notification elementləri
const notificationContainer = document.getElementById('notificationContainer');

// Stats elementləri
const totalTasksElement = document.getElementById('totalTasks');
const completedTasksElement = document.getElementById('completedTasks');

// Theme elementləri
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.querySelector('.theme-icon');

// Təqvim ay adları
const monthNames = [
    'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun',
    'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'
];

// Həftənin günləri
const dayNames = ['B.E', 'Ç.A', 'Ç', 'C.A', 'C', 'Ş', 'B'];

// Səhifə yüklənəndə
document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    loadTheme();
    setupEventListeners();
    setDefaultDate();
    checkDailyReminders();
    updateStats();
    
    // İlk view-ı təyin et
    switchView('inbox');
    
    // Hər 5 dəqiqədə bir günlük bildirişləri yoxla
    setInterval(checkDailyReminders, 5 * 60 * 1000);
});

// Event listener-ləri quraşdır
function setupEventListeners() {
    // View dəyişdirici düymələr
    inboxBtn.addEventListener('click', () => switchView('inbox'));
    addTaskBtn.addEventListener('click', () => switchView('addTask'));
    calendarBtn.addEventListener('click', () => switchView('calendar'));
    completedBtn.addEventListener('click', () => switchView('completed'));
    
    // Tapşırıq əlavə etmə formu
    taskForm.addEventListener('submit', addTask);
    
    // Tarix filterləri
    dateFilter.addEventListener('change', updateInboxView);
    completedDateFilter.addEventListener('change', updateCompletedTasksView);
    
    // Təqvim naviqasiyası
    prevMonth.addEventListener('click', () => changeMonth(-1));
    nextMonth.addEventListener('click', () => changeMonth(1));
    
    // Edit modal event-ləri
    editTaskForm.addEventListener('submit', saveEditedTask);
    cancelEdit.addEventListener('click', closeEditModal);
    closeModal.addEventListener('click', closeEditModal);
    
    // Modal xaricində klikləndikdə bağla
    window.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
    
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
}

// View dəyişdir
function switchView(view) {
    currentView = view;
    
    // Bütün düymələri deaktiv et
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    // Bütün view-ları gizlət
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    
    // Aktiv düyməni və view-ı seç
    switch (view) {
        case 'inbox':
            inboxBtn.classList.add('active');
            inboxView.classList.add('active');
            updateInboxView();
            break;
        case 'addTask':
            addTaskBtn.classList.add('active');
            addTaskView.classList.add('active');
            setDefaultDate();
            break;
        case 'calendar':
            calendarBtn.classList.add('active');
            calendarView.classList.add('active');
            updateCalendarView();
            break;
        case 'completed':
            completedBtn.classList.add('active');
            completedView.classList.add('active');
            updateCompletedTasksView();
            break;
    }
    
    // Stats-ı yenilə
    updateStats();
}

// Tapşırıq əlavə et
function addTask(e) {
    e.preventDefault();
    
    const title = taskInput.value.trim();
    const date = taskDate.value;
    const description = taskDescription.value.trim();
    
    if (!title || !date) {
        alert('Zəhmət olmasa tapşırığın adını və tarixini daxil edin!');
        return;
    }
    
    // Tarix formatını və keçmiş tarixləri yoxla (timezone-dan asılı olmayan)
    const selectedDate = parseInputDate(date);
    if (!selectedDate) {
        showNotification('Tarix formatı yanlışdır. YYYY-MM-DD istifadə edin.', 'error');
        return;
    }
    const today = getTodayLocalMidnight();
    if (selectedDate.getTime() <= today.getTime()) {
        showNotification('Bugünkü və keçmiş tarix üçün tapşırıq əlavə edilə bilməz!', 'error');
        return;
    }
    
    const task = {
        id: Date.now(),
        title: title,
        date: date,
        description: description,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(task);
    saveTasks();
    
    // Formu təmizlə
    taskForm.reset();
    setDefaultDate();
    
    // View-ları yenilə
    updateInboxView();
    updateCalendarView();
    updateStats();
    
    // Uğur mesajı
    showNotification('Tapşırıq uğurla əlavə edildi!', 'success');
}

// Tapşırığı tamamla/geri qaytar
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        if (task.completed) {
            task.completedAt = new Date().toISOString();
        } else {
            delete task.completedAt;
        }
        saveTasks();
        updateInboxView();
        updateCompletedTasksView();
        updateCalendarView();
        updateStats();
        
        const message = task.completed ? 'Tapşırıq tamamlandı!' : 'Tapşırıq geri qaytarıldı!';
        showNotification(message, 'success');
    }
}

// Tapşırığı sil
function deleteTask(id) {
    if (confirm('Bu tapşırığı silmək istədiyinizə əminsiniz?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        updateInboxView();
        updateCompletedTasksView();
        updateCalendarView();
        updateStats();
        showNotification('Tapşırıq silindi!', 'info');
    }
}

// Tapşırığı edit et
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        editTaskId.value = task.id;
        editTaskInput.value = task.title;
        editTaskDate.value = task.date;
        // Edit tarix inputu üçün min dəyərini bu günə qoy
        const t = new Date();
        const minYear = t.getFullYear();
        const minMonth = String(t.getMonth() + 1).padStart(2, '0');
        const minDay = String(t.getDate()).padStart(2, '0');
        editTaskDate.min = `${minYear}-${minMonth}-${minDay}`;
        editTaskDescription.value = task.description || '';
        editModal.style.display = 'block';
    }
}

// Edit edilmiş tapşırığı saxla
function saveEditedTask(e) {
    e.preventDefault();
    
    const id = parseInt(editTaskId.value);
    const title = editTaskInput.value.trim();
    const date = editTaskDate.value;
    const description = editTaskDescription.value.trim();
    
    if (!title || !date) {
        showNotification('Zəhmət olmasa tapşırığın adını və tarixini daxil edin!', 'error');
        return;
    }
    
    // Keçmiş tarixə düzəlişə icazə vermə və formatı yoxla
    const editedSelectedDate = parseInputDate(date);
    if (!editedSelectedDate) {
        showNotification('Tarix formatı yanlışdır. YYYY-MM-DD istifadə edin.', 'error');
        return;
    }
    const todayForEdit = getTodayLocalMidnight();
    if (editedSelectedDate.getTime() <= todayForEdit.getTime()) {
        showNotification('Bugünkü və keçmiş tarix üçün tapşırıq saxlana bilməz!', 'error');
        return;
    }
    
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.title = title;
        task.date = date;
        task.description = description;
        task.updatedAt = new Date().toISOString();
        
        saveTasks();
        updateInboxView();
        updateCompletedTasksView();
        updateCalendarView();
        updateStats();
        closeEditModal();
        showNotification('Tapşırıq uğurla yeniləndi!', 'success');
    }
}

// Edit modal-ını bağla
function closeEditModal() {
    editModal.style.display = 'none';
    editTaskForm.reset();
}

// Inbox view-ı yenilə
function updateInboxView() {
    const filter = dateFilter.value;
    let filteredTasks = tasks.filter(task => !task.completed); // Yalnız tamamlanmamış tapşırıqlar
    
    // Tarixə görə filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    switch (filter) {
        case 'today':
            filteredTasks = filteredTasks.filter(task => {
                const taskDate = new Date(task.date);
                taskDate.setHours(0, 0, 0, 0);
                return taskDate.getTime() === today.getTime();
            });
            break;
        case 'week':
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - today.getDay() + 1);
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            
            filteredTasks = filteredTasks.filter(task => {
                const taskDate = new Date(task.date);
                return taskDate >= weekStart && taskDate <= weekEnd;
            });
            break;
        case 'month':
            filteredTasks = filteredTasks.filter(task => {
                const taskDate = new Date(task.date);
                return taskDate.getMonth() === today.getMonth() && 
                       taskDate.getFullYear() === today.getFullYear();
            });
            break;
    }
    
    // Tarixə görə sırala
    filteredTasks.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // HTML yarat
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <h3>Tapşırıq yoxdur</h3>
                <p>Hələ heç bir tapşırıq əlavə edilməyib və ya seçilmiş filterə uyğun tapşırıq yoxdur.</p>
            </div>
        `;
        return;
    }
    
    tasksList.innerHTML = filteredTasks.map(task => createTaskHTML(task)).join('');
}

// Tamamlanan tapşırıqlar view-ını yenilə
function updateCompletedTasksView() {
    const filter = completedDateFilter.value;
    let filteredTasks = tasks.filter(task => task.completed); // Yalnız tamamlanan tapşırıqlar
    
    // Tarixə görə filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    switch (filter) {
        case 'today':
            filteredTasks = filteredTasks.filter(task => {
                const completedDate = new Date(task.completedAt);
                completedDate.setHours(0, 0, 0, 0);
                return completedDate.getTime() === today.getTime();
            });
            break;
        case 'week':
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - today.getDay() + 1);
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            
            filteredTasks = filteredTasks.filter(task => {
                const completedDate = new Date(task.completedAt);
                return completedDate >= weekStart && completedDate <= weekEnd;
            });
            break;
        case 'month':
            filteredTasks = filteredTasks.filter(task => {
                const completedDate = new Date(task.completedAt);
                return completedDate.getMonth() === today.getMonth() && 
                       completedDate.getFullYear() === today.getFullYear();
            });
            break;
    }
    
    // Tarixə görə sırala (ən yeni tamamlananlar üstdə)
    filteredTasks.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
    
    // HTML yarat
    if (filteredTasks.length === 0) {
        completedTasksList.innerHTML = `
            <div class="empty-state">
                <h3>Tamamlanan tapşırıq yoxdur</h3>
                <p>Hələ heç bir tapşırıq tamamlanmayıb və ya seçilmiş filterə uyğun tapşırıq yoxdur.</p>
            </div>
        `;
        return;
    }
    
    completedTasksList.innerHTML = filteredTasks.map(task => createCompletedTaskHTML(task)).join('');
}

// (Auth-related functions removed per revert)

// Tapşırıq HTML-i yarat
function createTaskHTML(task) {
    const taskDate = new Date(task.date);
    const formattedDate = taskDate.toISOString().split('T')[0]; // YYYY-MM-DD formatında
    
    return `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <div class="task-header">
                <div class="task-title">${task.title}</div>
                <div class="task-actions">
                    <button class="edit-btn" onclick="editTask(${task.id})">Dəyişdir</button>
                    <button class="complete-btn" onclick="toggleTask(${task.id})">
                        ${task.completed ? 'Geri Qaytar' : 'Tamamla'}
                    </button>
                    <button class="delete-btn" onclick="deleteTask(${task.id})">Sil</button>
                </div>
            </div>
            <div class="task-meta">
                <div><strong>Tarix:</strong> ${formattedDate}</div>
                <div><strong>Yaradılıb:</strong> ${new Date(task.createdAt).toISOString().split('T')[0]}</div>
                ${task.updatedAt ? `<div><strong>Yenilənib:</strong> ${new Date(task.updatedAt).toISOString().split('T')[0]}</div>` : ''}
            </div>
            ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
        </div>
    `;
}

// Tamamlanan tapşırıq HTML-i yarat
function createCompletedTaskHTML(task) {
    const taskDate = new Date(task.date);
    const completedDate = new Date(task.completedAt);
    const formattedDate = taskDate.toISOString().split('T')[0]; // YYYY-MM-DD formatında
    const formattedCompletedDate = completedDate.toISOString().split('T')[0]; // YYYY-MM-DD formatında
    
    return `
        <div class="task-item completed">
            <div class="task-header">
                <div class="task-title">${task.title}</div>
                <div class="task-actions">
                    <button class="complete-btn" onclick="toggleTask(${task.id})">Geri Qaytar</button>
                    <button class="delete-btn" onclick="deleteTask(${task.id})">Sil</button>
                </div>
            </div>
            <div class="task-meta">
                <div><strong>Tarix:</strong> ${formattedDate}</div>
                <div><strong>Tamamlanıb:</strong> ${formattedCompletedDate}</div>
                <div><strong>Yaradılıb:</strong> ${new Date(task.createdAt).toISOString().split('T')[0]}</div>
            </div>
            ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
        </div>
    `;
}

// Təqvim view-ı yenilə
function updateCalendarView() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    currentMonth.textContent = `${monthNames[month]} ${year}`;
    
    // Bu gündən əvvəlki aylara geri qayıtma düyməsini blokla
    const today = getTodayLocalMidnight();
    const isCurrentMonthPastOrEqual = (year < today.getFullYear()) || (year === today.getFullYear() && month <= today.getMonth());
    if (prevMonth) {
        prevMonth.disabled = isCurrentMonthPastOrEqual;
        prevMonth.style.opacity = isCurrentMonthPastOrEqual ? '0.5' : '1';
        prevMonth.style.cursor = isCurrentMonthPastOrEqual ? 'not-allowed' : 'pointer';
    }
    
    // Təqvim grid-ini təmizlə
    calendarGrid.innerHTML = '';
    
    // Həftənin günləri
    dayNames.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        dayHeader.style.cssText = 'background: #f7fafc; font-weight: 600; text-align: center; padding: 10px; border: 1px solid #e2e8f0;';
        calendarGrid.appendChild(dayHeader);
    });
    
    // Ayın ilk günü
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay() + 1);
    
    // 42 gün göstər (6 həftə) — keçmiş günləri göstərmə
    for (let i = 0; i < 42; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        
        // Keçmiş tarixləri atla
        const cellDay = new Date(date);
        cellDay.setHours(0, 0, 0, 0);
        if (cellDay.getTime() < today.getTime()) {
            continue;
        }

        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        
        // Digər ay günləri
        if (date.getMonth() !== month) {
            dayElement.classList.add('other-month');
        }
        
        // Bu gün
        const today = new Date();
        if (date.toDateString() === today.toDateString()) {
            dayElement.classList.add('today');
        }
        
        // Gün nömrəsi
        const dayNumber = document.createElement('div');
        dayNumber.className = 'calendar-day-number';
        dayNumber.textContent = date.getDate();
        dayElement.appendChild(dayNumber);
        
        // Bu günə aid tapşırıqlar
        const dayTasks = tasks.filter(task => {
            const taskDate = new Date(task.date);
            return taskDate.toDateString() === date.toDateString();
        });
        
        if (dayTasks.length > 0) {
            const tasksContainer = document.createElement('div');
            tasksContainer.className = 'calendar-tasks';
            
            dayTasks.forEach(task => {
                const taskElement = document.createElement('div');
                taskElement.className = `calendar-task ${task.completed ? 'completed' : ''}`;
                taskElement.textContent = task.title;
                taskElement.title = task.description || task.title;
                tasksContainer.appendChild(taskElement);
            });
            
            dayElement.appendChild(tasksContainer);
        }
        
        calendarGrid.appendChild(dayElement);
    }
}

// Ay dəyişdir
function changeMonth(direction) {
    const tentative = new Date(currentDate);
    tentative.setMonth(tentative.getMonth() + direction);
    
    // Keçmiş aylara keçməyə icazə vermə
    const today = new Date();
    const isPastMonth = (tentative.getFullYear() < today.getFullYear()) ||
        (tentative.getFullYear() === today.getFullYear() && tentative.getMonth() < today.getMonth());
    if (isPastMonth) {
        showNotification('Keçmiş ayları göstərmək mümkün deyil', 'info');
        return;
    }
    currentDate = tentative;
    updateCalendarView();
}

// Varsayılan tarixi təyin et
function setDefaultDate() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const day = String(tomorrow.getDate()).padStart(2, '0');
    
    taskDate.value = `${year}-${month}-${day}`;
    // Yalnız gələcək tarixlərə icazə ver (min = sabah)
    const minYear = tomorrow.getFullYear();
    const minMonth = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const minDay = String(tomorrow.getDate()).padStart(2, '0');
    const minStr = `${minYear}-${minMonth}-${minDay}`;
    taskDate.min = minStr;
    const editInput = document.getElementById('editTaskDate');
    if (editInput) editInput.min = minStr;
}

// Tarix util-ləri: input "YYYY-MM-DD" stringini local midnight kimi parse et
function parseInputDate(yyyyMmDd) {
    if (typeof yyyyMmDd !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(yyyyMmDd)) {
        return null;
    }
    const [y, m, d] = yyyyMmDd.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setHours(0, 0, 0, 0);
    if (isNaN(dt.getTime())) return null;
    return dt;
}

function getTodayLocalMidnight() {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
}

// Tapşırıqları localStorage-dan yüklə
function loadTasks() {
    const savedTasks = localStorage.getItem('todoist-tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// Tapşırıqları localStorage-a saxla
function saveTasks() {
    localStorage.setItem('todoist-tasks', JSON.stringify(tasks));
}

// Günlük bildirişləri yoxla
function checkDailyReminders() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Bu gün üçün tapşırıqları tap
    const todayTasks = tasks.filter(task => {
        const taskDate = new Date(task.date);
        taskDate.setHours(0, 0, 0, 0);
        return taskDate.getTime() === today.getTime() && !task.completed;
    });
    
    if (todayTasks.length > 0) {
        showDailyReminder(todayTasks);
    }
}

// Günlük bildiriş göstər
function showDailyReminder(tasks) {
    // Əgər artıq bildiriş varsa, yeni göstərmə
    if (document.querySelector('.daily-reminder')) {
        return;
    }
    
    const reminder = document.createElement('div');
    reminder.className = 'daily-reminder';
    
    const taskList = tasks.map(task => 
        `<div class="reminder-task">${task.title}</div>`
    ).join('');
    
    reminder.innerHTML = `
        <h3>📅 Bu gün üçün tapşırıqlarınız var!</h3>
        <p>${tasks.length} tapşırığınız tamamlanmayıb:</p>
        <div class="reminder-tasks">
            ${taskList}
        </div>
    `;
    
    // Inbox view-ın başına əlavə et
    const inboxView = document.getElementById('inboxView');
    const addTaskSection = inboxView.querySelector('.add-task-section');
    inboxView.insertBefore(reminder, addTaskSection);
    
    // 10 saniyə sonra avtomatik gizlət
    setTimeout(() => {
        if (reminder.parentNode) {
            reminder.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (reminder.parentNode) {
                    reminder.parentNode.removeChild(reminder);
                }
            }, 300);
        }
    }, 10000);
}

// Theme yüklə
function loadTheme() {
    const savedTheme = localStorage.getItem('todoist-theme');
    if (savedTheme) {
        currentTheme = savedTheme;
    } else {
        // Sistem tema tercihini yoxla
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            currentTheme = 'dark';
        }
    }
    applyTheme();
}

// Theme tətbiq et
function applyTheme() {
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    if (themeIcon) {
        themeIcon.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
    }
    
    // Title-ı yenilə
    document.title = currentTheme === 'dark' ? '🌙 Todoist - Tapşırıq İdarəetməsi' : '☀️ Todoist - Tapşırıq İdarəetməsi';
}

// Theme dəyişdir
function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme();
    saveTheme();
    showNotification(
        currentTheme === 'dark' ? 'Qaranlıq rejim aktiv edildi' : 'Açıq rejim aktiv edildi', 
        'info'
    );
}

// Theme saxla
function saveTheme() {
    localStorage.setItem('todoist-theme', currentTheme);
}

// Stats yenilə
function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    
    if (totalTasksElement) {
        totalTasksElement.textContent = totalTasks;
    }
    if (completedTasksElement) {
        completedTasksElement.textContent = completedTasks;
    }
}

// Bildiriş göstər
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; font-size: 18px; cursor: pointer; color: #a0aec0;">&times;</button>
        </div>
    `;
    
    notificationContainer.appendChild(notification);
    
    // 5 saniyə sonra avtomatik sil
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    }, 5000);
}