let currentPage = 1;
const itemsPerPage = 5;
let filteredData = [];
let sortColumn = null;
let sortDirection = 'asc';

// Fungsi untuk menentukan greeting berdasarkan waktu lokal
function getGreeting() {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 11) {
        return "Selamat pagi";
    } else if (hour >= 11 && hour < 15) {
        return "Selamat siang";
    } else if (hour >= 15 && hour < 18) {
        return "Selamat sore";
    } else {
        return "Selamat malam";
    }
}

// Fungsi untuk logout
function logout() {
    if (confirm('Apakah Anda yakin ingin keluar?')) {
        localStorage.removeItem('loggedInUser');
        window.location.href = 'index.html';
    }
}

// Fungsi untuk check authentication
function checkAuth() {
    const user = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!user) {
        window.location.href = 'index.html';
        return null;
    }
    return user;
}

// STOK TABLE FUNCTIONS
function filterData(searchTerm, jenisFilter) {
    if (typeof dataBahanAjar === 'undefined') return [];
    
    return dataBahanAjar.filter(item => {
        const matchSearch = searchTerm === '' || 
            item.kodeBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.namaBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.kodeLokasi.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchJenis = jenisFilter === '' || item.jenisBarang === jenisFilter;
        
        return matchSearch && matchJenis;
    });
}

function sortData(data, column, direction) {
    return [...data].sort((a, b) => {
        let valA = a[column];
        let valB = b[column];
        
        if (column === 'stok' || column === 'edisi') {
            valA = parseInt(valA);
            valB = parseInt(valB);
        } else {
            valA = valA.toString().toLowerCase();
            valB = valB.toString().toLowerCase();
        }
        
        if (direction === 'asc') {
            return valA > valB ? 1 : valA < valB ? -1 : 0;
        } else {
            return valA < valB ? 1 : valA > valB ? -1 : 0;
        }
    });
}

function populateStokTable(data, page = 1) {
    const tbody = document.querySelector('#stok-table tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedData = data.slice(start, end);
    
    if (paginatedData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 30px; color: #999;">Tidak ada data yang ditemukan</td></tr>';
        return;
    }
    
    paginatedData.forEach(item => {
        const row = tbody.insertRow();
        row.insertCell().textContent = item.kodeLokasi;
        row.insertCell().textContent = item.kodeBarang;
        row.insertCell().textContent = item.namaBarang;
        row.insertCell().textContent = item.jenisBarang;
        row.insertCell().textContent = item.edisi;
        row.insertCell().textContent = item.stok.toLocaleString('id-ID');
        row.insertCell().innerHTML = item.cover ? 
            `<img src="${item.cover}" alt="Cover" style="width: 50px;">` : 
            '<span style="color: #999;">N/A</span>';
        
        // Action buttons
        const actionCell = row.insertCell();
        actionCell.innerHTML = `
            <div class="action-buttons">
                <button class="action-btn edit-btn" onclick="editStok('${item.kodeBarang}')">Edit</button>
                <button class="action-btn delete-btn" onclick="deleteStok('${item.kodeBarang}')">Hapus</button>
            </div>
        `;
    });
    
    updateTableInfo(data.length, start + 1, Math.min(end, data.length));
    renderPagination(data.length, page);
}

function updateTableInfo(total, start, end) {
    const showingCount = document.getElementById('showing-count');
    const totalCount = document.getElementById('total-count');
    
    if (showingCount && totalCount) {
        showingCount.textContent = total > 0 ? `${start}-${end}` : '0';
        totalCount.textContent = total;
    }
}

function renderPagination(totalItems, currentPageNum) {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;
    
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = `
        <button onclick="changePage(${currentPageNum - 1})" ${currentPageNum === 1 ? 'disabled' : ''}>
            ← Prev
        </button>
    `;
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPageNum - 1 && i <= currentPageNum + 1)) {
            html += `
                <button onclick="changePage(${i})" class="${i === currentPageNum ? 'active' : ''}">
                    ${i}
                </button>
            `;
        } else if (i === currentPageNum - 2 || i === currentPageNum + 2) {
            html += '<span>...</span>';
        }
    }
    
    html += `
        <button onclick="changePage(${currentPageNum + 1})" ${currentPageNum === totalPages ? 'disabled' : ''}>
            Next →
        </button>
    `;
    
    pagination.innerHTML = html;
}

function changePage(page) {
    currentPage = page;
    populateStokTable(filteredData, page);
}

function addNewStockRow() {
    const modal = document.getElementById('stok-modal');
    const modalTitle = document.getElementById('modal-title');
    const form = document.getElementById('stok-form');
    
    modalTitle.textContent = 'Tambah Bahan Ajar';
    form.reset();
    form.dataset.mode = 'add';
    
    modal.style.display = 'block';
}

