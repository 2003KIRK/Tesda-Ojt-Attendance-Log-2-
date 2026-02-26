// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Schedule page loaded');
    
    // Load username from URL or session
    loadUserInfo();
    
    // Load schedule data from database
    loadScheduleData();
    
    // Add calendar navigation
    initCalendarNav();
});

// ==================== LOAD USER INFO ====================
function loadUserInfo() {
    // Get username from URL
    const urlParams = new URLSearchParams(window.location.search);
    const username = urlParams.get('username');
    
    if (username) {
        document.getElementById('username-header').textContent = username;
    } else {
        // Try to get from session
        fetch('/TESDA-ATTENDANCE/php/get_session.php')
            .then(response => response.json())
            .then(data => {
                if (data.logged_in && data.full_name) {
                    document.getElementById('username-header').textContent = data.full_name;
                }
            })
            .catch(error => console.error('Error loading user:', error));
    }
}

// ==================== LOAD SCHEDULE DATA ====================
async function loadScheduleData() {
    showLoading();
    
    try {
        // Call your PHP endpoint
        const response = await fetch('/TESDA-ATTENDANCE/php/get_user_schedule.php');
        const data = await response.json();
        
        console.log('Schedule data received:', data);
        
        if (data.success) {
            // Update assignment with data from database
            updateAssignment(data.assignment);
            
            // Update calendar
            updateCalendar(data.calendar_days);
            
            // Update weekly schedule
            updateWeeklySchedule(data.weekly_schedule);
            
            console.log('✅ Schedule updated with user data:', data.user_data);
        } else {
            console.error('Failed to load schedule:', data.message);
            showError('Failed to load schedule data');
        }
    } catch (error) {
        console.error('Error loading schedule:', error);
        showError('Error loading schedule data');
        
        // Load fallback data for testing
        loadFallbackData();
    } finally {
        hideLoading();
    }
}

// ==================== UPDATE ASSIGNMENT ====================
function updateAssignment(assignment) {
    if (!assignment) {
        loadFallbackData();
        return;
    }
    
    // Update assignment fields with proper IDs
    const workDaysEl = document.getElementById('schedule-work-days');
    const companyEl = document.getElementById('schedule-assigned-company');
    const positionEl = document.getElementById('schedule-position');
    const supervisorEl = document.getElementById('schedule-supervisor');
    
    if (workDaysEl) workDaysEl.textContent = assignment.work_days || '5 days';
    if (companyEl) companyEl.textContent = assignment.assigned_company || 'DTAC';
    if (positionEl) positionEl.textContent = assignment.position || 'Graphic Designer';
    if (supervisorEl) supervisorEl.textContent = assignment.supervisor_name || 'Sir Jude Matthew';
}

// ==================== UPDATE CALENDAR ====================
function updateCalendar(calendarDays) {
    const calendarEl = document.getElementById('calendar-days');
    if (!calendarEl) return;
    
    let html = '';
    
    // February 2026 starts on Sunday
    // Add empty cells for days before Feb 1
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
}

// ==================== UPDATE WEEKLY SCHEDULE ====================
function updateWeeklySchedule(schedule) {
    const tbody = document.getElementById('weekly-schedule-body');
    if (!tbody) return;
    
    if (!schedule || schedule.length === 0) {
        // No data in database, use fallback
        tbody.innerHTML = getFallbackScheduleHTML();
        return;
    }
    
    let html = '';
    schedule.forEach(item => {
        // Determine status class
        let statusClass = 'status-regular';
        if (item.status && item.status.toLowerCase().includes('half')) {
            statusClass = 'status-halfday';
        }
        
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
}

// ==================== FALLBACK DATA ====================
function loadFallbackData() {
    console.log('Loading fallback data...');
    
    // Set fallback assignment with correct IDs
    const workDaysEl = document.getElementById('schedule-work-days');
    const companyEl = document.getElementById('schedule-assigned-company');
    const positionEl = document.getElementById('schedule-position');
    const supervisorEl = document.getElementById('schedule-supervisor');
    
    if (workDaysEl) workDaysEl.textContent = '5 days';
    if (companyEl) companyEl.textContent = 'DTAC';
    if (positionEl) positionEl.textContent = 'Graphic Designer';
    if (supervisorEl) supervisorEl.textContent = 'Sir Jude Matthew';
    
    // Set fallback calendar
    updateCalendar(null);
    
    // Set fallback schedule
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
        <tr>
            <td>Thursday</td>
            <td>25</td>
            <td>8 AM - 5 PM</td>
            <td>Regular</td>
            <td><span class="status-badge status-regular">Regular</span></td>
        </tr>
        <tr>
            <td>Friday</td>
            <td>26</td>
            <td>8 AM - 5 PM</td>
            <td>Regular</td>
            <td><span class="status-badge status-regular">Regular</span></td>
        </tr>
    `;
}

// ==================== CALENDAR NAVIGATION ====================
function initCalendarNav() {
    const prevBtn = document.querySelector('.nav-btn:first-child');
    const nextBtn = document.querySelector('.nav-btn:last-child');
    const monthDisplay = document.querySelector('.current-month');
    
    let currentMonth = 2; // February
    let currentYear = 2026;
    
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            alert('Previous month - would load new data');
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            alert('Next month - would load new data');
        });
    }
}

// ==================== LOADING INDICATOR ====================
function showLoading() {
    if (!document.getElementById('schedule-loading')) {
        const overlay = document.createElement('div');
        overlay.id = 'schedule-loading';
        overlay.innerHTML = '<div class="spinner"></div><p>Loading schedule...</p>';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(255, 255, 255, 0.9);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            z-index: 9999;
        `;
        document.body.appendChild(overlay);
    }
}

function hideLoading() {
    const overlay = document.getElementById('schedule-loading');
    if (overlay) {
        overlay.remove();
    }
}

// ==================== ERROR HANDLING ====================
function showError(message) {
    const tbody = document.getElementById('weekly-schedule-body');
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #b34141; padding: 30px;">
                    <i class="fas fa-exclamation-circle"></i> ${message}<br>
                    <small>Showing sample data instead</small>
                </td>
            </tr>
        `;
    }
    console.error(message);
}