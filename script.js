// ============================================
// نظام إدارة مدربين أكاديمية هاير للابتكار
// النسخة 2.0 - مع الحفظ التلقائي الكامل
// ============================================

// بيانات المدربين (يتم تحميلها من LocalStorage)
let trainers = [];

// المتغيرات العامة
let currentPage = 1;
const trainersPerPage = 8;
let filteredTrainers = [];
let isEditing = false;
let currentEditId = null;
let deleteCandidateId = null;

// ثوابت التخزين
const STORAGE_KEY = 'haier_academy_trainers_v2';
const BACKUP_KEY = 'haier_academy_backup';

// تهيئة الصفحة عند التحميل
document.addEventListener('DOMContentLoaded', function() {
    // تعيين السنة الحالية في التذييل
    document.getElementById('currentYear').textContent = new Date().getFullYear();
    
    // تحميل البيانات من LocalStorage
    loadTrainersFromStorage();
    
    // تحميل المدربين وعرضهم
    renderTrainers();
    updateStats();
    updateStorageStatus();
    setupEventListeners();
    
    // إظهار رسالة ترحيب
    setTimeout(() => {
        showNotification('مرحباً بك في نظام إدارة مدربين أكاديمية هاير للابتكار!', 'info');
    }, 2000);
});

// ============================================
// إدارة البيانات والتخزين
// ============================================

// تحميل البيانات من LocalStorage
function loadTrainersFromStorage() {
    try {
        const storedTrainers = localStorage.getItem(STORAGE_KEY);
        
        if (storedTrainers) {
            // إذا وجدت بيانات مخزنة، نستخدمها
            trainers = JSON.parse(storedTrainers);
            console.log(`✅ تم تحميل ${trainers.length} مدرب من التخزين المحلي`);
        } else {
            // إذا لم توجد بيانات، نستخدم البيانات الافتراضية
            initializeDefaultTrainers();
            console.log('📝 تم تهيئة بيانات المدربين الافتراضية');
        }
        
        // نسخ البيانات للتصفية
        filteredTrainers = [...trainers];
        
    } catch (error) {
        console.error('❌ خطأ في تحميل البيانات:', error);
        showNotification('حدث خطأ في تحميل البيانات من التخزين المحلي', 'error');
        initializeDefaultTrainers();
    }
}

// حفظ البيانات في LocalStorage
function saveTrainersToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trainers));
        console.log(`💾 تم حفظ ${trainers.length} مدرب في التخزين المحلي`);
        
        // تحديث حالة التخزين
        updateStorageStatus();
        
        // إظهار رسالة نجاح صغيرة
        showAutoSaveNotification();
        
        return true;
    } catch (error) {
        console.error('❌ خطأ في حفظ البيانات:', error);
        
        // إذا كان الخطأ بسبب تجاوز سعة التخزين
        if (error.name === 'QuotaExceededError') {
            showNotification('تم تجاوز سعة التخزين المحلي! يرجى تصدير البيانات وحذف بعض المدربين.', 'error');
        } else {
            showNotification('حدث خطأ في حفظ البيانات في التخزين المحلي', 'error');
        }
        
        return false;
    }
}

// إنشاء نسخة احتياطية
function createBackup() {
    try {
        const backup = {
            trainers: trainers,
            timestamp: new Date().toISOString(),
            count: trainers.length,
            version: '2.0'
        };
        
        localStorage.setItem(BACKUP_KEY, JSON.stringify(backup));
        console.log('📦 تم إنشاء نسخة احتياطية');
        return true;
    } catch (error) {
        console.error('❌ خطأ في إنشاء النسخة الاحتياطية:', error);
        return false;
    }
}

// استعادة النسخة الاحتياطية
function restoreBackup() {
    try {
        const backupData = localStorage.getItem(BACKUP_KEY);
        if (!backupData) {
            showNotification('لا توجد نسخة احتياطية للاستعادة', 'warning');
            return false;
        }
        
        const backup = JSON.parse(backupData);
        trainers = backup.trainers;
        
        if (saveTrainersToStorage()) {
            showNotification(`تم استعادة النسخة الاحتياطية بنجاح (${backup.count} مدرب)`, 'success');
            renderTrainers();
            return true;
        }
        
        return false;
    } catch (error) {
        console.error('❌ خطأ في استعادة النسخة الاحتياطية:', error);
        showNotification('حدث خطأ في استعادة النسخة الاحتياطية', 'error');
        return false;
    }
}

