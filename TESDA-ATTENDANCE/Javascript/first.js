// Idle timeout variables
let idleTimer;
const idleTimeLimit = 30000; // 30 seconds

// Function to reset idle timer
function resetIdleTimer() {
    if (idleTimer) {
        clearTimeout(idleTimer);
    }
    
    idleTimer = setTimeout(function() {
        if (!document.getElementById('idleScreen').classList.contains('hidden')) {
            return;
        }
        
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('idleScreen').classList.remove('hidden');
        
        // Reset to login view
        document.querySelector('.login-view').classList.remove('hidden');
        document.querySelector('.register-view').classList.add('hidden');
        
        console.log('Returned to idle screen due to inactivity');
    }, idleTimeLimit);
}

// Track user activity
function trackUserActivity() {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    events.forEach(event => {
        document.addEventListener(event, resetIdleTimer);
    });
}

// Load dropdown data from database
async function loadDropdownData() {
    console.log('Loading dropdown data from database...');
    
    try {
        // Load advisors
        const advisorsRes = await fetch('../php/get_advisors.php');
        const advisorsData = await advisorsRes.json();
        console.log('Advisors loaded:', advisorsData);
        
        if (advisorsData.success && advisorsData.data) {
            const advisorSelect = document.querySelector('select[name="advisor"]');
            advisorSelect.innerHTML = '<option value="" disabled selected>Select Advisor</option>';
            
            advisorsData.data.forEach(advisor => {
                const option = document.createElement('option');
                // Value is the full_name without title (for database)
                option.value = advisor.full_name;
                // Display text includes title for readability
                option.textContent = advisor.title ? advisor.title + ' ' + advisor.full_name : advisor.full_name;
                advisorSelect.appendChild(option);
            });
            console.log('✓ Advisors dropdown populated');
        } else {
            console.warn('No advisor data received, using fallback');
            loadFallbackAdvisors();
        }
        
        // Load positions
        const positionsRes = await fetch('../php/get_positions.php');
        const positionsData = await positionsRes.json();
        console.log('Positions loaded:', positionsData);
        
        if (positionsData.success && positionsData.data) {
            const positionSelect = document.querySelector('select[name="position"]');
            positionSelect.innerHTML = '<option value="" disabled selected>Select Position</option>';
            
            positionsData.data.forEach(position => {
                const option = document.createElement('option');
                option.value = position.position_name;
                option.textContent = position.position_name;
                positionSelect.appendChild(option);
            });
            console.log('✓ Positions dropdown populated');
        } else {
            console.warn('No position data received, using fallback');
            loadFallbackPositions();
        }
        
        // Load schools
        const schoolsRes = await fetch('../php/get_schools.php');
        const schoolsData = await schoolsRes.json();
        console.log('Schools loaded:', schoolsData);
        
        if (schoolsData.success && schoolsData.data) {
            const schoolSelect = document.querySelector('select[name="school"]');
            schoolSelect.innerHTML = '<option value="" disabled selected>Select School</option>';
            
            schoolsData.data.forEach(school => {
                const option = document.createElement('option');
                option.value = school.school_name;
                option.textContent = school.abbreviation ? school.school_name + ' (' + school.abbreviation + ')' : school.school_name;
                schoolSelect.appendChild(option);
            });
            console.log('✓ Schools dropdown populated');
        } else {
            console.warn('No school data received, using fallback');
            loadFallbackSchools();
        }
        
    } catch (error) {
        console.error('Error loading dropdown data:', error);
        // Load all fallbacks if database fails
        loadFallbackAdvisors();
        loadFallbackPositions();
        loadFallbackSchools();
    }
}

// ==================== FALLBACK FUNCTIONS ====================
function loadFallbackAdvisors() {
    console.log('Loading fallback advisors...');
    const advisorSelect = document.querySelector('select[name="advisor"]');
    advisorSelect.innerHTML = '<option value="" disabled selected>Select Advisor</option>';
    
    const advisors = [
        { value: 'JM L Dominguiano', text: 'Sir JM L Dominguiano' },
        { value: 'Carlo M Bautista', text: 'Sir Carlo M Bautista' },
        { value: 'James Lorenz Feraer Lesanque', text: 'Sir James Lorenz Feraer Lesanque' },
        { value: 'Sir Jude Matthew', text: 'Sir Jude Matthew' }
    ];
    
    advisors.forEach(advisor => {
        const option = document.createElement('option');
        option.value = advisor.value;
        option.textContent = advisor.text;
        advisorSelect.appendChild(option);
    });
}

function loadFallbackPositions() {
    console.log('Loading fallback positions...');
    const positionSelect = document.querySelector('select[name="position"]');
    positionSelect.innerHTML = '<option value="" disabled selected>Select Position</option>';
    
    const positions = [
        'Graphic Designer',
        'Developer',
        'Analyst',
        'Data Analyst',
        'Network Technician',
        'Technical Support'
    ];
    
    positions.forEach(position => {
        const option = document.createElement('option');
        option.value = position;
        option.textContent = position;
        positionSelect.appendChild(option);
    });
}