function editStok(kodeBarang) {
    const item = dataBahanAjar.find(i => i.kodeBarang === kodeBarang);
    if (!item) return;
    
    const modal = document.getElementById('stok-modal');
    const modalTitle = document.getElementById('modal-title');
    const form = document.getElementById('stok-form');
    
    modalTitle.textContent = 'Edit Bahan Ajar';
    form.dataset.mode = 'edit';
    form.dataset.originalKode = kodeBarang;
    
    document.getElementById('modal-kodeLokasi').value = item.kodeLokasi;
    document.getElementById('modal-kodeBarang').value = item.kodeBarang;
    document.getElementById('modal-namaBarang').value = item.namaBarang;
    document.getElementById('modal-jenisBarang').value = item.jenisBarang;
    document.getElementById('modal-edisi').value = item.edisi;
    document.getElementById('modal-stok').value = item.stok;
    
    modal.style.display = 'block';
}

function deleteStok(kodeBarang) {
    if (!confirm('Apakah Anda yakin ingin menghapus bahan ajar ini?')) {
        return;
    }
    
    const index = dataBahanAjar.findIndex(i => i.kodeBarang === kodeBarang);
    if (index > -1) {
        dataBahanAjar.splice(index, 1);
        refreshStokTable();
        alert('Bahan ajar berhasil dihapus');
    }
}

function refreshStokTable() {
    const searchTerm = document.getElementById('search-stok')?.value || '';
    const jenisFilter = document.getElementById('filter-jenis')?.value || '';
    
    filteredData = filterData(searchTerm, jenisFilter);
    
    if (sortColumn) {
        filteredData = sortData(filteredData, sortColumn, sortDirection);
    }
    
    currentPage = 1;
    populateStokTable(filteredData, currentPage);
}