// تهيئة بيانات المدربين الافتراضية
function initializeDefaultTrainers() {
    trainers = [
        {
            id: 1,
            name: "أحمد محمد",
            phone: "01012345678",
            email: "ahmed@example.com",
            nationality: "مصري",
            gender: "ذكر",
            qualification: "دكتوراه",
            specialization: "تكنولوجيا المعلومات",
            details: "خبير في تكنولوجيا المعلومات مع أكثر من 15 عامًا من الخبرة في التدريس والتدريب. حاصل على دكتوراه في علوم الحاسب من جامعة القاهرة. قام بتدريب أكثر من 5000 متدرب في مختلف المجالات التقنية.\n\nالمهارات:\n- برمجة وتطوير الويب\n- أمن المعلومات\n- الذكاء الاصطناعي\n- تحليل البيانات\n\nالدورات السابقة:\n- دورة أمن المعلومات المتقدم 2023\n- دورة تطوير تطبيقات الويب 2022\n- دورة تحليل البيانات الضخمة 2021",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 2,
            name: "سارة خالد",
            phone: "01123456789",
            email: "sara@example.com",
            nationality: "سعودية",
            gender: "أنثى",
            qualification: "ماجستير",
            specialization: "إدارة الأعمال",
            details: "مستشارة إدارية مع خبرة تزيد عن 10 سنوات في مجال التدريب الإداري. حاصلة على ماجستير في إدارة الأعمال من جامعة الملك سعود. متخصصة في القيادة وتطوير فرق العمل.\n\nالمهارات:\n- القيادة الإدارية\n- التخطيط الاستراتيجي\n- إدارة المشاريع\n- تطوير فرق العمل\n\nالدورات السابقة:\n- دورة القيادة الإدارية المتقدمة 2023\n- دورة إدارة المشاريع الاحترافية 2022\n- دورة التخطيط الاستراتيجي 2021",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 3,
            name: "محمد علي",
            phone: "01234567890",
            email: "mohamed@example.com",
            nationality: "أردني",
            gender: "ذكر",
            qualification: "بكالوريوس",
            specialization: "الهندسة",
            details: "مهندس ميكانيكي مع خبرة عملية واسعة. حاصل على بكالوريوس الهندسة من الجامعة الأردنية. قام بتدريب المهندسين في مجال التصميم والتصنيع لمدة 8 سنوات.\n\nالمهارات:\n- التصميم الميكانيكي\n- تحليل الإجهادات\n- برمجة CNC\n- الصيانة الوقائية\n\nالدورات السابقة:\n- دورة التصميم بمساعدة الحاسوب 2023\n- دورة تحليل الإجهادات المتقدم 2022\n- دورة برمجة ماكينات CNC 2021",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 4,
            name: "فاطمة الزهراء",
            phone: "01567890123",
            email: "fatima@example.com",
            nationality: "مغربية",
            gender: "أنثى",
            qualification: "دكتوراه",
            specialization: "اللغات",
            details: "دكتورة في اللغويات التطبيقية مع خبرة تزيد عن 12 عامًا في تدريب اللغة العربية لغير الناطقين بها. حاصلة على دكتوراه من جامعة محمد الخامس. قامت بتأليف عدة كتب في تعليم اللغة العربية.\n\nالمهارات:\n- تعليم اللغة العربية\n- اللغويات التطبيقية\n- تصميم المناهج\n- التقويم اللغوي\n\nالدورات السابقة:\n- دورة تعليم العربية للناطقين بغيرها 2023\n- دورة تصميم المناهج اللغوية 2022\n- دورة التقويم اللغوي الشامل 2021",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 5,
            name: "خالد عبد الرحمن",
            phone: "01678901234",
            email: "khaled@example.com",
            nationality: "إماراتي",
            gender: "ذكر",
            qualification: "ماجستير",
            specialization: "العلوم",
            details: "باحث ومتخصص في العلوم التطبيقية مع خبرة تدريسية تزيد عن 9 سنوات. حاصل على ماجستير في الكيمياء من جامعة الإمارات. قام بتدريب المعلمين في مجال منهجيات تدريس العلوم.\n\nالمهارات:\n- الكيمياء التحليلية\n- منهجيات البحث العلمي\n- تدريس العلوم\n- السلامة في المختبرات\n\nالدورات السابقة:\n- دورة الكيمياء التحليلية المتقدمة 2023\n- دورة منهجيات البحث العلمي 2022\n- دورة السلامة في المختبرات 2021",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 6,
            name: "نورة سعيد",
            phone: "01789012345",
            email: "noura@example.com",
            nationality: "عمانية",
            gender: "أنثى",
            qualification: "بكالوريوس",
            specialization: "تكنولوجيا المعلومات",
            details: "مطورة ويب ومتخصصة في الأمن السيبراني مع خبرة عملية تزيد عن 7 سنوات. حاصلة على بكالوريوس علوم الحاسب من جامعة السلطان قابوس. قامت بتدريب أكثر من 1000 متدرب في مجال البرمجة والأمن السيبراني.\n\nالمهارات:\n- تطوير تطبيقات الويب\n- أمن المعلومات\n- اختبار الاختراق\n- تحليل الثغرات\n\nالدورات السابقة:\n- دورة أمن تطبيقات الويب 2023\n- دورة اختبار الاختراق الأخلاقي 2022\n- دورة تحليل الثغرات الأمنية 2021",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 7,
            name: "يوسف أحمد",
            phone: "01890123456",
            email: "youssef@example.com",
            nationality: "لبناني",
            gender: "ذكر",
            qualification: "دكتوراه",
            specialization: "إدارة الأعمال",
            details: "أستاذ في إدارة الأعمال الدولية مع خبرة أكاديمية وتدريبية تزيد عن 20 عامًا. حاصل على دكتوراه من الجامعة الأمريكية في بيروت. قام بتدريب المديرين التنفيذيين في كبرى الشركات العربية والدولية.\n\nالمهارات:\n- الإدارة الدولية\n- التسويق العالمي\n- إدارة سلسلة التوريد\n- التحكيم التجاري\n\nالدورات السابقة:\n- دورة الإدارة الدولية المتقدمة 2023\n- دورة التسويق العالمي 2022\n- دورة إدارة سلسلة التوريد 2021",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 8,
            name: "لينا مصطفى",
            phone: "01901234567",
            email: "lina@example.com",
            nationality: "سورية",
            gender: "أنثى",
            qualification: "ماجستير",
            specialization: "الهندسة",
            details: "مهندسة معمارية ومتخصصة في التصميم المستدام. حاصلة على ماجستير في الهندسة المعمارية من جامعة دمشق. قامت بتدريب المهندسين المعماريين على أحدث تقنيات التصميم البيئي.\n\nالمهارات:\n- التصميم المعماري\n- العمارة المستدامة\n- نمذجة معلومات البناء\n- التصميم بالحاسوب\n\nالدورات السابقة:\n- دورة العمارة المستدامة 2023\n- دورة نمذجة معلومات البناء 2022\n- دورة التصميم المعماري المتقدم 2021",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }
    ];
    
    // حفظ البيانات الافتراضية
    saveTrainersToStorage();
}

