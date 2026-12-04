<?php
// Host Europe's PHP runtime forwards only to this application's loopback listener.
declare(strict_types=1);

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'HEAD') $method = 'GET';
$uri = $_SERVER['REQUEST_URI'] ?? '/';
if (!in_array($method, ['GET', 'POST'], true) || !str_starts_with($uri, '/') || str_starts_with($uri, '//') || preg_match('/[\r\n]/', $uri)) {
    http_response_code(400);
    exit('Bad request');
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 16000) {
    http_response_code(413);
    exit('Request too large');
}
$body = file_get_contents('php://input', false, null, 0, 16001);
if ($body === false || strlen($body) > 16000) {
    http_response_code(413);
    exit('Request too large');
}
$headers = [];
foreach (['HTTP_ORIGIN' => 'Origin', 'CONTENT_TYPE' => 'Content-Type', 'HTTP_COOKIE' => 'Cookie'] as $key => $name) {
    if (isset($_SERVER[$key]) && !preg_match('/[\r\n]/', $_SERVER[$key])) {
        $headers[] = $name . ': ' . $_SERVER[$key];
    }
}
$curl = curl_init('http://127.0.0.1:3102' . $uri);
curl_setopt_array($curl, [
    CURLOPT_CUSTOMREQUEST => $method,
    CURLOPT_HTTPHEADER => $headers,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_CONNECTTIMEOUT => 3,
    CURLOPT_TIMEOUT => 20,
    CURLOPT_HEADERFUNCTION => static function ($handle, string $line): int {
        $length = strlen($line);
        if (preg_match('/^(content-type|cache-control|x-content-type-options|x-frame-options|referrer-policy|x-robots-tag|content-security-policy|location|set-cookie):/i', $line)) {
            header(trim($line), false);
        }
        return $length;
    },
]);
if ($method === 'POST') {
    curl_setopt($curl, CURLOPT_POSTFIELDS, $body);
}
$response = curl_exec($curl);
if ($response === false) {
    http_response_code(503);
    header('Content-Type: text/plain; charset=utf-8');
    exit('Service temporarily unavailable');
}
http_response_code((int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE));
echo $response;
