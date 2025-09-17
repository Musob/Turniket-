// Hisobot filtrlari sozlamalari
function setupReportFilters() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    // Boshlanish va tugash sanalarini o'rnatish
    document.getElementById('startDate').valueAsDate = firstDay;
    document.getElementById('endDate').valueAsDate = lastDay;
}

// Hisobot yaratish
function generateReport() {
    const reportType = document.getElementById('reportType').value;
    const startDate = new Date(document.getElementById('startDate').value);
    const endDate = new Date(document.getElementById('endDate').value);
    
    // Sanalarni tekshirish
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        alert('Iltimos, toʻgʻri sanalarni kiriting!');
        return;
    }
    
    if (startDate > endDate) {
        alert('Boshlanish sanasi tugash sanasidan keyin boʻlishi mumkin emas!');
        return;
    }
    
    // Hisobotni yaratish
    let reportHTML = '';
    
    if (reportType === 'daily') {
        reportHTML = generateDailyReport(startDate, endDate);
    } else if (reportType === 'monthly') {
        reportHTML = generateMonthlyReport(startDate, endDate);
    } else if (reportType === 'yearly') {
        reportHTML = generateYearlyReport(startDate, endDate);
    }
    
    // Hisobotni ko'rsatish
    document.getElementById('reportResult').innerHTML = reportHTML;
}

// Kunlik hisobot yaratish
function generateDailyReport(startDate, endDate) {
    let reportHTML = '<h3>Kunlik hisobot</h3>';
    reportHTML += `<p>Hisobot davri: ${startDate.toLocaleDateString('uz-UZ')} - ${endDate.toLocaleDateString('uz-UZ')}</p>`;
    
    // Har bir kun uchun ma'lumotlarni yig'ish
    const date = new Date(startDate);
    let totalEntries = 0;
    let totalExits = 0;
    let totalLate = 0;
    
    reportHTML += '<table class="report-table"><thead><tr><th>Sana</th><th>Kirishlar</th><th>Chiqishlar</th><th>Kech qolganlar</th></tr></thead><tbody>';
    
    while (date <= endDate) {
        const dayStart = new Date(date).setHours(0, 0, 0, 0);
        const dayEnd = new Date(date).setHours(23, 59, 59, 999);
        
        const dayActivities = activities.filter(act => {
            return act.timestamp >= dayStart && act.timestamp <= dayEnd;
        });
        
        const entries = dayActivities.filter(act => act.type === 'entry').length;
        const exits = dayActivities.filter(act => act.type === 'exit').length;
        
        // Kech qolganlarni hisoblash
        const workStartTime = settings.workStartTime || "09:00";
        const [startHour, startMinute] = workStartTime.split(':').map(Number);
        const startTimeMs = startHour * 60 * 60 * 1000 + startMinute * 60 * 1000;
        
        let late = 0;
        dayActivities.forEach(act => {
            if (act.type === 'entry') {
                const activityTime = new Date(act.timestamp);
                const activityTimeMs = activityTime.getHours() * 60 * 60 * 1000 + 
                                      activityTime.getMinutes() * 60 * 1000 + 
                                      activityTime.getSeconds() * 1000;
                
                if (activityTimeMs > startTimeMs + 15 * 60 * 1000) { // 15 daqiqa kechikish
                    late++;
                }
            }
        });
        
        reportHTML += `<tr>
            <td>${date.toLocaleDateString('uz-UZ')}</td>
            <td>${entries}</td>
            <td>${exits}</td>
            <td>${late}</td>
        </tr>`;
        
        totalEntries += entries;
        totalExits += exits;
        totalLate += late;
        
        // Keyingi kun
        date.setDate(date.getDate() + 1);
    }
    
    reportHTML += `<tr class="report-total">
        <td><strong>Jami</strong></td>
        <td><strong>${totalEntries}</strong></td>
        <td><strong>${totalExits}</strong></td>
        <td><strong>${totalLate}</strong></td>
    </tr>`;
    
    reportHTML += '</tbody></table>';
    
    return reportHTML;
}