// تحديث حالة التخزين
function updateStorageStatus() {
    try {
        // حساب نسبة استخدام التخزين
        const used = JSON.stringify(trainers).length;
        const maxSize = 5 * 1024 * 1024; // 5MB الحد الأقصى لـ LocalStorage
        const percentage = Math.min(100, Math.round((used / maxSize) * 100));
        
        // تحديث العرض
        document.getElementById('storageStatus').textContent = `${100 - percentage}%`;
        
        // تغيير اللون حسب النسبة
        const storageElement = document.getElementById('storageStatus');
        if (percentage > 90) {
            storageElement.style.color = 'var(--danger-color)';
        } else if (percentage > 70) {
            storageElement.style.color = 'var(--warning-color)';
        } else {
            storageElement.style.color = 'white';
        }
        
    } catch (error) {
        console.error('خطأ في تحديث حالة التخزين:', error);
    }
}

// ============================================
// إعداد مستمعي الأحداث
// ============================================

function setupEventListeners() {
    // بحث وتصفية
    document.getElementById('searchInput').addEventListener('input', filterTrainers);
    document.getElementById('genderFilter').addEventListener('change', filterTrainers);
    document.getElementById('qualificationFilter').addEventListener('change', filterTrainers);
    document.getElementById('specializationFilter').addEventListener('change', filterTrainers);
    document.getElementById('resetFilters').addEventListener('click', resetFilters);
    
    // فتح نموذج إضافة مدرب
    document.getElementById('openAddForm').addEventListener('click', openAddForm);
    
    // إغلاق النماذج المنبثقة
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('closeProfile').addEventListener('click', closeProfile);
    document.getElementById('cancelForm').addEventListener('click', closeModal);
    document.getElementById('closeConfirm').addEventListener('click', closeConfirmModal);
    document.getElementById('cancelDelete').addEventListener('click', closeConfirmModal);
    
    // إرسال نموذج المدرب
    document.getElementById('trainerForm').addEventListener('submit', saveTrainer);
    
    // تأكيد الحذف
    document.getElementById('confirmDelete').addEventListener('click', confirmDelete);
    
    // تبديل الوضع الليلي/النهاري
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    // استيراد وتصدير البيانات
    document.getElementById('exportBtn').addEventListener('click', exportTrainersData);
    document.getElementById('importBtn').addEventListener('click', () => {
        document.getElementById('importInput').click();
    });
    document.getElementById('importInput').addEventListener('change', handleImport);
    
    // النسخ الاحتياطي والاستعادة
    document.getElementById('backupBtn').addEventListener('click', handleBackup);
    document.getElementById('restoreBtn').addEventListener('click', handleRestore);
    
    // إغلاق النماذج بالضغط خارجها
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('trainerModal');
        const profileModal = document.getElementById('profileModal');
        const confirmModal = document.getElementById('confirmModal');
        
        if (event.target === modal) closeModal();
        if (event.target === profileModal) closeProfile();
        if (event.target === confirmModal) closeConfirmModal();
    });
    
    // حفظ قبل إغلاق الصفحة
    window.addEventListener('beforeunload', function(event) {
        // لا حاجة لفعل شيء لأننا نحفظ تلقائياً
    });
}

