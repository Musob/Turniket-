// Xodimlar jadvalini yuklash
function loadEmployeesTable() {
    const tbody = document.getElementById('employeesTable').querySelector('tbody');
    tbody.innerHTML = '';
    
    // Department filter options
    const departments = [...new Set(employees.map(emp => emp.department))];
    const departmentFilter = document.getElementById('departmentFilter');
    
    // Faqat bo'sh option qo'shish kerak bo'lsa
    if (departmentFilter.options.length <= 1) {
        departments.forEach(dept => {
            const option = document.createElement('option');
            option.value = dept;
            option.textContent = dept;
            departmentFilter.appendChild(option);
        });
    }
    
    // Xodimlarni jadvalga qo'shish
    employees.forEach(employee => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${employee.id}</td>
            <td>${employee.name}</td>
            <td>${employee.department}</td>
            <td>${employee.position}</td>
            <td><span class="status-badge ${employee.status === 'active' ? 'status-present' : 'status-absent'}">${employee.status === 'active' ? 'Faol' : 'Nofaol'}</span></td>
            <td>
                <button class="action-btn btn-edit" onclick="editEmployee(${employee.id})">Tahrirlash</button>
                <button class="action-btn btn-delete" onclick="deleteEmployee(${employee.id})">O'chirish</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Xodimlarni filter qilish
function filterEmployees() {
    const searchText = document.getElementById('employeeSearch').value.toLowerCase();
    const department = document.getElementById('departmentFilter').value;
    
    const tbody = document.getElementById('employeesTable').querySelector('tbody');
    tbody.innerHTML = '';
    
    const filteredEmployees = employees.filter(employee => {
        const matchesSearch = employee.name.toLowerCase().includes(searchText) || 
                             employee.position.toLowerCase().includes(searchText);
        const matchesDepartment = department === '' || employee.department === department;
        
        return matchesSearch && matchesDepartment;
    });
    
    filteredEmployees.forEach(employee => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${employee.id}</td>
            <td>${employee.name}</td>
            <td>${employee.department}</td>
            <td>${employee.position}</td>
            <td><span class="status-badge ${employee.status === 'active' ? 'status-present' : 'status-absent'}">${employee.status === 'active' ? 'Faol' : 'Nofaol'}</span></td>
            <td>
                <button class="action-btn btn-edit" onclick="editEmployee(${employee.id})">Tahrirlash</button>
                <button class="action-btn btn-delete" onclick="deleteEmployee(${employee.id})">O'chirish</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Xodim qo'shish modali
function openAddEmployeeModal() {
    document.getElementById('newEmployeeName').value = '';
    document.getElementById('newEmployeeDepartment').value = '';
    document.getElementById('newEmployeePosition').value = '';
    document.getElementById('newEmployeeCard').value = '';
    openModal('addEmployeeModal');
}

// Yangi xodim qo'shish
function addEmployee() {
    const name = document.getElementById('newEmployeeName').value;
    const department = document.getElementById('newEmployeeDepartment').value;
    const position = document.getElementById('newEmployeePosition').value;
    const cardId = document.getElementById('newEmployeeCard').value;
    
    if (!name || !department || !position || !cardId) {
        alert('Iltimos, barcha maydonlarni toʻldiring!');
        return;
    }
    
    // Yangi ID yaratish
    const newId = employees.length > 0 ? Math.max(...employees.map(e => e.id)) + 1 : 1;
    
    // Yangi xodimni qo'shish
    const newEmployee = {
        id: newId,
        name: name,
        department: department,
        position: position,
        status: "active",
        cardId: cardId
    };
    
    employees.push(newEmployee);
    localStorage.setItem('employees', JSON.stringify(employees));
    
    // Turniket API ga xodim qo'shish
    if (typeof addEmployeeToTurniket === 'function') {
        addEmployeeToTurniket(newEmployee);
    }
    
    // Modalni yopish va jadvalni yangilash
    closeModal('addEmployeeModal');
    loadEmployeesTable();
    updateStats();
    
    alert('Xodim muvaffaqiyatli qoʻshildi!');
}

// Xodimni tahrirlash
function editEmployee(id) {
    const employee = employees.find(emp => emp.id === id);
    if (!employee) return;
    
    // Tahrirlash uchun modal ochish (soddalik uchun prompt ishlatamiz)
    const newName = prompt("Xodimning ismini tahrirlang:", employee.name);
    if (newName === null) return;
    
    const newDepartment = prompt("Xodimning bo'limini tahrirlang:", employee.department);
    if (newDepartment === null) return;
    
    const newPosition = prompt("Xodimning lavozimini tahrirlang:", employee.position);
    if (newPosition === null) return;
    
    // Xodim ma'lumotlarini yangilash
    employee.name = newName;
    employee.department = newDepartment;
    employee.position = newPosition;
    
    localStorage.setItem('employees', JSON.stringify(employees));
    
    // Turniket API da xodimni yangilash
    if (typeof updateEmployeeInTurniket === 'function') {
        updateEmployeeInTurniket(employee);
    }
    
    loadEmployeesTable();
    
    alert('Xodim maʼlumotlari muvaffaqiyatli yangilandi!');
}

// Xodimni o'chirish
function deleteEmployee(id) {
    if (!confirm('Haqiqatan ham bu xodimni oʻchirmoqchimisiz?')) return;
    
    // Xodimni o'chirish
    const employee = employees.find(emp => emp.id === id);
    employees = employees.filter(emp => emp.id !== id);
    localStorage.setItem('employees', JSON.stringify(employees));
    
    // Turniket API dan xodimni o'chirish
    if (typeof deleteEmployeeFromTurniket === 'function' && employee) {
        deleteEmployeeFromTurniket(employee);
    }
    
    // Xodimga tegishli harakatlarni ham o'chirish
    activities = activities.filter(act => act.employeeId !== id);
    localStorage.setItem('activities', JSON.stringify(activities));
    
    loadEmployeesTable();
    updateStats();
    updateRecentActivities();
    
    alert('Xodim muvaffaqiyatli oʻchirildi!');
}