<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

try {
    switch ($action) {
        case 'register':
            requireMethod('POST', $method);
            registerUser();
            break;
        case 'login':
            requireMethod('POST', $method);
            loginUser();
            break;
        case 'me':
            requireMethod('GET', $method);
            getCurrentUser();
            break;
        case 'update_profile':
            requireMethod('PUT', $method);
            updateProfile();
            break;
        case 'courses':
            requireMethod('GET', $method);
            getCourses();
            break;
        case 'enroll_course':
            requireMethod('POST', $method);
            enrollCourse();
            break;
        case 'complete_course':
            requireMethod('PUT', $method);
            completeCourse();
            break;
        case 'course_reviews':
            if ($method === 'GET') {
                getCourseReviews();
            } elseif ($method === 'POST') {
                createCourseReview();
            } else {
                throw new Exception('Method not allowed', 405);
            }
            break;
        case 'community_posts':
            if ($method === 'GET') {
                getCommunityPosts();
            } elseif ($method === 'POST') {
                createCommunityPost();
            } else {
                throw new Exception('Method not allowed', 405);
            }
            break;
        case 'community_replies':
            if ($method === 'GET') {
                getCommunityReplies();
            } elseif ($method === 'POST') {
                createCommunityReply();
            } else {
                throw new Exception('Method not allowed', 405);
            }
            break;
        case 'bookmarks':
            if ($method === 'GET') {
                getBookmarks();
            } elseif ($method === 'POST') {
                addBookmark();
            } elseif ($method === 'DELETE') {
                removeBookmark();
            } else {
                throw new Exception('Method not allowed', 405);
            }
            break;
        case 'notifications':
            if ($method === 'GET') {
                getNotifications();
            } elseif ($method === 'PUT') {
                markNotificationsRead();
            } else {
                throw new Exception('Method not allowed', 405);
            }
            break;
        case 'dashboard_stats':
            requireMethod('GET', $method);
            getDashboardStats();
            break;
        case 'newsletter_subscribe':
            requireMethod('POST', $method);
            subscribeNewsletter();
            break;
        case 'create_checkout':
            requireMethod('POST', $method);
            createCheckout();
            break;
        case 'payment_status':
            requireMethod('GET', $method);
            getPaymentStatus();
            break;
        case 'certificate':
            requireMethod('GET', $method);
            getCertificate();
            break;
        default:
            throw new Exception('Endpoint not found', 404);
    }
} catch (Throwable $e) {
    $code = $e->getCode();
    if (!is_int($code) || $code < 100 || $code >= 600) {
        $code = 500;
    }
    http_response_code($code);
    echo json_encode(['error' => $e->getMessage()]);
}

function requireMethod($required, $actual) {
    if ($required !== $actual) {
        throw new Exception('Method not allowed', 405);
    }
}

function getRequestData() {
    $input = file_get_contents('php://input');
    if (!$input) {
        return [];
    }

    $data = json_decode($input, true);
    return is_array($data) ? $data : [];
}

