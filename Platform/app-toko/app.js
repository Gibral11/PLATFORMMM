// =====================================================
// GUARD: Cek token
// =====================================================
var myToken = null;

document.addEventListener('DOMContentLoaded', function () {
    myToken = localStorage.getItem('token_toko');
    if (!myToken) {
        window.location.replace('login.html');
        return;
    }
    loadBarang();
});

function getToken() {
    if (!myToken) myToken = localStorage.getItem('token_toko');
    return myToken;
}

const BASE_URL = 'http://localhost/PLATFORM/api-toko';

// =====================================================
// TOAST NOTIFICATION
// =====================================================
function showToast(pesan, tipe = 'success') {
    const existing = document.getElementById('toast-notif');
    if (existing) existing.remove();

    const warna = tipe === 'success' ? 'bg-emerald-500' : 'bg-red-500';
    const icon = tipe === 'success'
        ? `<svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>`;

    const toast = document.createElement('div');
    toast.id = 'toast-notif';
    toast.className = `fixed top-1/2 left-1/2 z-[9999] flex items-center gap-4 ${warna} text-white text-base font-semibold px-8 py-4 rounded-2xl shadow-xl transition-all duration-300 opacity-0 -translate-x-1/2 -translate-y-1/2 scale-95`;
    toast.innerHTML = `${icon}<span>${pesan}</span>`;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translate(-50%, -50%) scale(1)';
    });

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translate(-50%, -50%) scale(0.95)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// =====================================================
// LOAD BARANG
// =====================================================
function loadBarang() {
    fetch(BASE_URL + '/get_barang.php', { cache: 'no-store' })
        .then(res => res.json())
        .then(data => {
            const tbody = document.getElementById('tabel-barang');
            tbody.innerHTML = '';
            if (data.status === 'success' && data.data.length > 0) {
                data.data.forEach(item => {
                    const hargaFormatted = 'Rp ' + parseInt(item.harga).toLocaleString('id-ID');
                    const gambarHtml = item.gambar
                        ? `<img src="${BASE_URL}/uploads/${item.gambar}" alt="${item.nama_barang}" class="h-12 w-12 object-cover rounded-lg mx-auto">`
                        : `<span class="text-gray-300 text-xs">—</span>`;
                    tbody.innerHTML += `<tr class="border-b hover:bg-gray-50">
                        <td class="py-3 px-2 text-center">${item.id}</td>
                        <td class="py-3 px-2 text-center">${gambarHtml}</td>
                        <td class="py-3 px-2 text-center">${item.nama_barang}</td>
                        <td class="py-3 px-2 text-center">${hargaFormatted}</td>
                        <td class="py-3 px-2 text-center">
                            <button onclick="bukaModalEdit(${item.id}, '${item.nama_barang}', ${item.harga}, '${item.gambar || ''}')" class="bg-yellow-400 hover:bg-yellow-500 text-white p-2 rounded mr-1">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                            </button>
                            <button onclick="bukaModalHapus(${item.id})" class="bg-red-500 hover:bg-red-600 text-white p-2 rounded">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </td>
                    </tr>`;
                });
            } else {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center py-6 text-gray-400">Tidak ada data barang.</td></tr>';
            }
        })
        .catch(err => showToast('Gagal memuat data!', 'error'));
}

// =====================================================
// TAMBAH BARANG
// =====================================================
function tambahBarang() {
    const nama   = document.getElementById('nama').value.trim();
    const harga  = document.getElementById('harga').value.trim();
    const gambar = document.getElementById('gambar').files[0];

    if (!nama || !harga) {
        showToast('Nama barang dan harga wajib diisi!', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('token',       getToken());
    formData.append('nama_barang', nama);
    formData.append('harga',       harga);
    if (gambar) formData.append('gambar', gambar);

    fetch(BASE_URL + '/tambah_barang.php', {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        showToast(data.pesan, data.status === 'success' ? 'success' : 'error');
        if (data.status === 'success') {
            document.getElementById('nama').value   = '';
            document.getElementById('harga').value  = '';
            document.getElementById('gambar').value = '';
            loadBarang();
        }
    })
    .catch(err => showToast('Terjadi kesalahan!', 'error'));
}

// =====================================================
// HAPUS BARANG
// =====================================================
var idHapus = null;

function bukaModalHapus(id) {
    idHapus = id;
    document.getElementById('modal-konfirmasi').classList.remove('hidden');
    document.getElementById('konfirmasi-ok').onclick = function() {
        hapusBarang(idHapus);
    };
}

function tutupModalKonfirmasi() {
    document.getElementById('modal-konfirmasi').classList.add('hidden');
    idHapus = null;
}

function hapusBarang(id) {
    fetch(BASE_URL + '/hapus_barang.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: getToken(), id: id })
    })
    .then(res => res.json())
    .then(data => {
        tutupModalKonfirmasi();
        showToast(data.pesan, data.status === 'success' ? 'success' : 'error');
        if (data.status === 'success') loadBarang();
    })
    .catch(err => showToast('Terjadi kesalahan!', 'error'));
}

// =====================================================
// EDIT BARANG
// =====================================================
function bukaModalEdit(id, nama, harga, gambar) {
    document.getElementById('edit-id').value     = id;
    document.getElementById('edit-nama').value   = nama;
    document.getElementById('edit-harga').value  = harga;
    document.getElementById('edit-gambar').value = '';

    const previewContainer = document.getElementById('edit-preview-container');
    const previewImg       = document.getElementById('edit-preview');
    if (gambar) {
        previewImg.src = BASE_URL + '/uploads/' + gambar;
        previewContainer.classList.remove('hidden');
    } else {
        previewContainer.classList.add('hidden');
    }

    document.getElementById('modal-edit').classList.remove('hidden');
}

function tutupModalEdit() {
    document.getElementById('modal-edit').classList.add('hidden');
}

function simpanEdit() {
    const id     = document.getElementById('edit-id').value;
    const nama   = document.getElementById('edit-nama').value.trim();
    const harga  = document.getElementById('edit-harga').value.trim();
    const gambar = document.getElementById('edit-gambar').files[0];

    if (!nama || !harga) {
        showToast('Nama dan harga wajib diisi!', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('token',       getToken());
    formData.append('id',          id);
    formData.append('nama_barang', nama);
    formData.append('harga',       harga);
    if (gambar) formData.append('gambar', gambar);

    fetch(BASE_URL + '/Edit_barang.php', {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        tutupModalEdit();
        showToast(data.pesan, data.status === 'success' ? 'success' : 'error');
        if (data.status === 'success') loadBarang();
    })
    .catch(err => showToast('Terjadi kesalahan!', 'error'));
}

// =====================================================
// LOGOUT
// =====================================================
function logout() {
    if (confirm('Yakin ingin logout?')) {
        localStorage.removeItem('token_toko');
        window.location.replace('login.html');
    }
}