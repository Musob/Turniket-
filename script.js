// Global o'zgaruvchilar
let employees = [];
let activities = [];
let settings = {};

// Dastur yuklanganda ishga tushadigan funksiya
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    checkAuth();
    setupEventListeners();
});

// Ma'lumotlarni yuklash
function loadData() {
    // LocalStorage dan ma'lumotlarni olish
    const savedEmployees = localStorage.getItem('employees');
    const savedActivities = localStorage.getItem('activities');
    const savedSettings = localStorage.getItem('settings');
    
    // Agar ma'lumotlar mavjud bo'lsa, ularni parse qilish
    employees = savedEmployees ? JSON.parse(savedEmployees) : [];
    activities = savedActivities ? JSON.parse(savedActivities) : [];
    settings = savedSettings ? JSON.parse(savedSettings) : {
        companyName: "Kompaniya Nomi",
        workStartTime: "09:00",
        workEndTime: "18:00",
        sessionTimeout: 30
    };
    
    // Demo ma'lumotlar (agar hech narsa yo'q bo'lsa)
    if (employees.length === 0) {
        employees = [
            { id: 1, name: "Ali Valiyev", department: "IT", position: "Dasturchi", status: "active", cardId: "001" },
            { id: 2, name: "Gulnora Xasanova", department: "HR", position: "HR menejer", status: "active", cardId: "002" },
            { id: 3, name: "Javohir Sadikov", department: "Finance", position: "Buxgalter", status: "active", cardId: "003" },
            { id: 4, name: "Dilnoza Qodirova", department: "Production", position: "Muhandis", status: "inactive", cardId: "004" }
        ];
        localStorage.setItem('employees', JSON.stringify(employees));
    }
    
    if (activities.length === 0) {
        const now = new Date();
        activities = [
            { employeeId: 1, employeeName: "Ali Valiyev", timestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 45, 12).getTime(), turnstile: "Asosiy eshik", type: "entry" },
            { employeeId: 2, employeeName: "Gulnora Xasanova", timestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 1, 34).getTime(), turnstile: "Zaxi eshigi", type: "entry" },
            { employeeId: 3, employeeName: "Javohir Sadikov", timestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 15, 22).getTime(), turnstile: "Asosiy eshik", type: "entry" },
            { employeeId: 1, employeeName: "Ali Valiyev", timestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 17, 32, 45).getTime(), turnstile: "Asosiy eshik", type: "exit" }
        ];
        localStorage.setItem('activities', JSON.stringify(activities));
    }
}

// Autentifikatsiyani tekshirish
function checkAuth() {
    const token = localStorage.getItem('authToken');
    if (token) {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('dashboardPage').style.display = 'flex';
        showSection('boshSahifa');
    } else {
        document.getElementById('loginPage').style.display = 'flex';
        document.getElementById('dashboardPage').style.display = 'none';
    }
}

// Hodisa listenerlarini o'rnatish
function setupEventListeners() {
    // Vaqtni yangilash
    setInterval(updateClock, 1000);
    
    // Modalni yopish uchun
    window.onclick = function(event) {
        const modals = document.getElementsByClassName('modal');
        for (let i = 0; i < modals.length; i++) {
            if (event.target === modals[i]) {
                modals[i].style.display = "none";
            }
        }
    }
}

// Vaqtni yangilab turish
function updateClock() {
    const now = new Date();
    const dateTimeStr = now.toLocaleString('uz-UZ', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById('currentTime').textContent = dateTimeStr;
}

// Kirish funksiyasi
function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Oddiy tekshirish (haqiqiy loyihada backendga so'rov yuboriladi)
    if (username === 'admin' && password === 'admin') {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('dashboardPage').style.display = 'flex';
        
        // Token saqlash
        localStorage.setItem('authToken', 'example-token');
        
        // Bosh sahifani ko'rsatish
        showSection('boshSahifa');
        
        // Statistikani yangilash
        updateStats();
        
        // So'nggi harakatlarni yangilash
        updateRecentActivities();
    } else {
        alert('Noto‘g‘ri foydalanuvchi nomi yoki parol!');
    }
}

// Chiqish funksiyasi
function logout() {
    localStorage.removeItem('authToken');
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('dashboardPage').style.display = 'none';
}

// Bo'limlarni ko'rsatish funksiyasi
function showSection(sectionId) {
    // Barcha bo'limlarni yashirish
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.style.display = 'none';
    });

    // Faol menyu elementlarini olib tashlash
    const menuItems = document.querySelectorAll('.sidebar-menu li');
    menuItems.forEach(item => {
        item.classList.remove('active');
    });

    // Tanlangan bo'limni ko'rsatish
    document.getElementById(sectionId).style.display = 'block';
    document.getElementById(sectionId + 'Link').classList.add('active');

    // Sarlavhani o'zgartirish
    const sectionTitles = {
        'boshSahifa': 'Boshqaruv Paneli',
        'xodimlar': 'Xodimlar Boshqaruvi',
        'hisobotlar': 'Hisobotlar',
        'sozlamalar': 'Tizim Sozlamalari'
    };
    document.getElementById('currentSectionTitle').textContent = sectionTitles[sectionId];
    
    // Har bir bo'limga xos funksiyalarni chaqirish
    if (sectionId === 'boshSahifa') {
        updateStats();
        updateRecentActivities();
    } else if (sectionId === 'xodimlar') {
        loadEmployeesTable();
    } else if (sectionId === 'hisobotlar') {
        setupReportFilters();
    } else if (sectionId === 'sozlamalar') {
        loadSettings();
    }
}

