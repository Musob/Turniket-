// Turniket API asosiy URL
const TURNIKET_API_BASE_URL = 'https://example.com/api'; // Bu yerda haqiqiy URL bo'ladi

// Turniket API dan ma'lumot olish uchun funksiya
async function turniketApiRequest(endpoint, method = 'GET', data = null) {
    const url = `${TURNIKET_API_BASE_URL}/${endpoint}`;
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('authToken') // Token ni saqlash usuli
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            throw new Error(`HTTP xatolik! Status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('API soʻrovida xatolik:', error);
        throw error;
    }
}

// Xodimlar ro'yxatini API dan olish
async function loadEmployeesFromAPI() {
    try {
        const data = await turniketApiRequest('employees');
        return data;
    } catch (error) {
        console.error('Xodimlarni yuklab olishda xatolik:', error);
        return [];
    }
}

// Yangi xodimni API ga yuborish
async function addEmployeeToTurniket(employee) {
    try {
        const response = await turniketApiRequest('employees', 'POST', employee);
        return response;
    } catch (error) {
        console.error('Xodim qoʻshishda xatolik:', error);
        throw error;
    }
}

// Xodimni API dan o'chirish
async function deleteEmployeeFromTurniket(employee) {
    try {
        const response = await turniketApiRequest(`employees/${employee.id}`, 'DELETE');
        return response;
    } catch (error) {
        console.error('Xodimni oʻchirishda xatolik:', error);
        throw error;
    }
}

// Xodimni API da yangilash
async function updateEmployeeInTurniket(employee) {
    try {
        const response = await turniketApiRequest(`employees/${employee.id}`, 'PUT', employee);
        return response;
    } catch (error) {
        console.error('Xodimni yangilashda xatolik:', error);
        throw error;
    }
}

// Harakatlar (activities) ni API dan olish
async function loadActivitiesFromAPI(startDate, endDate) {
    try {
        const data = await turniketApiRequest(`activities?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`);
        return data;
    } catch (error) {
        console.error('Harakatlarni yuklab olishda xatolik:', error);
        return [];
    }
}

// Yangi harakatni API ga yuborish (kirish/chiqish)
async function addActivityToAPI(activity) {
    try {
        const response = await turniketApiRequest('activities', 'POST', activity);
        return response;
    } catch (error) {
        console.error('Harakat qoʻshishda xatolik:', error);
        throw error;
    }
}

// Sozlamalarni API dan olish
async function loadSettingsFromAPI() {
    try {
        const data = await turniketApiRequest('settings');
        return data;
    } catch (error) {
        console.error('Sozlamalarni yuklab olishda xatolik:', error);
        return null;
    }
}

// Sozlamalarni API ga saqlash
async function saveSettingsToAPI(settings) {
    try {
        const response = await turniketApiRequest('settings', 'POST', settings);
        return response;
    } catch (error) {
        console.error('Sozlamalarni saqlashda xatolik:', error);
        throw error;
    }
}

// LocalStorage va API ni sinxronlashtirish
// Bu funksiya local ma'lumotlarni API ga yuboradi va aksincha
async function syncData() {
    // Local ma'lumotlarni API ga yuborish
    // Agar offline rejimda ishlayotgan bo'lsa, keyinroq sinxronlashtirish uchun navbatga qo'shish kerak
    // Bu mavzu biroz murakkab, shuning uchun soddalashtirilgan misol keltiramiz

    // Masalan, xodimlarni sinxronlashtirish
    const localEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
    for (const employee of localEmployees) {
        try {
            // Har bir xodimni API ga yuborish
            await addEmployeeToTurniket(employee);
        } catch (error) {
            console.error(`Xodim ${employee.id} ni sinxronlashtirishda xatolik:`, error);
        }
    }

    // API dan yangi ma'lumotlarni olish
    try {
        const apiEmployees = await loadEmployeesFromAPI();
        // LocalStorage ni yangilash
        localStorage.setItem('employees', JSON.stringify(apiEmployees));
    } catch (error) {
        console.error('Xodimlarni sinxronlashtirishda xatolik:', error);
    }

    // Xuddi shu jarayonni activities va settings uchun ham qilish kerak
}

// Dastur yuklanganda sinxronlashtirish
document.addEventListener('DOMContentLoaded', async () => {
    // Avval local ma'lumotlarni yuklash
    loadData();
    
    // Agar internet mavjud bo'lsa, API dan ma'lumotlarni sinxronlashtirish
    if (navigator.onLine) {
        try {
            await syncData();
            // Yangilangan ma'lumotlarni qayta yuklash
            loadData();
            alert('Maʼlumotlar API bilan muvaffaqiyatli sinxronlashtirildi.');
        } catch (error) {
            console.error('Sinxronlashtirishda xatolik:', error);
            alert('API bilan sinxronlashtirishda xatolik. Faqat lokal maʼlumotlar ishlatilmoqda.');
        }
    }
});

// Internet bog'liqligini kuzatish
window.addEventListener('online', async () => {
    console.log('Internetga ulandi. Maʼlumotlarni sinxronlashtirayapman...');
    try {
        await syncData();
        // Yangilangan ma'lumotlarni qayta yuklash
        loadData();
        alert('Maʼlumotlar API bilan muvaffaqiyatli sinxronlashtirildi.');
    } catch (error) {
        console.error('Sinxronlashtirishda xatolik:', error);
    }
});

window.addEventListener('offline', () => {
    console.log('Internet aloqasi yoʻqoldi. Offline rejimda ishlayapman.');
    alert('Internet aloqasi yoʻqoldi. Offline rejimda ishlayapsiz.');
});