// Dark Mode and Language Translation System

// ============================================
// DARK MODE FUNCTIONALITY
// ============================================

function initDarkMode() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    // Apply saved theme
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    
    // Toggle theme on button click
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }
}

function updateThemeIcon(theme) {
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
        themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

// ============================================
// LANGUAGE TRANSLATION SYSTEM
// ============================================

const translations = {
    en: {
        // Navigation
        'nav.home': 'Home',
        'nav.viewTutors': 'View Tutors',
        'nav.browseTutors': 'Browse Tutors',
        'nav.bookAppointment': 'Book Appointment',
        'nav.myAppointments': 'My Appointments',
        'nav.viewRequests': 'View Requests',
        'nav.mySchedule': 'My Schedule',
        'nav.updateAvailability': 'Update Availability',
        'nav.login': 'Login',
        'nav.signUp': 'Sign Up',
        'nav.logout': 'Logout',
        
        // Homepage
        'home.welcome': 'Welcome to Skooli',
        'home.title': 'Your gateway to personalized online learning.',
        'home.subtitle': 'Connect with expert tutors, schedule sessions, and track your progress. Join thousands of students and educators in our learning community.',
        'home.expertTutors': 'Expert Tutors',
        'home.students': 'Students',
        'home.sessions': 'Sessions',
        'home.featuredTutors': 'Featured Expert Tutors',
        'home.featuredDesc': 'Meet our highly-rated tutors trusted by thousands of students.',
        'home.viewAllTutors': 'View All Tutors',
        'home.testimonials': 'What Students Say',
        'home.testimonialsTitle': 'Success Stories from Our Community',
        'home.testimonialsDesc': 'Hear from students who have achieved their learning goals with Skooli.',
        'home.forStudents': 'For Students',
        'home.forStudentsTitle': 'Find the perfect tutor for your learning journey.',
        'home.forStudentsDesc': 'Browse expert tutors, book sessions, and track your progress all in one place.',
        'home.forTutors': 'For Tutors',
        'home.forTutorsTitle': 'Share your expertise and grow your teaching practice.',
        'home.forTutorsDesc': 'Manage appointments, set your schedule, and help students achieve their goals.',
        
        // Dashboard
        'dashboard.welcome': 'Welcome back',
        'dashboard.studentTitle': 'Student Dashboard',
        'dashboard.tutorTitle': 'Tutor Dashboard',
        'dashboard.totalEarnings': 'Total Earnings',
        'dashboard.totalSessions': 'Total Sessions',
        'dashboard.pendingRequests': 'Pending Requests',
        'dashboard.upcomingSessions': 'Upcoming Sessions',
        'dashboard.completed': 'Completed',
        'dashboard.pending': 'Pending',
        'dashboard.recentActivity': 'Recent Activity',
        'dashboard.quickActions': 'Quick Actions',
        'dashboard.quickActionsDesc': 'Get started with these essential features',
        
        // Common
        'common.loading': 'Loading...',
        'common.save': 'Save',
        'common.cancel': 'Cancel',
        'common.delete': 'Delete',
        'common.edit': 'Edit',
        'common.view': 'View',
        'common.submit': 'Submit',
        'common.close': 'Close',
        'common.confirm': 'Confirm',
        'common.yes': 'Yes',
        'common.no': 'No',
    },
    tl: {
        // Navigation
        'nav.home': 'Home',
        'nav.viewTutors': 'Tingnan ang mga Tutor',
        'nav.browseTutors': 'Mag-browse ng mga Tutor',
        'nav.bookAppointment': 'Mag-book ng Appointment',
        'nav.myAppointments': 'Aking mga Appointment',
        'nav.viewRequests': 'Tingnan ang mga Request',
        'nav.mySchedule': 'Aking Schedule',
        'nav.updateAvailability': 'I-update ang Availability',
        'nav.login': 'Mag-login',
        'nav.signUp': 'Mag-sign Up',
        'nav.logout': 'Mag-logout',
        
        // Homepage
        'home.welcome': 'Maligayang pagdating sa Skooli',
        'home.title': 'Ang iyong daan sa personalized na online learning.',
        'home.subtitle': 'Makipag-ugnayan sa mga ekspertong tutor, mag-schedule ng mga session, at subaybayan ang iyong pag-unlad. Sumali sa libu-libong estudyante at mga guro sa aming learning community.',
        'home.expertTutors': 'Mga Ekspertong Tutor',
        'home.students': 'Mga Estudyante',
        'home.sessions': 'Mga Session',
        'home.featuredTutors': 'Mga Featured na Ekspertong Tutor',
        'home.featuredDesc': 'Kilalanin ang aming mga highly-rated na tutor na pinagkakatiwalaan ng libu-libong estudyante.',
        'home.viewAllTutors': 'Tingnan ang Lahat ng Tutor',
        'home.testimonials': 'Ano ang Sinasabi ng mga Estudyante',
        'home.testimonialsTitle': 'Mga Success Story mula sa aming Community',
        'home.testimonialsDesc': 'Makinig sa mga estudyante na nakamit ang kanilang learning goals sa Skooli.',
        'home.forStudents': 'Para sa mga Estudyante',
        'home.forStudentsTitle': 'Hanapin ang perpektong tutor para sa iyong learning journey.',
        'home.forStudentsDesc': 'Mag-browse ng mga ekspertong tutor, mag-book ng mga session, at subaybayan ang iyong pag-unlad sa isang lugar lang.',
        'home.forTutors': 'Para sa mga Tutor',
        'home.forTutorsTitle': 'Ibahagi ang iyong expertise at palakihin ang iyong teaching practice.',
        'home.forTutorsDesc': 'Pamahalaan ang mga appointment, itakda ang iyong schedule, at tulungan ang mga estudyante na makamit ang kanilang mga layunin.',
        
        // Dashboard
        'dashboard.welcome': 'Maligayang pagbabalik',
        'dashboard.studentTitle': 'Student Dashboard',
        'dashboard.tutorTitle': 'Tutor Dashboard',
        'dashboard.totalEarnings': 'Kabuuang Kita',
        'dashboard.totalSessions': 'Kabuuang Session',
        'dashboard.pendingRequests': 'Mga Pending na Request',
        'dashboard.upcomingSessions': 'Mga Upcoming na Session',
        'dashboard.completed': 'Natapos',
        'dashboard.pending': 'Pending',
        'dashboard.recentActivity': 'Kamakailang Aktibidad',
        'dashboard.quickActions': 'Quick Actions',
        'dashboard.quickActionsDesc': 'Simulan sa mga essential na feature na ito',
        
        // Common
        'common.loading': 'Naglo-load...',
        'common.save': 'I-save',
        'common.cancel': 'Kanselahin',
        'common.delete': 'Tanggalin',
        'common.edit': 'I-edit',
        'common.view': 'Tingnan',
        'common.submit': 'I-submit',
        'common.close': 'Isara',
        'common.confirm': 'Kumpirmahin',
        'common.yes': 'Oo',
        'common.no': 'Hindi',
    }
};

let currentLanguage = localStorage.getItem('language') || 'en';

function setLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('language', lang);
    translatePage();
    updateLanguageSelector();
}

function translatePage() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(element => {
        const key = element.getAttribute('data-i18n');
        const translation = translations[currentLanguage][key];
        if (translation) {
            if (element.tagName === 'INPUT' && element.type === 'submit') {
                element.value = translation;
            } else {
                element.textContent = translation;
            }
        }
    });
}

function updateLanguageSelector() {
    const languageSelect = document.getElementById('languageSelect');
    if (languageSelect) {
        languageSelect.value = currentLanguage;
    }
}

function initLanguage() {
    const languageSelect = document.getElementById('languageSelect');
    
    // Set initial language
    updateLanguageSelector();
    translatePage();
    
    // Handle language change
    if (languageSelect) {
        languageSelect.addEventListener('change', (e) => {
            setLanguage(e.target.value);
        });
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initDarkMode();
    initLanguage();
});

// Export functions for use in other scripts
window.initDarkMode = initDarkMode;
window.initLanguage = initLanguage;
window.setLanguage = setLanguage;
window.translatePage = translatePage;
window.currentLanguage = () => currentLanguage;
window.t = (key) => translations[currentLanguage][key] || key;