function loadFallbackSchools() {
    console.log('Loading fallback schools...');
    const schoolSelect = document.querySelector('select[name="school"]');
    schoolSelect.innerHTML = '<option value="" disabled selected>Select School</option>';
    
    const schools = [
        { value: 'Kolehiyo ng Lungsod ng Dasmarinas', text: 'Kolehiyo ng Lungsod ng Dasmarinas (KLD)' },
        { value: 'National College of Science and Technology', text: 'National College of Science and Technology (NCST)' },
        { value: 'De La Salle University - Dasmarinas', text: 'De La Salle University - Dasmarinas (DLSU-D)' }
    ];
    
    schools.forEach(school => {
        const option = document.createElement('option');
        option.value = school.value;
        option.textContent = school.text;
        schoolSelect.appendChild(option);
    });
}

// Make sure DOM is loaded before running
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing...');
    
    // Initialize idle tracking
    trackUserActivity();
    resetIdleTimer();
    
    // Idle screen click handler
    const idleScreen = document.getElementById('idleScreen');
    if (idleScreen) {
        idleScreen.addEventListener('click', function() {
            this.classList.add('hidden');
            document.getElementById('loginScreen').classList.remove('hidden');
            
            // Load dropdown data when showing login screen
            loadDropdownData();
            
            resetIdleTimer();
        });
    }
    
    // Register trigger
    const registerTrigger = document.querySelector('.register-trigger');
    if (registerTrigger) {
        registerTrigger.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector('.login-view').classList.add('hidden');
            document.querySelector('.register-view').classList.remove('hidden');
            
            // Load dropdown data when switching to register
            loadDropdownData();
            
            resetIdleTimer();
        });
    }
    
    // Login trigger (back arrow)
    const loginTrigger = document.querySelector('.login-trigger');
    if (loginTrigger) {
        loginTrigger.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector('.register-view').classList.add('hidden');
            document.querySelector('.login-view').classList.remove('hidden');
            
            resetIdleTimer();
        });
    }
    
    // Login form submit
    const loginForm = document.querySelector('.login-view form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = this.querySelector('input[type="email"]').value;
            const password = this.querySelector('input[type="password"]').value;
            
            if (!email || !password) {
                alert('Please enter both email and password');
                return;
            }
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Logging in...';
            submitBtn.disabled = true;
            
            try {
                const formData = new URLSearchParams();
                formData.append('email', email);
                formData.append('password', password);
                
                const response = await fetch('../php/login.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: formData
                });
                
                const data = await response.json();
                
                if (data.success) {
                    if (idleTimer) {
                        clearTimeout(idleTimer);
                    }
                    window.location.href = data.redirect;
                } else {
                    alert('Error: ' + data.message);
                    resetIdleTimer();
                }
            } catch (error) {
                console.error('Login error:', error);
                alert('Connection error: ' + error.message);
                resetIdleTimer();
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // Register form submit
    const registerForm = document.querySelector('.register-view form');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const full_name = this.querySelector('input[placeholder="Full Name"]').value;
            // Create username from full name
            const username = full_name.toLowerCase()
                .replace(/\s+/g, '_')
                .replace(/[^a-z0-9_]/g, '')
                .substring(0, 20) + '_' + Math.floor(Math.random() * 1000);
            
            const advisor = this.querySelector('select[name="advisor"]').value;
            const position = this.querySelector('select[name="position"]').value;
            const school = this.querySelector('select[name="school"]').value;
            const email = this.querySelector('input[type="email"]').value;
            const password = this.querySelectorAll('input[type="password"]')[0].value;
            
            if (!full_name || !advisor || !position || !school || !email || !password) {
                alert('Please fill in all fields');
                return;
            }
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Registering...';
            submitBtn.disabled = true;
            
            try {
                const formData = new FormData();
                formData.append('full_name', full_name);
                formData.append('username', username);
                formData.append('advisor', advisor);
                formData.append('position', position);
                formData.append('school', school);
                formData.append('email', email);
                formData.append('password', password);
                
                console.log('Sending registration data:');
                for (let pair of formData.entries()) {
                    console.log(pair[0] + ': ' + pair[1]);
                }
                
                const response = await fetch('../php/register.php', {
                    method: 'POST',
                    body: formData
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                console.log('Register response:', data);
                
                if (data.success) {
                    alert('Registration successful! Please login with your email.');
                    
                    // Switch to login view
                    document.querySelector('.register-view').classList.add('hidden');
                    document.querySelector('.login-view').classList.remove('hidden');
                    this.reset();
                    
                    // Pre-fill email in login form
                    document.querySelector('.login-view input[type="email"]').value = email;
                    
                    resetIdleTimer();
                } else {
                    alert('Registration failed: ' + (data.message || 'Unknown error'));
                }
            } catch (error) {
                console.error('Registration error:', error);
                alert('Connection error: ' + error.message);
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                resetIdleTimer();
            }
        });
    }
});

// Global error handler
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error || e.message);
});