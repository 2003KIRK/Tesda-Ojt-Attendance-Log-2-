<?php
require_once 'config.php';
header('Content-Type: application/json');

if (isset($_SESSION['user_id']) && isset($_SESSION['full_name'])) {
    echo json_encode([
        'logged_in' => true,
        'user_id' => $_SESSION['user_id'],
        'full_name' => $_SESSION['full_name'],
        'username' => $_SESSION['username'] ?? ''
    ]);
} else {
    echo json_encode(['logged_in' => false]);
}
?>