<?php
include "koneksi.php";

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$json_data = file_get_contents("php://input");
$data      = json_decode($json_data, true);

if (!isset($data['username']) || !isset($data['password'])) {
    http_response_code(400);
    die(json_encode(["status" => "error", "pesan" => "Username dan password wajib diisi!"]));
}

$username = $data['username'];
$password = $data['password'];

$stmt = mysqli_prepare($koneksi, "SELECT * FROM users WHERE username = ?");
mysqli_stmt_bind_param($stmt, "s", $username);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

if (mysqli_num_rows($result) > 0) {
    $user = mysqli_fetch_assoc($result);

    if ($password === $user['password']) {
        $token = bin2hex(random_bytes(32));

        $stmt2 = mysqli_prepare($koneksi, "UPDATE users SET token = ? WHERE id = ?");
        mysqli_stmt_bind_param($stmt2, "si", $token, $user['id']);
        mysqli_stmt_execute($stmt2);

        echo json_encode([
            "status" => "success",
            "pesan"  => "Login berhasil! Selamat datang, " . $user['username'],
            "token"  => $token
        ]);
    } else {
        http_response_code(401);
        echo json_encode(["status" => "error", "pesan" => "Username atau Password salah!"]);
    }
} else {
    http_response_code(401);
    echo json_encode(["status" => "error", "pesan" => "Username atau Password salah!"]);
}
?>