// ============================================
// عرض المدربين
// ============================================

function renderTrainers(page = 1) {
    currentPage = page;
    const trainersContainer = document.getElementById('trainersContainer');
    const pagination = document.getElementById('pagination');
    const paginationInfo = document.getElementById('paginationInfo');
    
    // حساب عدد الصفحات
    const totalPages = Math.max(1, Math.ceil(filteredTrainers.length / trainersPerPage));
    
    // حساب مؤشرات البداية والنهاية
    const startIndex = (page - 1) * trainersPerPage;
    const endIndex = startIndex + trainersPerPage;
    const pageTrainers = filteredTrainers.slice(startIndex, endIndex);
    
    // تفريغ الحاوية
    trainersContainer.innerHTML = '';
    
    // عرض المدربين
    if (pageTrainers.length === 0) {
        trainersContainer.innerHTML = `
            <div class="no-results">
                <i class="fas fa-user-slash"></i>
                <h3>لا توجد نتائج</h3>
                <p>لم يتم العثور على مدربين مطابقين لمعايير البحث</p>
                <button class="btn-add" id="addFirstTrainer">
                    <i class="fas fa-user-plus"></i> إضافة أول مدرب
                </button>
            </div>
        `;
        
        document.getElementById('addFirstTrainer')?.addEventListener('click', openAddForm);
    } else {
        pageTrainers.forEach(trainer => {
            const trainerCard = createTrainerCard(trainer);
            trainersContainer.appendChild(trainerCard);
        });
    }
    
    // عرض الترقيم
    renderPagination(totalPages);
    
    // تحديث معلومات الترقيم
    const from = filteredTrainers.length > 0 ? startIndex + 1 : 0;
    const to = Math.min(endIndex, filteredTrainers.length);
    paginationInfo.textContent = `عرض ${from}-${to} من ${filteredTrainers.length} مدرب`;
    
    // تحديث نتائج التصفية
    updateFilterResults();
}

// إنشاء بطاقة المدرب
function createTrainerCard(trainer) {
    const card = document.createElement('div');
    card.className = 'trainer-card';
    card.dataset.id = trainer.id;
    
    // تحديد أيقونة الجنس
    const genderIcon = trainer.gender === 'ذكر' ? 'fa-male' : 'fa-female';
    const genderClass = trainer.gender === 'ذكر' ? 'male' : 'female';
    
    // تنسيق التاريخ
    const createdDate = new Date(trainer.createdAt).toLocaleDateString('ar-EG');
    const updatedDate = new Date(trainer.updatedAt).toLocaleDateString('ar-EG');
    
    card.innerHTML = `
        <div class="trainer-id">${trainer.id}</div>
        <div class="trainer-header ${genderClass}-header">
            <div class="trainer-avatar">
                <i class="fas ${genderIcon}"></i>
            </div>
            <div class="trainer-info">
                <h4>${trainer.name}</h4>
                <p>${trainer.specialization}</p>
            </div>
        </div>
        <div class="trainer-details">
            <div class="detail-row">
                <span class="detail-label"><i class="fas fa-phone"></i> الهاتف</span>
                <span class="detail-value">${trainer.phone}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label"><i class="fas fa-envelope"></i> البريد</span>
                <span class="detail-value">${trainer.email}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label"><i class="fas fa-globe"></i> الجنسية</span>
                <span class="detail-value">${trainer.nationality}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label"><i class="fas fa-graduation-cap"></i> المؤهل</span>
                <span class="detail-value">${trainer.qualification}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label"><i class="fas fa-calendar"></i> تاريخ الإضافة</span>
                <span class="detail-value">${createdDate}</span>
            </div>
        </div>
        <div class="trainer-actions">
            <button class="btn-action btn-view" data-id="${trainer.id}">
                <i class="fas fa-eye"></i> عرض الملف
            </button>
            <button class="btn-action btn-edit" data-id="${trainer.id}">
                <i class="fas fa-edit"></i> تعديل
            </button>
            <button class="btn-action btn-delete" data-id="${trainer.id}">
                <i class="fas fa-trash"></i> حذف
            </button>
        </div>
    `;
    
    // إضافة مستمعي الأحداث للأزرار
    card.querySelector('.btn-view').addEventListener('click', () => viewTrainerProfile(trainer.id));
    card.querySelector('.btn-edit').addEventListener('click', () => editTrainer(trainer.id));
    card.querySelector('.btn-delete').addEventListener('click', () => confirmDeleteTrainer(trainer.id));
    
    return card;
}