// Oylik hisobot yaratish
function generateMonthlyReport(startDate, endDate) {
    let reportHTML = '<h3>Oylik hisobot</h3>';
    reportHTML += `<p>Hisobot davri: ${startDate.toLocaleDateString('uz-UZ')} - ${endDate.toLocaleDateString('uz-UZ')}</p>`;
    
    // Har bir xodim uchun ishlagan kunlar soni
    reportHTML += '<h4>Xodimlar boʻyicha hisobot</h4>';
    reportHTML += '<table class="report-table"><thead><tr><th>Xodim</th><th>Boʻlim</th><th>Ish kunlari</th><th>Kech qolgan</th></tr></thead><tbody>';
    
    employees.forEach(employee => {
        if (employee.status !== 'active') return;
        
        // Xodimning ishlagan kunlari
        let workDays = 0;
        let lateDays = 0;
        
        const date = new Date(startDate);
        while (date <= endDate) {
            const dayStart = new Date(date).setHours(0, 0, 0, 0);
            const dayEnd = new Date(date).setHours(23, 59, 59, 999);
            
            const hasEntry = activities.some(act => {
                return act.employeeId === employee.id && 
                       act.type === 'entry' && 
                       act.timestamp >= dayStart && 
                       act.timestamp <= dayEnd;
            });
            
            if (hasEntry) {
                workDays++;
                
                // Kech qolgan kunlarni hisoblash
                const workStartTime = settings.workStartTime || "09:00";
                const [startHour, startMinute] = workStartTime.split(':').map(Number);
                const startTimeMs = startHour * 60 * 60 * 1000 + startMinute * 60 * 1000;
                
                const entry = activities.find(act => {
                    return act.employeeId === employee.id && 
                           act.type === 'entry' && 
                           act.timestamp >= dayStart && 
                           act.timestamp <= dayEnd;
                });
                
                if (entry) {
                    const activityTime = new Date(entry.timestamp);
                    const activityTimeMs = activityTime.getHours() * 60 * 60 * 1000 + 
                                          activityTime.getMinutes() * 60 * 1000 + 
                                          activityTime.getSeconds() * 1000;
                    
                    if (activityTimeMs > startTimeMs + 15 * 60 * 1000) { // 15 daqiqa kechikish
                        lateDays++;
                    }
                }
            }
            
            // Keyingi kun
            date.setDate(date.getDate() + 1);
        }
        
        reportHTML += `<tr>
            <td>${employee.name}</td>
            <td>${employee.department}</td>
            <td>${workDays}</td>
            <td>${lateDays}</td>
        </tr>`;
    });
    
    reportHTML += '</tbody></table>';
    
    return reportHTML;
}

// Yillik hisobot yaratish
function generateYearlyReport(startDate, endDate) {
    let reportHTML = '<h3>Yillik hisobot</h3>';
    reportHTML += `<p>Hisobot davri: ${startDate.toLocaleDateString('uz-UZ')} - ${endDate.toLocaleDateString('uz-UZ')}</p>`;
    
    // Har oy uchun ma'lumotlar
    reportHTML += '<table class="report-table"><thead><tr><th>Oy</th><th>Ish kunlari</th><th>Oʻrtacha kirish</th><th>Oʻrtacha kechikish</th></tr></thead><tbody>';
    
    const date = new Date(startDate);
    date.setDate(1); // Oyning birinchi kuniga o'tish
    
    while (date <= endDate) {
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        
        // Faqat tanlangan davrda bo'lsa
        if (monthStart < startDate) monthStart = new Date(startDate);
        if (monthEnd > endDate) monthEnd = new Date(endDate);
        
        const monthActivities = activities.filter(act => {
            return act.timestamp >= monthStart.getTime() && act.timestamp <= monthEnd.getTime();
        });
        
        const entries = monthActivities.filter(act => act.type === 'entry').length;
        const workDays = new Set();
        
        // Kech qolganlarni hisoblash
        const workStartTime = settings.workStartTime || "09:00";
        const [startHour, startMinute] = workStartTime.split(':').map(Number);
        const startTimeMs = startHour * 60 * 60 * 1000 + startMinute * 60 * 1000;
        
        let late = 0;
        monthActivities.forEach(act => {
            if (act.type === 'entry') {
                // Ish kuni
                const activityDate = new Date(act.timestamp).setHours(0, 0, 0, 0);
                workDays.add(activityDate);
                
                // Kechikish
                const activityTime = new Date(act.timestamp);
                const activityTimeMs = activityTime.getHours() * 60 * 60 * 1000 + 
                                      activityTime.getMinutes() * 60 * 1000 + 
                                      activityTime.getSeconds() * 1000;
                
                if (activityTimeMs > startTimeMs + 15 * 60 * 1000) { // 15 daqiqa kechikish
                    late++;
                }
            }
        });
        
        const avgEntry = workDays.size > 0 ? (entries / workDays.size).toFixed(1) : '0';
        const avgLate = workDays.size > 0 ? (late / workDays.size).toFixed(1) : '0';
        
        reportHTML += `<tr>
            <td>${date.toLocaleDateString('uz-UZ', { month: 'long', year: 'numeric' })}</td>
            <td>${workDays.size}</td>
            <td>${avgEntry}</td>
            <td>${avgLate}</td>
        </tr>`;
        
        // Keyingi oy
        date.setMonth(date.getMonth() + 1);
    }
    
    reportHTML += '</tbody></table>';
    
    return reportHTML;
}