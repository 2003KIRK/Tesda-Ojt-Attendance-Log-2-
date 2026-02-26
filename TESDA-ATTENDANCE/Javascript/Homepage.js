// ==================== ULTRA DEBUG VERSION ====================
console.log('🔥 HOMEPAGE.JS STARTED');
console.log('Current URL:', window.location.href);

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM fully loaded');
    
    // Check all critical elements
    debugElements();
    
    // Check if user is logged in
    checkLoginStatus();
    
    // Load dashboard data
    loadDashboardData();
    
    // Initialize language toggle
    initLanguageToggle();
    
    // Start live time update
    startLiveTime();
    
    // Set up navigation
    setupNavigation();
});

// ==================== DEBUG ELEMENTS ====================
function debugElements() {
    console.log('--- DEBUGGING ELEMENTS ---');
    
    // Check sidebar
    const sidebar = document.querySelector('.sidebar');
    console.log('Sidebar exists:', !!sidebar);
    
    if (sidebar) {
        const sidebarItems = document.querySelectorAll('.sidebar li');
        console.log('Sidebar items count:', sidebarItems.length);
        
        sidebarItems.forEach((item, i) => {
            console.log(`Item ${i}:`, {
                text: item.textContent.trim(),
                page: item.getAttribute('data-page'),
                class: item.className
            });
        });
    }
    
    // Check content sections
    const sections = ['home-content', 'schedule-content', 'profile-content', 
                      'attendance-content', 'requirements-content', 'supervisor-content'];
    
    sections.forEach(id => {
        const el = document.getElementById(id);
        console.log(`${id} exists:`, !!el);
        if (el) {
            console.log(`${id} display:`, window.getComputedStyle(el).display);
        }
    });
    
    console.log('------------------------');
}

// ==================== SETUP NAVIGATION ====================
function setupNavigation() {
    console.log('Setting up navigation...');
    
    // Use event delegation on the entire sidebar
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) {
        console.error('❌ Sidebar not found!');
        return;
    }
    
    sidebar.addEventListener('click', function(e) {
        const li = e.target.closest('li');
        if (!li) return;
        
        e.preventDefault();
        const page = li.getAttribute('data-page');
        console.log('👆 CLICKED:', page, 'from element:', li.textContent.trim());
        
        if (page) {
            navigateTo(page);
        } else {
            console.error('No data-page attribute on clicked item');
        }
    });
    
    console.log('✅ Navigation setup complete');
}

// ==================== LOGIN CHECK ====================
function checkLoginStatus() {
    console.log('Checking login status...');
    
    // Get username from URL
    const urlParams = new URLSearchParams(window.location.search);
    const username = urlParams.get('username');
    console.log('Username from URL:', username);
    
    if (!username) {
        console.log('No username in URL, checking session...');
        
        // Try both possible session files
        const sessionUrls = [
            '/TESDA-ATTENDANCE/php/get_session.php',
            '/TESDA-ATTENDANCE/php/check_session.php'
        ];
        
        let tried = 0;
        
        function tryNextSession() {
            if (tried >= sessionUrls.length) {
                console.error('All session checks failed, redirecting to login');
                window.location.href = '/TESDA-ATTENDANCE/html/IDLE_home.html';
                return;
            }
            
            const url = sessionUrls[tried];
            console.log(`Trying session check at: ${url}`);
            
            fetch(url)
                .then(response => {
                    console.log(`Response from ${url}:`, response.status);
                    return response.json();
                })
                .then(data => {
                    console.log(`Data from ${url}:`, data);
                    if (data.logged_in) {
                        console.log('✅ Logged in as:', data.full_name);
                        updateUsernameDisplays(data.full_name);
                    } else {
                        console.log('Not logged in, trying next...');
                        tried++;
                        tryNextSession();
                    }
                })
                .catch(error => {
                    console.error(`Error with ${url}:`, error);
                    tried++;
                    tryNextSession();
                });
        }
        
        tryNextSession();
    } else {
        console.log('Using username from URL:', username);
        updateUsernameDisplays(username);
    }
}

