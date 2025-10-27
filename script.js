// Array de cursos vacío - se puede poblar dinámicamente
const coursesData = [];

// Estado de la aplicación
let currentUser = null;
let userProgress = {
    coursesCompleted: 0,
    hoursLearned: 0,
    achievements: 0,
    level: "Principiante"
};

// Elementos del DOM
const elements = {
    loginBtn: document.getElementById('loginBtn'),
    registerBtn: document.getElementById('registerBtn'),
    loginModal: document.getElementById('loginModal'),
    registerModal: document.getElementById('registerModal'),
    loginForm: document.getElementById('loginForm'),
    registerForm: document.getElementById('registerForm'),
    coursesGrid: document.getElementById('coursesGrid'),
    filterBtns: document.querySelectorAll('.filter-btn'),
    userName: document.getElementById('userName'),
    userEmail: document.getElementById('userEmail'),
    userLevel: document.getElementById('userLevel'),
    coursesCompleted: document.getElementById('coursesCompleted'),
    hoursLearned: document.getElementById('hoursLearned'),
    achievements: document.getElementById('achievements'),
    learningStyle: document.getElementById('learningStyle'),
    difficulty: document.getElementById('difficulty'),
    dailyGoal: document.getElementById('dailyGoal'),
    startLearningBtn: document.getElementById('startLearningBtn'),
    exploreBtn: document.getElementById('exploreBtn')
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadCourses();
    updateProgressStats();
    loadUserProfile();
});

function initializeApp() {
    // Verificar si hay un usuario logueado
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUserInterface();
    }
    
    // Cargar progreso guardado
    const savedProgress = localStorage.getItem('userProgress');
    if (savedProgress) {
        userProgress = JSON.parse(savedProgress);
    }
}

function setupEventListeners() {
    // Modales
    elements.loginBtn.addEventListener('click', () => openModal('loginModal'));
    elements.registerBtn.addEventListener('click', () => openModal('registerModal'));
    
    // Cerrar modales
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', closeModal);
    });
    
    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal();
        }
    });
    
    // Formularios
    elements.loginForm.addEventListener('submit', handleLogin);
    elements.registerForm.addEventListener('submit', handleRegister);
    
    // Filtros de cursos
    elements.filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const category = e.target.dataset.category;
            filterCourses(category);
            updateFilterButtons(e.target);
        });
    });
    
    // Botones principales
    elements.startLearningBtn.addEventListener('click', () => {
        if (currentUser) {
            scrollToSection('cursos');
        } else {
            openModal('registerModal');
        }
    });
    
    elements.exploreBtn.addEventListener('click', () => scrollToSection('cursos'));
    
    // Configuración de perfil
    elements.learningStyle.addEventListener('change', saveUserSettings);
    elements.difficulty.addEventListener('change', saveUserSettings);
    elements.dailyGoal.addEventListener('change', saveUserSettings);
    
    // Navegación suave
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
    document.body.style.overflow = 'auto';
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Simulación de login (en una app real, esto sería una llamada a API)
    if (email && password) {
        currentUser = {
            name: email.split('@')[0],
            email: email,
            joinDate: new Date().toISOString()
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUserInterface();
        closeModal();
        showNotification('¡Bienvenido de nuevo!', 'success');
    } else {
        showNotification('Por favor completa todos los campos', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    if (name && email && password) {
        currentUser = {
            name: name,
            email: email,
            joinDate: new Date().toISOString()
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUserInterface();
        closeModal();
        showNotification('¡Registro exitoso! Bienvenido a EduLearn', 'success');
    } else {
        showNotification('Por favor completa todos los campos', 'error');
    }
}

function updateUserInterface() {
    if (currentUser) {
        elements.loginBtn.style.display = 'none';
        elements.registerBtn.style.display = 'none';
        
        // Crear botón de logout
        const logoutBtn = document.createElement('button');
        logoutBtn.textContent = 'Cerrar Sesión';
        logoutBtn.className = 'btn-login';
        logoutBtn.addEventListener('click', logout);
        document.querySelector('.nav-actions').appendChild(logoutBtn);
        
        // Actualizar información del usuario
        elements.userName.textContent = currentUser.name;
        elements.userEmail.textContent = currentUser.email;
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    location.reload();
}

function loadCourses() {
    elements.coursesGrid.innerHTML = '';
    
    coursesData.forEach(course => {
        const courseCard = createCourseCard(course);
        elements.coursesGrid.appendChild(courseCard);
    });
}

function createCourseCard(course) {
    const card = document.createElement('div');
    card.className = 'course-card';
    card.dataset.category = course.category;
    
    const progressPercentage = course.progress;
    const progressBar = progressPercentage > 0 ? 
        `<div class="course-progress">
            <div class="progress-bar" style="width: ${progressPercentage}%"></div>
        </div>` : '';
    
    card.innerHTML = `
        <div class="course-image">
            <i class="${course.icon}"></i>
            <div class="course-level">${course.level}</div>
        </div>
        <div class="course-content">
            <h3 class="course-title">${course.title}</h3>
            <p class="course-description">${course.description}</p>
            <div class="course-meta">
                <span class="course-duration">${course.duration}</span>
                <span class="course-progress-text">${progressPercentage}% completado</span>
            </div>
            ${progressBar}
            <button class="course-btn" onclick="startCourse(${course.id})">
                ${progressPercentage > 0 ? 'Continuar Curso' : 'Comenzar Curso'}
            </button>
        </div>
    `;
    
    return card;
}

function filterCourses(category) {
    const courseCards = document.querySelectorAll('.course-card');
    
    courseCards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
            card.style.animation = 'fadeInUp 0.6s ease-out';
        } else {
            card.style.display = 'none';
        }
    });
}

function updateFilterButtons(activeBtn) {
    elements.filterBtns.forEach(btn => {
        btn.classList.remove('active');
    });
    activeBtn.classList.add('active');
}

function startCourse(courseId) {
    if (!currentUser) {
        openModal('registerModal');
        return;
    }
    
    const course = coursesData.find(c => c.id === courseId);
    if (course) {
        showNotification(`Iniciando curso: ${course.title}`, 'success');
        
        // Simular progreso del curso
        setTimeout(() => {
            course.progress = Math.min(course.progress + 10, 100);
            loadCourses();
            updateProgressStats();
        }, 2000);
    }
}

function updateProgressStats() {
    // Calcular estadísticas basadas en cursos completados
    const completedCourses = coursesData.filter(course => course.progress === 100).length;
    const totalHours = coursesData.reduce((total, course) => {
        const hours = parseInt(course.duration.split(' ')[0]);
        return total + (hours * course.progress / 100);
    }, 0);
    
    userProgress.coursesCompleted = completedCourses;
    userProgress.hoursLearned = Math.round(totalHours);
    userProgress.achievements = completedCourses * 2; // 2 logros por curso completado
    
    // Actualizar nivel basado en cursos completados
    if (completedCourses >= 5) {
        userProgress.level = "Experto";
    } else if (completedCourses >= 3) {
        userProgress.level = "Intermedio";
    } else {
        userProgress.level = "Principiante";
    }
    
    // Actualizar UI
    elements.coursesCompleted.textContent = userProgress.coursesCompleted;
    elements.hoursLearned.textContent = userProgress.hoursLearned;
    elements.achievements.textContent = userProgress.achievements;
    elements.userLevel.textContent = userProgress.level;
    
    // Guardar progreso
    localStorage.setItem('userProgress', JSON.stringify(userProgress));
    
    // Actualizar gráfico de progreso
    updateProgressChart();
}

function updateProgressChart() {
    const canvas = document.getElementById('progressChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width = 300;
    const height = canvas.height = 200;
    
    // Limpiar canvas
    ctx.clearRect(0, 0, width, height);
    
    // Datos del gráfico
    const data = [
        { label: 'Completados', value: userProgress.coursesCompleted, color: '#10b981' },
        { label: 'En Progreso', value: coursesData.filter(c => c.progress > 0 && c.progress < 100).length, color: '#f59e0b' },
        { label: 'No Iniciados', value: coursesData.filter(c => c.progress === 0).length, color: '#6b7280' }
    ];
    
    // Dibujar gráfico de barras
    const barWidth = width / data.length * 0.8;
    const barSpacing = width / data.length * 0.2;
    const maxValue = Math.max(...data.map(d => d.value));
    
    data.forEach((item, index) => {
        const barHeight = (item.value / maxValue) * height * 0.8;
        const x = index * (barWidth + barSpacing) + barSpacing / 2;
        const y = height - barHeight - 20;
        
        // Dibujar barra
        ctx.fillStyle = item.color;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Dibujar etiqueta
        ctx.fillStyle = '#374151';
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, x + barWidth / 2, height - 5);
        
        // Dibujar valor
        ctx.fillText(item.value.toString(), x + barWidth / 2, y - 5);
    });
}

function loadUserProfile() {
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        elements.learningStyle.value = settings.learningStyle || 'visual';
        elements.difficulty.value = settings.difficulty || 'beginner';
        elements.dailyGoal.value = settings.dailyGoal || 30;
    }
}