// عرض الترقيم
function renderPagination(totalPages) {
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // زر الصفحة السابقة
    if (currentPage > 1) {
        paginationHTML += `<button class="page-btn" data-page="${currentPage - 1}"><i class="fas fa-chevron-right"></i></button>`;
    }
    
    // أرقام الصفحات
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            paginationHTML += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            paginationHTML += `<span class="page-dots">...</span>`;
        }
    }
    
    // زر الصفحة التالية
    if (currentPage < totalPages) {
        paginationHTML += `<button class="page-btn" data-page="${currentPage + 1}"><i class="fas fa-chevron-left"></i></button>`;
    }
    
    pagination.innerHTML = paginationHTML;
    
    // إضافة مستمعي الأحداث لأزرار الصفحات
    pagination.querySelectorAll('.page-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const page = parseInt(btn.dataset.page);
            renderTrainers(page);
        });
    });
}

// ============================================
// البحث والتصفية
// ============================================

function filterTrainers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const genderFilter = document.getElementById('genderFilter').value;
    const qualificationFilter = document.getElementById('qualificationFilter').value;
    const specializationFilter = document.getElementById('specializationFilter').value;
    
    filteredTrainers = trainers.filter(trainer => {
        // تطبيق البحث
        const matchesSearch = searchTerm === '' || 
            trainer.name.toLowerCase().includes(searchTerm) ||
            trainer.specialization.toLowerCase().includes(searchTerm) ||
            trainer.nationality.toLowerCase().includes(searchTerm) ||
            trainer.email.toLowerCase().includes(searchTerm) ||
            trainer.qualification.toLowerCase().includes(searchTerm) ||
            (trainer.details && trainer.details.toLowerCase().includes(searchTerm));
        
        // تطبيق التصفية حسب الجنس
        const matchesGender = !genderFilter || trainer.gender === genderFilter;
        
        // تطبيق التصفية حسب المؤهل
        const matchesQualification = !qualificationFilter || trainer.qualification === qualificationFilter;
        
        // تطبيق التصفية حسب التخصص
        const matchesSpecialization = !specializationFilter || trainer.specialization === specializationFilter;
        
        return matchesSearch && matchesGender && matchesQualification && matchesSpecialization;
    });
    
    // العودة للصفحة الأولى وعرض النتائج
    renderTrainers(1);
}

// تحديث نتائج التصفية
function updateFilterResults() {
    const filterResults = document.getElementById('filterResults');
    const searchTerm = document.getElementById('searchInput').value;
    const genderFilter = document.getElementById('genderFilter').value;
    const qualificationFilter = document.getElementById('qualificationFilter').value;
    const specializationFilter = document.getElementById('specializationFilter').value;
    
    let resultText = `عرض ${filteredTrainers.length} من أصل ${trainers.length} مدرب`;
    
    if (searchTerm || genderFilter || qualificationFilter || specializationFilter) {
        resultText += ' (مصفى)';
    }
    
    filterResults.textContent = resultText;
}

// إعادة تعيين التصفية
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('genderFilter').value = '';
    document.getElementById('qualificationFilter').value = '';
    document.getElementById('specializationFilter').value = '';
    
    filteredTrainers = [...trainers];
    renderTrainers(1);
}

// ============================================
// إدارة المدربين (إضافة/تعديل/حذف)
// ============================================

// فتح نموذج إضافة مدرب
function openAddForm() {
    isEditing = false;
    currentEditId = null;
    
    document.getElementById('modalTitle').textContent = 'إضافة مدرب جديد';
    document.getElementById('trainerForm').reset();
    document.getElementById('trainerId').value = '';
    
    // تعيين القيم الافتراضية
    document.getElementById('nationality').value = 'مصري';
    document.getElementById('gender').value = 'ذكر';
    document.getElementById('qualification').value = 'بكالوريوس';
    document.getElementById('specialization').value = 'تكنولوجيا المعلومات';
    
    document.getElementById('trainerModal').style.display = 'flex';
    document.getElementById('name').focus();
}

