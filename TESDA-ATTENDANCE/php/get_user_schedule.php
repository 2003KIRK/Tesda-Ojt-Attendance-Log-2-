<?php
require_once 'config.php';
header('Content-Type: application/json');

// Enable error reporting for debugging
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];

try {
    // Get user data from users table (what they registered with)
    $user_query = "SELECT full_name, advisor, position, school FROM users WHERE id = ?";
    $stmt = $conn->prepare($user_query);
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $user_result = $stmt->get_result();
    $user_data = $user_result->fetch_assoc();
    
    if (!$user_data) {
        throw new Exception('User not found');
    }
    
    // Get advisor details from advisors table using the advisor name
    $advisor_name = $user_data['advisor'] ?? '';
    $advisor_data = null;
    
    if (!empty($advisor_name)) {
        // Try exact match first - INCLUDING department
        $advisor_query = "SELECT id, full_name, title, email, department FROM advisors WHERE full_name = ?";
        $stmt = $conn->prepare($advisor_query);
        $stmt->bind_param("s", $advisor_name);
        $stmt->execute();
        $advisor_result = $stmt->get_result();
        $advisor_data = $advisor_result->fetch_assoc();
        
        // If no exact match, try without "Sir" prefix
        if (!$advisor_data && strpos($advisor_name, 'Sir ') === 0) {
            $name_without_sir = substr($advisor_name, 4);
            $advisor_query = "SELECT id, full_name, title, email, department FROM advisors WHERE full_name = ?";
            $stmt = $conn->prepare($advisor_query);
            $stmt->bind_param("s", $name_without_sir);
            $stmt->execute();
            $advisor_result = $stmt->get_result();
            $advisor_data = $advisor_result->fetch_assoc();
        }
        
        // If still no match, try partial match
        if (!$advisor_data) {
            $search_term = '%' . str_replace('Sir ', '', $advisor_name) . '%';
            $advisor_query = "SELECT id, full_name, title, email, department FROM advisors WHERE full_name LIKE ?";
            $stmt = $conn->prepare($advisor_query);
            $stmt->bind_param("s", $search_term);
            $stmt->execute();
            $advisor_result = $stmt->get_result();
            $advisor_data = $advisor_result->fetch_assoc();
        }
    }
    
    // Get or create user assignment
    $assignment_query = "SELECT * FROM user_assignments WHERE user_id = ?";
    $stmt = $conn->prepare($assignment_query);
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $assignment_result = $stmt->get_result();
    $assignment = $assignment_result->fetch_assoc();
    
    // If no assignment exists, create one using user data
    if (!$assignment) {
        $work_days = '5 days'; // Default
        
        // Use advisor's department as assigned company, not just "DTAC"
        $assigned_company = $advisor_data['department'] ?? 'DTAC'; // Fallback to DTAC if no department
        
        $position = $user_data['position'] ?? 'Graphic Designer';
        $supervisor_id = $advisor_data['id'] ?? null;
        
        $insert_query = "INSERT INTO user_assignments (user_id, work_days, assigned_company, position, supervisor_id) 
                         VALUES (?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($insert_query);
        $stmt->bind_param("isssi", $user_id, $work_days, $assigned_company, $position, $supervisor_id);
        $stmt->execute();
        
        // Fetch the new assignment
        $stmt = $conn->prepare($assignment_query);
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $assignment_result = $stmt->get_result();
        $assignment = $assignment_result->fetch_assoc();
    } else {
        // If assignment exists but assigned_company is still 'DTAC', update it with advisor's department
        if ($assignment['assigned_company'] == 'DTAC' && !empty($advisor_data['department'])) {
            $update_query = "UPDATE user_assignments SET assigned_company = ? WHERE id = ?";
            $stmt = $conn->prepare($update_query);
            $stmt->bind_param("si", $advisor_data['department'], $assignment['id']);
            $stmt->execute();
            
            // Refresh assignment data
            $stmt = $conn->prepare($assignment_query);
            $stmt->bind_param("i", $user_id);
            $stmt->execute();
            $assignment_result = $stmt->get_result();
            $assignment = $assignment_result->fetch_assoc();
        }
    }
    
    // Get supervisor name from advisors table
    $supervisor_name = 'Not Assigned';
    if (!empty($assignment['supervisor_id'])) {
        $sup_query = "SELECT full_name, title FROM advisors WHERE id = ?";
        $stmt = $conn->prepare($sup_query);
        $stmt->bind_param("i", $assignment['supervisor_id']);
        $stmt->execute();
        $sup_result = $stmt->get_result();
        $sup_data = $sup_result->fetch_assoc();
        if ($sup_data) {
            $supervisor_name = trim(($sup_data['title'] ?? '') . ' ' . ($sup_data['full_name'] ?? ''));
        }
    }
    
    // Get weekly schedule
    $schedule_query = "SELECT * FROM weekly_schedule 
                       WHERE user_id = ? 
                       AND month = 'February' AND year = 2026 
                       ORDER BY date_number";
    $stmt = $conn->prepare($schedule_query);
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $schedule_result = $stmt->get_result();
    
    $weekly_schedule = [];
    while ($row = $schedule_result->fetch_assoc()) {
        $weekly_schedule[] = $row;
    }
    
    // Get calendar days
    $calendar_query = "SELECT day_number, has_activity FROM calendar_days 
                       WHERE user_id = ? AND month = 'February' AND year = 2026";
    $stmt = $conn->prepare($calendar_query);
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $calendar_result = $stmt->get_result();
    
    $calendar_days = [];
    while ($row = $calendar_result->fetch_assoc()) {
        $calendar_days[$row['day_number']] = $row;
    }
    
    // Prepare response with data from all tables
    $response = [
        'success' => true,
        'user_data' => [
            'full_name' => $user_data['full_name'],
            'advisor' => $user_data['advisor'],
            'position' => $user_data['position'],
            'school' => $user_data['school']
        ],
        'assignment' => [
            'work_days' => $assignment['work_days'] ?? '5 days',
            'assigned_company' => $assignment['assigned_company'] ?? 'DTAC',
            'position' => $assignment['position'] ?? $user_data['position'] ?? 'Graphic Designer',
            'supervisor_name' => $supervisor_name,
            'supervisor_id' => $assignment['supervisor_id'] ?? null
        ],
        'weekly_schedule' => $weekly_schedule,
        'calendar_days' => $calendar_days
    ];
    
    echo json_encode($response);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>