// ===========================================
// DOM CONTENT LOADED
// ===========================================
document.addEventListener('DOMContentLoaded', () => {
    
    // LOGOUT FUNCTIONALITY
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // 1. LOGIN PAGE
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(event) {
            event.preventDefault();
            
            const emailInput = document.getElementById('email').value.trim();
            const passwordInput = document.getElementById('password').value.trim();
            const errorMessage = document.getElementById('error-message');

            const user = dataPengguna.find(
                u => u.email.trim() === emailInput && u.password.trim() === passwordInput
            );

            if (user) {
                localStorage.setItem('loggedInUser', JSON.stringify(user));
                window.location.href = 'dashboard.html';
            } else {
                errorMessage.textContent = "Email atau password yang Anda masukkan salah";
                errorMessage.style.display = 'block';
                
                setTimeout(() => {
                    errorMessage.style.display = 'none';
                }, 3000);
            }
        });

        const forgotModal = document.getElementById('forgot-password-modal');
        const registerModal = document.getElementById('register-modal');
        const forgotLink = document.getElementById('forgot-password-link');
        const registerLink = document.getElementById('register-link');
        const closeBtns = document.querySelectorAll('.modal .close-btn');

        if (forgotLink) forgotLink.onclick = () => { forgotModal.style.display = 'block'; }
        if (registerLink) registerLink.onclick = () => { registerModal.style.display = 'block'; }

        closeBtns.forEach(btn => {
            btn.onclick = function() {
                this.closest('.modal').style.display = 'none';
            }
        });

        window.onclick = (event) => {
            if (event.target == forgotModal) {
                forgotModal.style.display = 'none';
            }
            if (event.target == registerModal) {
                registerModal.style.display = 'none';
            }
        }
    }

    // 2. DASHBOARD PAGE
    const greetingElement = document.getElementById('greeting-message');
    if (greetingElement) {
        const user = checkAuth();
        if (!user) return;

        greetingElement.textContent = `${getGreeting()}, ${user.nama} (${user.lokasi})`;
    }
    
    // 3. TRACKING PAGE
    const trackingForm = document.getElementById('tracking-form');
    const trackingResult = document.getElementById('tracking-result');

    if (trackingForm && trackingResult) {
        const user = checkAuth();
        if (!user) return;
        
        trackingForm.addEventListener('submit', function(event) {
            event.preventDefault();
            const nomorDO = document.getElementById('nomor-do').value.trim();

            if (typeof dataTracking === 'undefined') {
                trackingResult.innerHTML = '<p class="error-message">Gagal memuat data tracking.</p>';
                return;
            }
            
            const data = dataTracking[nomorDO];
            
            if (data) {
                const perjalananReversed = [...data.perjalanan].reverse();
                
                let html = `
                    <div class="shipment-summary">
                        <h3>${data.nama}</h3>
                        <p>No. DO: <strong>${data.nomorDO}</strong></p>
                        <p>Status: <span class="status ${data.status.replace(/\s/g, '-').toLowerCase()}">${data.status}</span></p>
                        <p>Ekspedisi: <strong>${data.ekspedisi}</strong> | Tanggal Kirim: <strong>${data.tanggalKirim}</strong></p>
                        <p>Paket: <strong>${data.paket}</strong> | Total: <strong>${data.total}</strong></p>
                    </div>
                    <h4>📍 Perjalanan Paket</h4>
                    <ul class="tracking-timeline">
                `;

                perjalananReversed.forEach((step, index) => {
                    html += `
                        <li class="timeline-item ${index === 0 ? 'active' : ''}">
                            <div class="timeline-content">
                                <span class="timeline-date">${step.waktu.split(' ')[0]}</span>
                                <span class="timeline-time">${step.waktu.split(' ')[1]}</span>
                                <p>${step.keterangan}</p>
                            </div>
                        </li>
                    `;
                });

                html += `</ul>`;
                trackingResult.innerHTML = html;
            } else {
                trackingResult.innerHTML = `
                    <p class="error-message">
                        ❌ Nomor DO/Resi <strong>${nomorDO}</strong> tidak ditemukan.<br>
                        Silakan periksa kembali nomor yang Anda masukkan.
                    </p>
                `;
            }
        });
    }

    // 4. STOK PAGE
    const stokTable = document.getElementById('stok-table');
    const addStockBtn = document.getElementById('add-stock-btn');
    const searchInput = document.getElementById('search-stok');
    const filterJenis = document.getElementById('filter-jenis');
    const exportBtn = document.getElementById('export-btn');

    if (stokTable) {
        const user = checkAuth();
        if (!user) return;
        
        if (typeof dataBahanAjar !== 'undefined') {
            filteredData = [...dataBahanAjar];
            populateStokTable(filteredData, currentPage);
            
            if (searchInput) {
                searchInput.addEventListener('input', function() {
                    refreshStokTable();
                });
            }
            
            if (filterJenis) {
                filterJenis.addEventListener('change', function() {
                    refreshStokTable();
                });
            }
            
            if (exportBtn) {
                exportBtn.addEventListener('click', exportToCSV);
            }
            
            const headers = stokTable.querySelectorAll('th[data-sort]');
            headers.forEach(header => {
                header.addEventListener('click', function() {
                    const column = this.dataset.sort;
                    
                    if (sortColumn === column) {
                        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
                    } else {
                        sortColumn = column;
                        sortDirection = 'asc';
                    }
                    
                    headers.forEach(h => {
                        h.classList.remove('sort-asc', 'sort-desc');
                    });
                    this.classList.add(`sort-${sortDirection}`);
                    
                    filteredData = sortData(filteredData, sortColumn, sortDirection);
                    currentPage = 1;
                    populateStokTable(filteredData, currentPage);
                });
            });
        } else {
            alert("Gagal memuat data bahan ajar.");
        }
    }

    if (addStockBtn) {
        addStockBtn.addEventListener('click', addNewStockRow);
    }
    
    const stokModal = document.getElementById('stok-modal');
    const stokForm = document.getElementById('stok-form');
    
    if (stokModal) {
        const closeBtn = stokModal.querySelector('.close-btn');
        
        if (closeBtn) {
            closeBtn.onclick = function() {
                stokModal.style.display = 'none';
            }
        }
        
        window.onclick = function(event) {
            if (event.target == stokModal) {
                stokModal.style.display = 'none';
            }
        }
    }
    
    if (stokForm) {
        stokForm.addEventListener('submit', function(event) {
            event.preventDefault();
            
            const newStock = {
                kodeLokasi: document.getElementById('modal-kodeLokasi').value.trim(),
                kodeBarang: document.getElementById('modal-kodeBarang').value.trim(),
                namaBarang: document.getElementById('modal-namaBarang').value.trim(),
                jenisBarang: document.getElementById('modal-jenisBarang').value,
                edisi: document.getElementById('modal-edisi').value,
                stok: parseInt(document.getElementById('modal-stok').value),
                cover: null
            };
            
            const mode = stokForm.dataset.mode;
            
            if (mode === 'add') {
                if (dataBahanAjar.find(i => i.kodeBarang === newStock.kodeBarang)) {
                    alert('Kode barang sudah ada! Silakan gunakan kode yang berbeda.');
                    return;
                }
                
                dataBahanAjar.push(newStock);
                alert('Bahan ajar berhasil ditambahkan!');
            } else if (mode === 'edit') {
                const originalKode = stokForm.dataset.originalKode;
                const index = dataBahanAjar.findIndex(i => i.kodeBarang === originalKode);
                
                if (index > -1) {
                    if (originalKode !== newStock.kodeBarang) {
                        if (dataBahanAjar.find(i => i.kodeBarang === newStock.kodeBarang)) {
                            alert('Kode barang sudah ada! Silakan gunakan kode yang berbeda.');
                            return;
                        }
                    }
                    
                    dataBahanAjar[index] = newStock;
                    alert('Bahan ajar berhasil diupdate!');
                }
            }
            
            stokModal.style.display = 'none';
            refreshStokTable();
        });
    }
});