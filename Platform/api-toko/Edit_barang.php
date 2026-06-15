<?php
error_reporting(0);
ini_set('display_errors', 0);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

include 'koneksi.php';

$token_dikirim = $_POST['token'] ?? '';

if ($token_dikirim === '') {
    http_response_code(401);
    die(json_encode(["status" => "error", "pesan" => "Akses Ditolak! Token tidak disertakan."]));
}

$cek_token = mysqli_query($koneksi, "SELECT id FROM users WHERE token='$token_dikirim'");
if (mysqli_num_rows($cek_token) === 0) {
    http_response_code(401);
    die(json_encode(["status" => "error", "pesan" => "Akses Ditolak! Token Invalid."]));
}

$id    = mysqli_real_escape_string($koneksi, $_POST['id'] ?? '');
$nama  = mysqli_real_escape_string($koneksi, $_POST['nama_barang'] ?? '');
$harga = mysqli_real_escape_string($koneksi, $_POST['harga'] ?? '');

if (!$id || !$nama || !$harga) {
    echo json_encode(["status" => "error", "pesan" => "Data tidak lengkap"]);
    exit;
}

$gambar_sql = '';

if (isset($_FILES['gambar']) && $_FILES['gambar']['error'] === UPLOAD_ERR_OK) {
    $upload_dir = __DIR__ . '/uploads/';
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0755, true);
    }

    $allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    $file_type     = mime_content_type($_FILES['gambar']['tmp_name']);

    if (!in_array($file_type, $allowed_types)) {
        echo json_encode(["status" => "error", "pesan" => "Format file tidak didukung."]);
        exit;
    }

    $hasil_lama = mysqli_query($koneksi, "SELECT gambar FROM barang WHERE id='$id'");
    $baris_lama = mysqli_fetch_assoc($hasil_lama);
    if ($baris_lama && $baris_lama['gambar']) {
        $file_lama = $upload_dir . $baris_lama['gambar'];
        if (file_exists($file_lama)) unlink($file_lama);
    }

    $ekstensi  = pathinfo($_FILES['gambar']['name'], PATHINFO_EXTENSION);
    $nama_file = uniqid('barang_', true) . '.' . $ekstensi;
    $tujuan    = $upload_dir . $nama_file;

    if (!move_uploaded_file($_FILES['gambar']['tmp_name'], $tujuan)) {
        echo json_encode(["status" => "error", "pesan" => "Gagal menyimpan gambar."]);
        exit;
    }

    $gambar_sql = ", gambar='$nama_file'";
}

$sql = "UPDATE barang SET nama_barang='$nama', harga='$harga'$gambar_sql WHERE id='$id'";

if (mysqli_query($koneksi, $sql)) {
    echo json_encode(["status" => "success", "pesan" => "Barang berhasil diupdate!"]);
} else {
    echo json_encode(["status" => "error", "pesan" => mysqli_error($koneksi)]);
}
?>