// فتح نموذج تعديل مدرب
function editTrainer(id) {
    const trainer = trainers.find(t => t.id === id);
    if (!trainer) {
        showNotification('لم يتم العثور على المدرب', 'error');
        return;
    }
    
    isEditing = true;
    currentEditId = id;
    
    document.getElementById('modalTitle').textContent = 'تعديل بيانات المدرب';
    document.getElementById('trainerId').value = trainer.id;
    document.getElementById('name').value = trainer.name;
    document.getElementById('phone').value = trainer.phone;
    document.getElementById('email').value = trainer.email;
    document.getElementById('nationality').value = trainer.nationality;
    document.getElementById('gender').value = trainer.gender;
    document.getElementById('qualification').value = trainer.qualification;
    document.getElementById('specialization').value = trainer.specialization;
    document.getElementById('details').value = trainer.details || '';
    
    document.getElementById('trainerModal').style.display = 'flex';
    document.getElementById('name').focus();
}

// حفظ المدرب (إضافة/تعديل)
function saveTrainer(e) {
    e.preventDefault();
    
    // التحقق من صحة البيانات
    if (!validateTrainerForm()) {
        return;
    }
    
    const id = isEditing ? currentEditId : generateId();
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const nationality = document.getElementById('nationality').value.trim();
    const gender = document.getElementById('gender').value;
    const qualification = document.getElementById('qualification').value;
    const specialization = document.getElementById('specialization').value.trim();
    const details = document.getElementById('details').value.trim();
    
    const now = new Date().toISOString();
    
    const trainer = {
        id,
        name,
        phone,
        email,
        nationality,
        gender,
        qualification,
        specialization,
        details,
        updatedAt: now
    };
    
    if (isEditing) {
        // تحديث المدرب الموجود
        const index = trainers.findIndex(t => t.id === id);
        if (index !== -1) {
            trainer.createdAt = trainers[index].createdAt || now;
            trainers[index] = trainer;
        }
    } else {
        // إضافة مدرب جديد
        trainer.createdAt = now;
        trainers.push(trainer);
    }
    
    // حفظ التغييرات في LocalStorage
    if (saveTrainersToStorage()) {
        // إنشاء نسخة احتياطية
        createBackup();
        
        // إعادة التصفية والعرض
        filterTrainers();
        closeModal();
        
        // إظهار رسالة نجاح
        showNotification(isEditing ? 'تم تحديث بيانات المدرب بنجاح!' : 'تم إضافة المدرب بنجاح!', 'success');
    }
}

// التحقق من صحة نموذج المدرب
function validateTrainerForm() {
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const nationality = document.getElementById('nationality').value.trim();
    const gender = document.getElementById('gender').value;
    const qualification = document.getElementById('qualification').value;
    const specialization = document.getElementById('specialization').value.trim();
    
    if (!name || name.length < 3) {
        showNotification('الاسم يجب أن يكون 3 أحرف على الأقل', 'error');
        document.getElementById('name').focus();
        return false;
    }
    
    if (!phone || !/^[0-9]{10,15}$/.test(phone)) {
        showNotification('رقم الهاتف يجب أن يكون بين 10 و15 رقم', 'error');
        document.getElementById('phone').focus();
        return false;
    }
    
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showNotification('البريد الإلكتروني غير صحيح', 'error');
        document.getElementById('email').focus();
        return false;
    }
    
    if (!nationality) {
        showNotification('الجنسية مطلوبة', 'error');
        document.getElementById('nationality').focus();
        return false;
    }
    
    if (!gender) {
        showNotification('الجنس مطلوب', 'error');
        document.getElementById('gender').focus();
        return false;
    }
    
    if (!qualification) {
        showNotification('المؤهل العلمي مطلوب', 'error');
        document.getElementById('qualification').focus();
        return false;
    }
    
    if (!specialization) {
        showNotification('التخصص مطلوب', 'error');
        document.getElementById('specialization').focus();
        return false;
    }
    
    return true;
}

// إنشاء معرف فريد
function generateId() {
    return trainers.length > 0 ? Math.max(...trainers.map(t => t.id)) + 1 : 1;
}

