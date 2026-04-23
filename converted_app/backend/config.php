<?php
// config.php - Database configuration

$host = 'localhost';
$dbname = 'babycare';
$username = 'root'; // Change as needed
$password = ''; // Change as needed

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}

// JWT Secret
$jwt_secret = 'your-secret-key'; // Change this in production
$stripe_secret_key = ''; // Add your Stripe secret key (sk_...)
$stripe_publishable_key = ''; // Optional publishable key (pk_...)

// Function to generate JWT (simplified)
function generateJWT($payload) {
    global $jwt_secret;
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $payload = json_encode($payload);
    $headerEncoded = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $payloadEncoded = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
    $signature = hash_hmac('sha256', $headerEncoded . "." . $payloadEncoded, $jwt_secret, true);
    $signatureEncoded = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    return $headerEncoded . "." . $payloadEncoded . "." . $signatureEncoded;
}

// Function to verify JWT (simplified)
function verifyJWT($token) {
    global $jwt_secret;
    $parts = explode('.', $token);
    if (count($parts) !== 3) return false;
    $signature = hash_hmac('sha256', $parts[0] . "." . $parts[1], $jwt_secret, true);
    $expectedSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    return hash_equals($expectedSignature, $parts[2]);
}

// Function to get user from token
function getUserFromToken() {
    $headers = getallheaders();
    if (!isset($headers['Authorization'])) return null;
    $token = str_replace('Bearer ', '', $headers['Authorization']);
    if (!verifyJWT($token)) return null;
    $payload = json_decode(base64_decode(str_replace('_', '/', str_replace('-', '+', explode('.', $token)[1]))), true);
    return $payload;
}

function stripeEnabled() {
    global $stripe_secret_key;
    return is_string($stripe_secret_key) && strpos($stripe_secret_key, 'sk_') === 0;
}

function stripeApiRequest($method, $path, $params = []) {
    global $stripe_secret_key;

    if (!stripeEnabled()) {
        throw new Exception('Stripe is not configured on this server', 500);
    }

    $url = 'https://api.stripe.com/v1/' . ltrim($path, '/');
    $ch = curl_init();

    $headers = [
        'Authorization: Bearer ' . $stripe_secret_key
    ];

    if ($method === 'GET' && !empty($params)) {
        $url .= '?' . http_build_query($params);
    }

    $options = [
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 30,
        CURLOPT_HTTPHEADER => $headers
    ];

    if ($method === 'POST') {
        $options[CURLOPT_POST] = true;
        $options[CURLOPT_POSTFIELDS] = http_build_query($params);
    }

    curl_setopt_array($ch, $options);
    $body = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);

    if ($body === false) {
        throw new Exception('Stripe request failed: ' . $error, 502);
    }

    $decoded = json_decode($body, true);
    if ($status >= 400) {
        $msg = $decoded['error']['message'] ?? 'Stripe API error';
        throw new Exception($msg, 502);
    }

    if (!is_array($decoded)) {
        throw new Exception('Invalid Stripe response', 502);
    }
    return $decoded;
}
?>