// ==================== NAVIGATION ====================
function navigateTo(page) {
    console.log(`🚀 NAVIGATE TO: ${page}`);
    
    // Update active state in sidebar
    document.querySelectorAll('.sidebar li').forEach(item => {
        item.classList.remove('active');
    });
    
    const activeItems = document.querySelectorAll(`[data-page="${page}"]`);
    console.log(`Found ${activeItems.length} items with data-page="${page}"`);
    
    activeItems.forEach(item => {
        item.classList.add('active');
    });
    
    // Hide all content sections
    const sections = document.querySelectorAll('.content-section');
    console.log(`Hiding ${sections.length} sections`);
    
    sections.forEach(section => {
        section.style.display = 'none';
    });
    
    // Show selected content section
    const targetId = page === 'attendance-time' ? 'attendance-content' : page + '-content';
    const targetSection = document.getElementById(targetId);
    
    if (targetSection) {
        console.log(`✅ Showing section: ${targetId}`);
        targetSection.style.display = 'block';
        
        // Load data based on page
        switch(page) {
            case 'home':
                loadDashboardData();
                break;
            case 'schedule':
                console.log('📅 Calling loadScheduleData()');
                loadScheduleData();
                break;
            case 'profile':
                showPlaceholder('Profile');
                break;
            case 'attendance-time':
                showPlaceholder('Attendance/Time');
                break;
            case 'requirements':
                showPlaceholder('Requirements');
                break;
            case 'supervisor':
                showPlaceholder('Supervisor');
                break;
            case 'logout':
                logout();
                break;
        }
    } else {
        console.error(`❌ Section not found: ${targetId}`);
        console.log('Available sections:', Array.from(sections).map(s => s.id));
        
        if (page === 'logout') {
            logout();
        }
    }
}

// ==================== LOAD SCHEDULE DATA ====================
async function loadScheduleData() {
    console.log('📅 loadScheduleData() called');
    
    // Check if schedule elements exist
    const elements = {
        workDays: document.getElementById('schedule-work-days'),
        company: document.getElementById('schedule-assigned-company'),
        position: document.getElementById('schedule-position'),
        supervisor: document.getElementById('schedule-supervisor'),
        calendar: document.getElementById('calendar-days'),
        scheduleBody: document.getElementById('weekly-schedule-body')
    };
    
    console.log('Schedule elements found:', {
        workDays: !!elements.workDays,
        company: !!elements.company,
        position: !!elements.position,
        supervisor: !!elements.supervisor,
        calendar: !!elements.calendar,
        scheduleBody: !!elements.scheduleBody
    });
    
    showLoading();
    
    try {
        console.log('Fetching from: /TESDA-ATTENDANCE/php/get_user_schedule.php');
        const response = await fetch('/TESDA-ATTENDANCE/php/get_user_schedule.php');
        console.log('Response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP error ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Schedule data received:', data);
        
        if (data.success) {
            // Update assignment
            if (elements.workDays) elements.workDays.textContent = data.assignment?.work_days || '5 days';
            if (elements.company) elements.company.textContent = data.assignment?.assigned_company || 'DTAC';
            if (elements.position) elements.position.textContent = data.assignment?.position || 'Graphic Designer';
            if (elements.supervisor) elements.supervisor.textContent = data.assignment?.supervisor_name || 'Sir Jude Matthew';
            
            // Update calendar
            updateCalendar(data.calendar_days);
            
            // Update weekly schedule
            updateWeeklySchedule(data.weekly_schedule);
        } else {
            console.warn('Schedule data not successful, using fallback');
            loadFallbackSchedule();
        }
    } catch (error) {
        console.error('Error loading schedule:', error);
        loadFallbackSchedule();
    } finally {
        hideLoading();
    }
}

// ==================== CALENDAR FUNCTIONS ====================
function updateCalendar(calendarDays) {
    console.log('Updating calendar');
    const calendarEl = document.getElementById('calendar-days');
    if (!calendarEl) {
        console.error('Calendar element not found!');
        return;
    }
    
    let html = '';
    
    // February 2026 starts on Sunday (need empty cells for Mon-Sat)
    for (let i = 0; i < 6; i++) {
        html += '<div class="calendar-day empty"></div>';
    }
    
    // Add actual days 1-28
    for (let day = 1; day <= 28; day++) {
        const hasActivity = calendarDays && calendarDays[day] && calendarDays[day].has_activity;
        const extraClass = hasActivity ? 'has-activity work-day' : '';
        html += `<div class="calendar-day ${extraClass}">${day}</div>`;
    }
    
    calendarEl.innerHTML = html;
    console.log('Calendar updated');
}