// Statistikani yangilash
function updateStats() {
    const totalEmployees = employees.length;
    const presentEmployees = calculatePresentEmployees();
    const absentEmployees = totalEmployees - presentEmployees;
    const lateEmployees = calculateLateEmployees();
    
    document.getElementById('totalEmployees').textContent = totalEmployees;
    document.getElementById('presentEmployees').textContent = presentEmployees;
    document.getElementById('absentEmployees').textContent = absentEmployees;
    document.getElementById('lateEmployees').textContent = lateEmployees;
}

// Hozir ishlayotgan xodimlarni hisoblash
function calculatePresentEmployees() {
    const today = new Date().setHours(0, 0, 0, 0);
    const presentIds = new Set();
    
    activities.forEach(activity => {
        const activityDate = new Date(activity.timestamp).setHours(0, 0, 0, 0);
        if (activityDate === today && activity.type === "entry") {
            presentIds.add(activity.employeeId);
        } else if (activityDate === today && activity.type === "exit") {
            presentIds.delete(activity.employeeId);
        }
    });
    
    return presentIds.size;
}

// Kech qolgan xodimlarni hisoblash
function calculateLateEmployees() {
    const today = new Date().setHours(0, 0, 0, 0);
    const workStartTime = settings.workStartTime || "09:00";
    const [startHour, startMinute] = workStartTime.split(':').map(Number);
    const startTimeMs = startHour * 60 * 60 * 1000 + startMinute * 60 * 1000;
    
    const lateIds = new Set();
    
    activities.forEach(activity => {
        const activityDate = new Date(activity.timestamp).setHours(0, 0, 0, 0);
        if (activityDate === today && activity.type === "entry") {
            const activityTime = new Date(activity.timestamp);
            const activityTimeMs = activityTime.getHours() * 60 * 60 * 1000 + 
                                  activityTime.getMinutes() * 60 * 1000 + 
                                  activityTime.getSeconds() * 1000;
            
            if (activityTimeMs > startTimeMs + 15 * 60 * 1000) { // 15 daqiqa kechikish
                lateIds.add(activity.employeeId);
            }
        }
    });
    
    return lateIds.size;
}

// So'nggi harakatlarni yangilash
function updateRecentActivities() {
    const tbody = document.querySelector('#recentActivitiesTable tbody');
    tbody.innerHTML = '';
    
    // So'nggi 10 ta harakatni olish
    const recentActivities = [...activities]
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 10);
    
    recentActivities.forEach(activity => {
        const row = document.createElement('tr');
        const date = new Date(activity.timestamp);
        const timeString = date.toLocaleString('uz-UZ');
        
        let statusClass = 'status-present';
        let statusText = 'Kirish';
        
        if (activity.type === 'exit') {
            statusText = 'Chiqish';
        } else {
            // Kech qolganlarni tekshirish
            const workStartTime = settings.workStartTime || "09:00";
            const [startHour, startMinute] = workStartTime.split(':').map(Number);
            const startTimeMs = startHour * 60 * 60 * 1000 + startMinute * 60 * 1000;
            
            const activityTime = new Date(activity.timestamp);
            const activityTimeMs = activityTime.getHours() * 60 * 60 * 1000 + 
                                  activityTime.getMinutes() * 60 * 1000 + 
                                  activityTime.getSeconds() * 1000;
            
            if (activityTimeMs > startTimeMs + 15 * 60 * 1000) { // 15 daqiqa kechikish
                statusClass = 'status-late';
                statusText = 'Kech qolgan';
            }
        }
        
        row.innerHTML = `
            <td>${activity.employeeName}</td>
            <td>${timeString}</td>
            <td>${activity.turnstile}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
        `;
        
        tbody.appendChild(row);
    });
}

// Modalni ochish
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

// Modalni yopish
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}