function uuid() {
    $data = random_bytes(16);
    $data[6] = chr((ord($data[6]) & 0x0f) | 0x40);
    $data[8] = chr((ord($data[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

function authUserId() {
    $user = getUserFromToken();
    if (!$user || !isset($user['user_id'])) {
        throw new Exception('Unauthorized', 401);
    }
    return $user['user_id'];
}

function registerUser() {
    global $pdo;
    $data = getRequestData();
    if (empty($data['name']) || empty($data['email']) || empty($data['password'])) {
        throw new Exception('name, email and password are required', 400);
    }

    $userId = uuid();
    $stmt = $pdo->prepare("INSERT INTO users (user_id, email, password_hash, name) VALUES (?, ?, ?, ?)");
    $stmt->execute([
        $userId,
        strtolower(trim($data['email'])),
        password_hash($data['password'], PASSWORD_DEFAULT),
        trim($data['name'])
    ]);

    echo json_encode(['message' => 'Registered', 'user_id' => $userId]);
}

function loginUser() {
    global $pdo;
    $data = getRequestData();
    if (empty($data['email']) || empty($data['password'])) {
        throw new Exception('email and password are required', 400);
    }

    $stmt = $pdo->prepare("SELECT user_id, email, name, password_hash FROM users WHERE email = ?");
    $stmt->execute([strtolower(trim($data['email']))]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || !password_verify($data['password'], $user['password_hash'])) {
        throw new Exception('Invalid credentials', 401);
    }

    $token = generateJWT(['user_id' => $user['user_id'], 'email' => $user['email'], 'name' => $user['name']]);
    echo json_encode([
        'token' => $token,
        'user' => ['user_id' => $user['user_id'], 'email' => $user['email'], 'name' => $user['name']]
    ]);
}

function getCurrentUser() {
    global $pdo;
    $userId = authUserId();
    $stmt = $pdo->prepare("SELECT user_id, email, name, pregnancy_week, due_date FROM users WHERE user_id = ?");
    $stmt->execute([$userId]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$user) {
        throw new Exception('User not found', 404);
    }
    echo json_encode($user);
}

function updateProfile() {
    global $pdo;
    $userId = authUserId();
    $data = getRequestData();

    $pregnancyWeek = isset($data['pregnancy_week']) ? (int)$data['pregnancy_week'] : null;
    $dueDate = isset($data['due_date']) ? trim((string)$data['due_date']) : null;
    if ($pregnancyWeek === null && $dueDate === null) {
        throw new Exception('No profile fields provided', 400);
    }

    $stmt = $pdo->prepare("UPDATE users SET pregnancy_week = COALESCE(?, pregnancy_week), due_date = COALESCE(?, due_date) WHERE user_id = ?");
    $stmt->execute([$pregnancyWeek, $dueDate ?: null, $userId]);

    $notifStmt = $pdo->prepare("INSERT INTO notifications (notification_id, user_id, title, message) VALUES (?, ?, ?, ?)");
    $notifStmt->execute([
        uuid(),
        $userId,
        'Pregnancy info updated',
        'Your profile details were updated successfully.'
    ]);

    getCurrentUser();
}

function seedCoursesIfEmpty() {
    global $pdo;
    $count = (int)$pdo->query("SELECT COUNT(*) FROM courses")->fetchColumn();
    if ($count > 0) {
        return;
    }

    $courses = [
        ['Pregnancy Basics', 'Trimester-wise guidance and health tips', '8 weeks', 'Pregnancy', 0.00, 1],
        ['Nutrition for Moms', 'Meal plans and supplement awareness', '6 weeks', 'Nutrition', 19.00, 0],
        ['Parenting Preparation', 'Newborn care and parent mindset', '10 weeks', 'Parenting', 29.00, 0],
    ];

    $stmt = $pdo->prepare("INSERT INTO courses (course_id, title, description, content, duration, category, price, is_free) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    foreach ($courses as $course) {
        $stmt->execute([
            uuid(),
            $course[0],
            $course[1],
            $course[1],
            $course[2],
            $course[3],
            $course[4],
            $course[5]
        ]);
    }
}

function getCourses() {
    global $pdo;
    seedCoursesIfEmpty();
    $stmt = $pdo->query("SELECT * FROM courses ORDER BY created_at DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

function enrollCourse() {
    global $pdo;
    $userId = authUserId();
    $data = getRequestData();
    if (empty($data['course_id'])) {
        throw new Exception('course_id is required', 400);
    }

    $courseId = $data['course_id'];
    $checkCourse = $pdo->prepare("SELECT title FROM courses WHERE course_id = ?");
    $checkCourse->execute([$courseId]);
    $course = $checkCourse->fetch(PDO::FETCH_ASSOC);
    if (!$course) {
        throw new Exception('Course not found', 404);
    }

    $checkEnroll = $pdo->prepare("SELECT enrollment_id FROM enrollments WHERE user_id = ? AND course_id = ?");
    $checkEnroll->execute([$userId, $courseId]);
    if ($checkEnroll->fetch(PDO::FETCH_ASSOC)) {
        throw new Exception('Already enrolled', 400);
    }

    $enrollStmt = $pdo->prepare("INSERT INTO enrollments (enrollment_id, user_id, course_id) VALUES (?, ?, ?)");
    $enrollStmt->execute([uuid(), $userId, $courseId]);

    $notifStmt = $pdo->prepare("INSERT INTO notifications (notification_id, user_id, title, message) VALUES (?, ?, ?, ?)");
    $notifStmt->execute([uuid(), $userId, 'Course enrolled', 'You enrolled in "' . $course['title'] . '".']);

    echo json_encode(['message' => 'Enrolled successfully']);
}

function completeCourse() {
    global $pdo;
    $userId = authUserId();
    $data = getRequestData();
    if (empty($data['course_id'])) {
        throw new Exception('course_id is required', 400);
    }

    $stmt = $pdo->prepare("UPDATE enrollments SET completed = 1, progress = 100, completed_at = NOW() WHERE user_id = ? AND course_id = ?");
    $stmt->execute([$userId, $data['course_id']]);
    if ($stmt->rowCount() === 0) {
        throw new Exception('Enrollment not found', 404);
    }

    $courseStmt = $pdo->prepare("SELECT title FROM courses WHERE course_id = ?");
    $courseStmt->execute([$data['course_id']]);
    $courseTitle = $courseStmt->fetchColumn();

    $notifStmt = $pdo->prepare("INSERT INTO notifications (notification_id, user_id, title, message) VALUES (?, ?, ?, ?)");
    $notifStmt->execute([
        uuid(),
        $userId,
        'Course completed',
        'Congrats! You completed "' . ($courseTitle ?: 'your course') . '".'
    ]);

    echo json_encode(['message' => 'Course completed']);
}

function getCourseReviews() {
    global $pdo;
    $courseId = $_GET['course_id'] ?? '';
    if ($courseId === '') {
        throw new Exception('course_id query param is required', 400);
    }

    $stmt = $pdo->prepare("SELECT * FROM reviews WHERE course_id = ? ORDER BY created_at DESC");
    $stmt->execute([$courseId]);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

function createCourseReview() {
    global $pdo;
    $userId = authUserId();
    $data = getRequestData();

    if (empty($data['course_id']) || !isset($data['rating']) || empty($data['comment'])) {
        throw new Exception('course_id, rating and comment are required', 400);
    }

    $courseId = $data['course_id'];
    $rating = (int)$data['rating'];
    if ($rating < 1 || $rating > 5) {
        throw new Exception('rating must be between 1 and 5', 400);
    }

    $enrollStmt = $pdo->prepare("SELECT enrollment_id FROM enrollments WHERE user_id = ? AND course_id = ? AND completed = 1");
    $enrollStmt->execute([$userId, $courseId]);
    if (!$enrollStmt->fetch(PDO::FETCH_ASSOC)) {
        throw new Exception('Complete the course before reviewing', 400);
    }

    $userStmt = $pdo->prepare("SELECT name FROM users WHERE user_id = ?");
    $userStmt->execute([$userId]);
    $userName = $userStmt->fetchColumn() ?: 'User';

    $reviewStmt = $pdo->prepare("INSERT INTO reviews (review_id, user_id, course_id, user_name, rating, comment) VALUES (?, ?, ?, ?, ?, ?)");
    $reviewStmt->execute([uuid(), $userId, $courseId, $userName, $rating, $data['comment']]);

    $avgStmt = $pdo->prepare("SELECT AVG(rating) AS avg_rating, COUNT(*) AS total FROM reviews WHERE course_id = ?");
    $avgStmt->execute([$courseId]);
    $agg = $avgStmt->fetch(PDO::FETCH_ASSOC);

    $updateCourseStmt = $pdo->prepare("UPDATE courses SET rating = ?, reviews_count = ? WHERE course_id = ?");
    $updateCourseStmt->execute([round((float)$agg['avg_rating'], 2), (int)$agg['total'], $courseId]);

    echo json_encode(['message' => 'Review submitted']);
}

function getCommunityPosts() {
    global $pdo;
    $stmt = $pdo->query("SELECT * FROM community_posts ORDER BY created_at DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

function createCommunityPost() {
    global $pdo;
    $userId = authUserId();
    $data = getRequestData();
    if (empty($data['title']) || empty($data['content'])) {
        throw new Exception('title and content are required', 400);
    }
    $category = !empty($data['category']) ? $data['category'] : 'General';

    $userStmt = $pdo->prepare("SELECT name FROM users WHERE user_id = ?");
    $userStmt->execute([$userId]);
    $name = $userStmt->fetchColumn();

    $stmt = $pdo->prepare("INSERT INTO community_posts (post_id, user_id, user_name, title, content, category) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([uuid(), $userId, $name ?: 'User', $data['title'], $data['content'], $category]);

    echo json_encode(['message' => 'Post created']);
}

function getCommunityReplies() {
    global $pdo;
    $postId = $_GET['post_id'] ?? '';
    if ($postId === '') {
        throw new Exception('post_id query param is required', 400);
    }

    $stmt = $pdo->prepare("SELECT * FROM community_replies WHERE post_id = ? ORDER BY created_at ASC");
    $stmt->execute([$postId]);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

function createCommunityReply() {
    global $pdo;
    $userId = authUserId();
    $data = getRequestData();
    if (empty($data['post_id']) || empty($data['content'])) {
        throw new Exception('post_id and content are required', 400);
    }

    $userStmt = $pdo->prepare("SELECT name FROM users WHERE user_id = ?");
    $userStmt->execute([$userId]);
    $name = $userStmt->fetchColumn() ?: 'User';

    $stmt = $pdo->prepare("INSERT INTO community_replies (reply_id, post_id, user_id, user_name, content, parent_reply_id) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        uuid(),
        $data['post_id'],
        $userId,
        $name,
        $data['content'],
        $data['parent_reply_id'] ?? null
    ]);

    $postUpdateStmt = $pdo->prepare("UPDATE community_posts SET replies_count = replies_count + 1 WHERE post_id = ?");
    $postUpdateStmt->execute([$data['post_id']]);

    echo json_encode(['message' => 'Reply added']);
}

function getBookmarks() {
    global $pdo;
    $userId = authUserId();
    $stmt = $pdo->prepare("SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC");
    $stmt->execute([$userId]);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

function addBookmark() {
    global $pdo;
    $userId = authUserId();
    $data = getRequestData();
    if (empty($data['content_type']) || empty($data['content_id']) || empty($data['title'])) {
        throw new Exception('content_type, content_id and title are required', 400);
    }

    $check = $pdo->prepare("SELECT bookmark_id FROM bookmarks WHERE user_id = ? AND content_type = ? AND content_id = ?");
    $check->execute([$userId, $data['content_type'], $data['content_id']]);
    if ($check->fetch(PDO::FETCH_ASSOC)) {
        echo json_encode(['message' => 'Already bookmarked']);
        return;
    }

    $stmt = $pdo->prepare("INSERT INTO bookmarks (bookmark_id, user_id, content_type, content_id, title) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([uuid(), $userId, $data['content_type'], $data['content_id'], $data['title']]);
    echo json_encode(['message' => 'Bookmarked']);
}

function removeBookmark() {
    global $pdo;
    $userId = authUserId();
    $data = getRequestData();
    if (empty($data['content_type']) || empty($data['content_id'])) {
        throw new Exception('content_type and content_id are required', 400);
    }

    $stmt = $pdo->prepare("DELETE FROM bookmarks WHERE user_id = ? AND content_type = ? AND content_id = ?");
    $stmt->execute([$userId, $data['content_type'], $data['content_id']]);
    echo json_encode(['message' => 'Bookmark removed']);
}

function getNotifications() {
    global $pdo;
    $userId = authUserId();
    $stmt = $pdo->prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC");
    $stmt->execute([$userId]);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

function markNotificationsRead() {
    global $pdo;
    $userId = authUserId();
    $stmt = $pdo->prepare("UPDATE notifications SET `read` = 1 WHERE user_id = ?");
    $stmt->execute([$userId]);
    echo json_encode(['message' => 'All notifications marked as read']);
}

function getDashboardStats() {
    global $pdo;
    $userId = authUserId();

    $enrollCountStmt = $pdo->prepare("SELECT COUNT(*) FROM enrollments WHERE user_id = ?");
    $enrollCountStmt->execute([$userId]);
    $totalEnrollments = (int)$enrollCountStmt->fetchColumn();

    $completedStmt = $pdo->prepare("SELECT COUNT(*) FROM enrollments WHERE user_id = ? AND completed = 1");
    $completedStmt->execute([$userId]);
    $completedCourses = (int)$completedStmt->fetchColumn();

    $userStmt = $pdo->prepare("SELECT pregnancy_week, due_date FROM users WHERE user_id = ?");
    $userStmt->execute([$userId]);
    $user = $userStmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'total_enrollments' => $totalEnrollments,
        'completed_courses' => $completedCourses,
        'pregnancy_week' => $user['pregnancy_week'] ?? 0,
        'due_date' => $user['due_date'] ?? null
    ]);
}

function subscribeNewsletter() {
    global $pdo;
    $data = getRequestData();
    if (empty($data['email'])) {
        throw new Exception('email is required', 400);
    }

    $stmt = $pdo->prepare("INSERT INTO newsletter (subscription_id, email) VALUES (?, ?)");
    $stmt->execute([uuid(), strtolower(trim($data['email']))]);
    echo json_encode(['message' => 'Subscribed']);
}

function createCheckout() {
    global $pdo, $stripe_publishable_key;
    $userId = authUserId();
    $data = getRequestData();
    if (empty($data['course_id'])) {
        throw new Exception('course_id is required', 400);
    }

    $courseStmt = $pdo->prepare("SELECT course_id, title, price, is_free FROM courses WHERE course_id = ?");
    $courseStmt->execute([$data['course_id']]);
    $course = $courseStmt->fetch(PDO::FETCH_ASSOC);
    if (!$course) {
        throw new Exception('Course not found', 404);
    }
    if ((int)$course['is_free'] === 1 || (float)$course['price'] <= 0) {
        throw new Exception('This is a free course, no checkout needed', 400);
    }

    $sessionId = 'sess_' . bin2hex(random_bytes(8));
    $gateway = 'demo';
    $paymentUrl = 'http://localhost/converted_app/frontend/index.html#payment-success';

    if (stripeEnabled()) {
        $originUrl = !empty($data['origin_url']) ? rtrim($data['origin_url'], '/') : 'http://localhost/converted_app/frontend';
        $successUrl = $originUrl . '/index.html?session_id={CHECKOUT_SESSION_ID}#payment-success';
        $cancelUrl = $originUrl . '/index.html#courses';
        $stripeSession = stripeApiRequest('POST', 'checkout/sessions', [
            'mode' => 'payment',
            'success_url' => $successUrl,
            'cancel_url' => $cancelUrl,
            'line_items[0][price_data][currency]' => 'usd',
            'line_items[0][price_data][product_data][name]' => $course['title'],
            'line_items[0][price_data][unit_amount]' => (int)round(((float)$course['price']) * 100),
            'line_items[0][quantity]' => 1,
            'metadata[user_id]' => $userId,
            'metadata[course_id]' => $course['course_id']
        ]);

        $sessionId = $stripeSession['id'];
        $paymentUrl = $stripeSession['url'] ?? $paymentUrl;
        $gateway = 'stripe';
    }

    $paymentStmt = $pdo->prepare("INSERT INTO payment_transactions (transaction_id, session_id, user_id, course_id, amount, currency, payment_status, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $paymentStmt->execute([
        uuid(),
        $sessionId,
        $userId,
        $course['course_id'],
        $course['price'],
        'USD',
        'pending',
        'initiated'
    ]);

    echo json_encode([
        'session_id' => $sessionId,
        'payment_url' => $paymentUrl,
        'gateway' => $gateway,
        'publishable_key' => $stripe_publishable_key,
        'message' => $gateway === 'stripe'
            ? 'Stripe checkout created. Redirect user to payment_url.'
            : 'Demo checkout session created. Use payment_status to complete.'
    ]);
}

function getPaymentStatus() {
    global $pdo;
    $userId = authUserId();
    $sessionId = $_GET['session_id'] ?? '';
    if ($sessionId === '') {
        throw new Exception('session_id query param is required', 400);
    }

    $txnStmt = $pdo->prepare("SELECT * FROM payment_transactions WHERE session_id = ? AND user_id = ?");
    $txnStmt->execute([$sessionId, $userId]);
    $transaction = $txnStmt->fetch(PDO::FETCH_ASSOC);
    if (!$transaction) {
        throw new Exception('Payment session not found', 404);
    }

    $paid = $transaction['payment_status'] === 'paid';
    if (!$paid && stripeEnabled()) {
        $stripeSession = stripeApiRequest('GET', 'checkout/sessions/' . rawurlencode($sessionId));
        $paid = ($stripeSession['payment_status'] ?? '') === 'paid';
    }

    if (!$paid && !stripeEnabled()) {
        $paid = true;
    }

    if ($paid && $transaction['payment_status'] !== 'paid') {
        $updateTxn = $pdo->prepare("UPDATE payment_transactions SET payment_status = 'paid', status = 'completed' WHERE session_id = ?");
        $updateTxn->execute([$sessionId]);

        $enrollCheck = $pdo->prepare("SELECT enrollment_id FROM enrollments WHERE user_id = ? AND course_id = ?");
        $enrollCheck->execute([$userId, $transaction['course_id']]);
        if (!$enrollCheck->fetch(PDO::FETCH_ASSOC)) {
            $enrollStmt = $pdo->prepare("INSERT INTO enrollments (enrollment_id, user_id, course_id) VALUES (?, ?, ?)");
            $enrollStmt->execute([uuid(), $userId, $transaction['course_id']]);
        }

        $notifStmt = $pdo->prepare("INSERT INTO notifications (notification_id, user_id, title, message) VALUES (?, ?, ?, ?)");
        $notifStmt->execute([uuid(), $userId, 'Payment successful', 'Your payment was successful and enrollment is active.']);
        $transaction['payment_status'] = 'paid';
        $transaction['status'] = 'completed';
    } elseif (!$paid) {
        $transaction['payment_status'] = 'pending';
        $transaction['status'] = 'initiated';
    }

    echo json_encode([
        'session_id' => $sessionId,
        'payment_status' => $transaction['payment_status'],
        'status' => $transaction['status']
    ]);
}

function getCertificate() {
    global $pdo;
    $userId = authUserId();
    $courseId = $_GET['course_id'] ?? '';
    if ($courseId === '') {
        throw new Exception('course_id query param is required', 400);
    }

    $enrollStmt = $pdo->prepare("SELECT completed, completed_at FROM enrollments WHERE user_id = ? AND course_id = ?");
    $enrollStmt->execute([$userId, $courseId]);
    $enrollment = $enrollStmt->fetch(PDO::FETCH_ASSOC);
    if (!$enrollment || (int)$enrollment['completed'] !== 1) {
        throw new Exception('Course not completed yet', 400);
    }

    $userStmt = $pdo->prepare("SELECT name FROM users WHERE user_id = ?");
    $userStmt->execute([$userId]);
    $name = $userStmt->fetchColumn() ?: 'Learner';

    $courseStmt = $pdo->prepare("SELECT title FROM courses WHERE course_id = ?");
    $courseStmt->execute([$courseId]);
    $title = $courseStmt->fetchColumn() ?: 'Course';

    $completedAt = $enrollment['completed_at'] ?: date('Y-m-d H:i:s');
    $mode = $_GET['mode'] ?? 'pdf';
    if ($mode !== 'pdf') {
        echo json_encode([
            'certificate_text' => 'Certificate of Completion',
            'recipient' => $name,
            'course' => $title,
            'completed_at' => $completedAt
        ]);
        return;
    }

    $pdf = buildSimpleCertificatePdf($name, $title, $completedAt);
    header_remove('Content-Type');
    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="certificate_' . preg_replace('/[^a-z0-9_\-]/i', '_', $title) . '.pdf"');
    echo $pdf;
    exit;
}

function buildSimpleCertificatePdf($recipient, $courseTitle, $completedAt) {
    $lines = [
        'Certificate of Completion',
        '',
        'This certifies that',
        $recipient,
        '',
        'has successfully completed',
        $courseTitle,
        '',
        'Completed on: ' . $completedAt,
        '',
        'BabyCare Learning Platform'
    ];

    $content = "BT /F1 28 Tf 100 760 Td (" . pdfEscape($lines[0]) . ") Tj ET\n";
    $y = 700;
    for ($i = 1; $i < count($lines); $i++) {
        $size = ($i === 3 || $i === 6) ? 22 : 14;
        $content .= "BT /F1 {$size} Tf 100 {$y} Td (" . pdfEscape($lines[$i]) . ") Tj ET\n";
        $y -= 34;
    }

    $objects = [];
    $objects[] = "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj";
    $objects[] = "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj";
    $objects[] = "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj";
    $objects[] = "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj";
    $objects[] = "5 0 obj << /Length " . strlen($content) . " >> stream\n" . $content . "endstream endobj";

    $pdf = "%PDF-1.4\n";
    $offsets = [0];
    foreach ($objects as $obj) {
        $offsets[] = strlen($pdf);
        $pdf .= $obj . "\n";
    }

    $xrefPos = strlen($pdf);
    $pdf .= "xref\n0 " . (count($objects) + 1) . "\n";
    $pdf .= "0000000000 65535 f \n";
    for ($i = 1; $i < count($offsets); $i++) {
        $pdf .= str_pad((string)$offsets[$i], 10, '0', STR_PAD_LEFT) . " 00000 n \n";
    }
    $pdf .= "trailer << /Size " . (count($objects) + 1) . " /Root 1 0 R >>\n";
    $pdf .= "startxref\n" . $xrefPos . "\n%%EOF";
    return $pdf;
}

function pdfEscape($text) {
    $text = str_replace("\\", "\\\\", $text);
    $text = str_replace("(", "\\(", $text);
    $text = str_replace(")", "\\)", $text);
    return preg_replace('/[^\x20-\x7E]/', ' ', $text);
}
?>