// عرض الملف الشخصي الكامل
function viewTrainerProfile(id) {
    const trainer = trainers.find(t => t.id === id);
    if (!trainer) {
        showNotification('لم يتم العثور على المدرب', 'error');
        return;
    }
    
    const genderIcon = trainer.gender === 'ذكر' ? 'fa-male' : 'fa-female';
    const genderText = trainer.gender === 'ذكر' ? 'ذكر' : 'أنثى';
    const createdDate = new Date(trainer.createdAt).toLocaleDateString('ar-EG');
    const updatedDate = new Date(trainer.updatedAt).toLocaleDateString('ar-EG');
    
    document.getElementById('profileName').textContent = `الملف الشخصي: ${trainer.name}`;
    
    document.getElementById('profileContent').innerHTML = `
        <div class="profile-header">
            <div class="profile-avatar">
                <i class="fas ${genderIcon}"></i>
            </div>
            <div class="profile-title">
                <h2>${trainer.name}</h2>
                <p>${trainer.specialization} | ${trainer.qualification}</p>
            </div>
        </div>
        
        <div class="profile-details">
            <div class="profile-detail">
                <h4><i class="fas fa-phone"></i> رقم الهاتف</h4>
                <p>${trainer.phone}</p>
            </div>
            <div class="profile-detail">
                <h4><i class="fas fa-envelope"></i> البريد الإلكتروني</h4>
                <p>${trainer.email}</p>
            </div>
            <div class="profile-detail">
                <h4><i class="fas fa-globe"></i> الجنسية</h4>
                <p>${trainer.nationality}</p>
            </div>
            <div class="profile-detail">
                <h4><i class="fas fa-venus-mars"></i> الجنس</h4>
                <p>${genderText}</p>
            </div>
            <div class="profile-detail">
                <h4><i class="fas fa-graduation-cap"></i> المؤهل العلمي</h4>
                <p>${trainer.qualification}</p>
            </div>
            <div class="profile-detail">
                <h4><i class="fas fa-briefcase"></i> التخصص</h4>
                <p>${trainer.specialization}</p>
            </div>
            <div class="profile-detail">
                <h4><i class="fas fa-calendar-plus"></i> تاريخ الإضافة</h4>
                <p>${createdDate}</p>
            </div>
            <div class="profile-detail">
                <h4><i class="fas fa-calendar-check"></i> آخر تحديث</h4>
                <p>${updatedDate}</p>
            </div>
        </div>
        
        <div class="profile-full-details">
            <h3><i class="fas fa-info-circle"></i> التفاصيل الكاملة</h3>
            <p>${trainer.details || 'لا توجد تفاصيل إضافية.'}</p>
        </div>
    `;
    
    document.getElementById('profileModal').style.display = 'flex';
}

// تأكيد حذف المدرب
function confirmDeleteTrainer(id) {
    const trainer = trainers.find(t => t.id === id);
    if (!trainer) return;
    
    deleteCandidateId = id;
    document.getElementById('confirmMessage').textContent = `هل أنت متأكد من حذف المدرب "${trainer.name}"؟ هذا الإجراء لا يمكن التراجع عنه.`;
    document.getElementById('confirmModal').style.display = 'flex';
}

// تنفيذ الحذف
function confirmDelete() {
    if (!deleteCandidateId) return;
    
    const index = trainers.findIndex(t => t.id === deleteCandidateId);
    if (index !== -1) {
        const deletedName = trainers[index].name;
        trainers.splice(index, 1);
        
        // حفظ التغييرات في LocalStorage
        if (saveTrainersToStorage()) {
            // إنشاء نسخة احتياطية
            createBackup();
            
            filterTrainers();
            showNotification(`تم حذف المدرب "${deletedName}" بنجاح!`, 'success');
        }
    }
    
    closeConfirmModal();
    deleteCandidateId = null;
}

// ============================================
// الإحصائيات
// ============================================

function updateStats() {
    const total = trainers.length;
    const male = trainers.filter(t => t.gender === 'ذكر').length;
    const female = trainers.filter(t => t.gender === 'أنثى').length;
    const phd = trainers.filter(t => t.qualification === 'دكتوراه').length;
    
    // تحديث الرأس
    document.getElementById('totalTrainers').textContent = total;
    document.getElementById('maleTrainers').textContent = male;
    document.getElementById('femaleTrainers').textContent = female;
    
    // تحديث قسم الإحصائيات
    document.getElementById('statTotal').textContent = total;
    document.getElementById('statMale').textContent = male;
    document.getElementById('statFemale').textContent = female;
    document.getElementById('statPhd').textContent = phd;
}

// ============================================
// استيراد وتصدير البيانات
// ============================================