function updateWeeklySchedule(schedule) {
    console.log('Updating weekly schedule');
    const tbody = document.getElementById('weekly-schedule-body');
    if (!tbody) {
        console.error('Weekly schedule body not found!');
        return;
    }
    
    if (!schedule || schedule.length === 0) {
        console.log('No schedule data, using fallback');
        tbody.innerHTML = getFallbackScheduleHTML();
        return;
    }
    
    let html = '';
    schedule.forEach(item => {
        const statusClass = item.status?.toLowerCase().includes('half') ? 'status-halfday' : 'status-regular';
        
        html += `
            <tr>
                <td>${item.day_of_week || 'Monday'}</td>
                <td>${item.date_number || '22'}</td>
                <td>${item.time_slot || '8 AM - 5 PM'}</td>
                <td>${item.shift_type || 'Regular'}</td>
                <td><span class="status-badge ${statusClass}">${item.status || 'Regular'}</span></td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
    console.log('Weekly schedule updated');
}

function loadFallbackSchedule() {
    console.log('Loading fallback schedule');
    
    const workDaysEl = document.getElementById('schedule-work-days');
    const companyEl = document.getElementById('schedule-assigned-company');
    const positionEl = document.getElementById('schedule-position');
    const supervisorEl = document.getElementById('schedule-supervisor');
    
    if (workDaysEl) workDaysEl.textContent = '5 days';
    if (companyEl) companyEl.textContent = 'DTAC';
    if (positionEl) positionEl.textContent = 'Graphic Designer';
    if (supervisorEl) supervisorEl.textContent = 'Sir Jude Matthew';
    
    updateCalendar(null);
    
    const tbody = document.getElementById('weekly-schedule-body');
    if (tbody) {
        tbody.innerHTML = getFallbackScheduleHTML();
    }
}

function getFallbackScheduleHTML() {
    return `
        <tr>
            <td>Monday</td>
            <td>22</td>
            <td>8 AM - 5 PM</td>
            <td>Regular</td>
            <td><span class="status-badge status-regular">Regular</span></td>
        </tr>
        <tr>
            <td>Tuesday</td>
            <td>23</td>
            <td>8 AM - 5 PM</td>
            <td>Regular</td>
            <td><span class="status-badge status-halfday">Half-day</span></td>
        </tr>
        <tr>
            <td>Wednesday</td>
            <td>24</td>
            <td>8 AM - 5 PM</td>
            <td>Regular</td>
            <td><span class="status-badge status-regular">Regular</span></td>
        </tr>
    `;
}

// ==================== DASHBOARD DATA ====================
async function loadDashboardData() {
    console.log('Loading dashboard data...');
    
    try {
        const response = await fetch('/TESDA-ATTENDANCE/php/get_dashboard_data.php');
        const data = await response.json();
        
        if (data.success) {
            updateDashboardUI(data);
        }
    } catch (error) {
        console.error('Dashboard error:', error);
    }
}

function updateDashboardUI(data) {
    const fullName = data.user.full_name || 'User';
    updateUsernameDisplays(fullName);
    
    const requiredEl = document.getElementById('required-hours');
    const completedEl = document.getElementById('completed-hours');
    const remainingEl = document.getElementById('remaining-hours');
    
    if (requiredEl) requiredEl.innerHTML = `${data.summary.required} <small>hrs</small>`;
    if (completedEl) completedEl.innerHTML = `${data.summary.completed} <small>hrs</small>`;
    if (remainingEl) remainingEl.innerHTML = `${data.summary.remaining} <small>hrs</small>`;
}

function updateUsernameDisplays(username) {
    console.log('Updating username displays to:', username);
    
    const elements = {
        'username-display': username,
        'sidebar-username': username,
        'dashboard-title': `${username}, Dashboard`
    };
    
    for (const [id, value] of Object.entries(elements)) {
        const element = document.getElementById(id);
        if (element) {
            if (id === 'dashboard-title') {
                element.innerHTML = value;
            } else {
                element.textContent = value;
            }
            console.log(`Updated ${id}`);
        } else {
            console.warn(`Element not found: ${id}`);
        }
    }
}

// ==================== UTILITY FUNCTIONS ====================
function showPlaceholder(name) {
    console.log(`Showing ${name} placeholder`);
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = '/TESDA-ATTENDANCE/php/logout.php';
    }
}

function initLanguageToggle() {
    const langItems = document.querySelectorAll('.lang-item');
    langItems.forEach(item => {
        item.addEventListener('click', function() {
            langItems.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function startLiveTime() {
    function update() {
        const timeEl = document.getElementById('live-time');
        const dateEl = document.getElementById('live-date');
        
        if (timeEl || dateEl) {
            const now = new Date();
            if (timeEl) {
                let hours = now.getHours();
                const mins = now.getMinutes().toString().padStart(2, '0');
                const ampm = hours >= 12 ? 'pm' : 'am';
                hours = hours % 12 || 12;
                timeEl.textContent = `${hours}:${mins} ${ampm}`;
            }
            if (dateEl) {
                const day = now.getDate().toString().padStart(2, '0');
                const month = (now.getMonth() + 1).toString().padStart(2, '0');
                const year = now.getFullYear();
                dateEl.textContent = `${day}/${month}/${year}`;
            }
        }
    }
    update();
    setInterval(update, 1000);
}

function showLoading() {
    if (!document.getElementById('loading-overlay')) {
        const overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.innerHTML = '<div class="spinner"></div><p>Loading...</p>';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(255,255,255,0.9); display: flex;
            flex-direction: column; justify-content: center; align-items: center;
            z-index: 9999;
        `;
        document.body.appendChild(overlay);
    }
}

function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) overlay.remove();
}

function changeMonth(direction) {
    alert(`Change month: ${direction > 0 ? 'Next' : 'Previous'}`);
}