function saveUserSettings() {
    const settings = {
        learningStyle: elements.learningStyle.value,
        difficulty: elements.difficulty.value,
        dailyGoal: elements.dailyGoal.value
    };
    
    localStorage.setItem('userSettings', JSON.stringify(settings));
    showNotification('Configuración guardada', 'success');
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const headerHeight = document.querySelector('.header').offsetHeight;
        const sectionTop = section.offsetTop - headerHeight;
        
        window.scrollTo({
            top: sectionTop,
            behavior: 'smooth'
        });
    }
}

function showNotification(message, type = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Estilos de la notificación
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#6366f1'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
        z-index: 3000;
        font-weight: 500;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Animaciones CSS adicionales
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Funciones adicionales para funcionalidades avanzadas
function simulateLearningSession() {
    if (!currentUser) return;
    
    const sessionDuration = Math.floor(Math.random() * 60) + 15; // 15-75 minutos
    const coursesInProgress = coursesData.filter(c => c.progress > 0 && c.progress < 100);
    
    if (coursesInProgress.length > 0) {
        const randomCourse = coursesInProgress[Math.floor(Math.random() * coursesInProgress.length)];
        const progressIncrease = Math.floor(Math.random() * 15) + 5; // 5-20%
        
        randomCourse.progress = Math.min(randomCourse.progress + progressIncrease, 100);
        
        showNotification(`¡Sesión completada! Progreso en ${randomCourse.title}: +${progressIncrease}%`, 'success');
        
        loadCourses();
        updateProgressStats();
    }
}

// Simular sesión de aprendizaje cada 30 segundos (para demo)
setInterval(simulateLearningSession, 30000);

// Funciones de utilidad
function formatDate(date) {
    return new Date(date).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function calculateLearningStreak() {
    // Simulación de racha de aprendizaje
    return Math.floor(Math.random() * 30) + 1;
}

// Exportar funciones para uso global
window.startCourse = startCourse;
window.scrollToSection = scrollToSection;