// تصدير البيانات
function exportTrainersData() {
    try {
        const exportData = {
            trainers: trainers,
            exportDate: new Date().toISOString(),
            count: trainers.length,
            system: 'أكاديمية هاير للابتكار',
            version: '2.0'
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `haier_academy_trainers_${new Date().toISOString().slice(0,10)}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        
        showNotification(`تم تصدير ${trainers.length} مدرب بنجاح!`, 'success');
        return true;
    } catch (error) {
        console.error('خطأ في تصدير البيانات:', error);
        showNotification('حدث خطأ في تصدير البيانات', 'error');
        return false;
    }
}

// استيراد البيانات
function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            
            if (!importedData.trainers || !Array.isArray(importedData.trainers)) {
                showNotification('صيغة الملف غير صحيحة!', 'error');
                return;
            }
            
            if (confirm(`هل تريد استيراد ${importedData.trainers.length} مدرب؟ سيتم دمجهم مع المدربين الحاليين.`)) {
                // حفظ المعرفات الحالية لتجنب التكرار
                const existingIds = new Set(trainers.map(t => t.id));
                let maxId = Math.max(...existingIds);
                
                // إضافة المدربين المستوردين مع معرفات جديدة
                importedData.trainers.forEach(trainer => {
                    // إنشاء معرف جديد إذا كان المعرف موجوداً
                    if (existingIds.has(trainer.id)) {
                        maxId++;
                        trainer.id = maxId;
                        existingIds.add(maxId);
                    }
                    
                    // إضافة تواريخ جديدة
                    trainer.createdAt = trainer.createdAt || new Date().toISOString();
                    trainer.updatedAt = new Date().toISOString();
                    
                    trainers.push(trainer);
                });
                
                // حفظ البيانات
                if (saveTrainersToStorage()) {
                    // إنشاء نسخة احتياطية
                    createBackup();
                    
                    // إعادة التصفية والعرض
                    filterTrainers();
                    
                    showNotification(`تم استيراد ${importedData.trainers.length} مدرب بنجاح!`, 'success');
                }
            }
        } catch (error) {
            console.error('خطأ في استيراد البيانات:', error);
            showNotification('حدث خطأ في قراءة الملف! تأكد من صحة صيغة الملف.', 'error');
        }
    };
    
    reader.readAsText(file);
    event.target.value = ''; // إعادة تعيين قيمة المدخل
}

// النسخ الاحتياطي
function handleBackup() {
    if (createBackup()) {
        showNotification('تم إنشاء نسخة احتياطية بنجاح!', 'success');
    } else {
        showNotification('حدث خطأ في إنشاء النسخة الاحتياطية', 'error');
    }
}

// الاستعادة
function handleRestore() {
    if (confirm('هل تريد استعادة النسخة الاحتياطية؟ سيتم استبدال جميع البيانات الحالية.')) {
        if (restoreBackup()) {
            renderTrainers();
        }
    }
}

// ============================================
// إدارة الواجهة
// ============================================

// إغلاق النماذج
function closeModal() {
    document.getElementById('trainerModal').style.display = 'none';
}

function closeProfile() {
    document.getElementById('profileModal').style.display = 'none';
}

function closeConfirmModal() {
    document.getElementById('confirmModal').style.display = 'none';
    deleteCandidateId = null;
}

// تبديل الوضع الليلي/النهاري
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const themeIcon = document.querySelector('#themeToggle i');
    const isDark = document.body.classList.contains('dark-theme');
    
    themeIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    
    // حفظ التفضيل في التخزين المحلي
    localStorage.setItem('haier_theme', isDark ? 'dark' : 'light');
    
    showNotification(`تم التبديل إلى الوضع ${isDark ? 'الليلي' : 'النهاري'}`, 'info');
}

// تحميل تفضيلات الوضع من التخزين المحلي
function loadThemePreference() {
    const savedTheme = localStorage.getItem('haier_theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        const themeIcon = document.querySelector('#themeToggle i');
        themeIcon.className = 'fas fa-sun';
    }
}

// ============================================
// الإشعارات
// ============================================

function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'flex';
    
    // إضافة أيقونة حسب نوع الإشعار
    const icon = {
        'success': 'fas fa-check-circle',
        'error': 'fas fa-exclamation-circle',
        'warning': 'fas fa-exclamation-triangle',
        'info': 'fas fa-info-circle'
    }[type];
    
    notification.innerHTML = `<i class="${icon}"></i> ${message}`;
    
    // إخفاء الإشعار بعد 3 ثوانٍ
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

function showAutoSaveNotification() {
    // إظهار إشعار صغير للحفظ التلقائي (يمكن تفعيله إذا أردت)
    // showNotification('تم الحفظ التلقائي', 'success');
}

// ============================================
// تهيئة إضافية
// ============================================

// تحميل تفضيلات الوضع عند التحميل
loadThemePreference();

// اختبار النظام
console.log('🚀 نظام إدارة مدربين أكاديمية هاير للابتكار - الإصدار 2.0');
console.log('✅ التخزين المحلي مفعل');
console.log('✅ الحفظ التلقائي مفعل');
console.log('✅ النسخ الاحتياطي مفعل');
console.log(`📊 عدد المدربين: ${trainers.length}`);