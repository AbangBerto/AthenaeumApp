// Data catatan & Visual
let libraryData = JSON.parse(localStorage.getItem('libraryBukuV2')) || {};
let classicBgImageData = localStorage.getItem('libraryClassicBg') || null;

let activeBook = null;
let activeNoteIndex = -1; 
let currentPageView = 'add-book'; 
let previousPage = 'add-book'; 

// --- NAVIGASI HALAMAN ---
function sembunyikanSemuaHalaman() {
    const views = ['view-add-book', 'view-book-list', 'view-note-editor', 'view-note-reader', 'view-settings'];
    views.forEach(id => document.getElementById(id).style.display = 'none');
}

// --- SIDEBAR BUKU ---
function renderSidebar() {
    const listBuku = document.getElementById('bookList');
    listBuku.innerHTML = '';
    const sortedTitles = Object.keys(libraryData).sort((a, b) => a.localeCompare(b));

    for (let judul of sortedTitles) {
        let li = document.createElement('li');
        li.className = 'book-item-container' + (judul === activeBook ? ' active' : '');
        
        let titleSpan = document.createElement('span');
        titleSpan.className = 'book-item-title';
        titleSpan.innerHTML = `<i class="fas fa-book-open"></i> ${judul}`;
        titleSpan.onclick = () => bukaDaftarCatatan(judul);
        
        let deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete-book';
        deleteBtn.innerHTML = `<i class="fas fa-trash-alt"></i>`;
        deleteBtn.onclick = (e) => { e.stopPropagation(); hapusBuku(judul); };
        
        li.appendChild(titleSpan);
        li.appendChild(deleteBtn);
        listBuku.appendChild(li);
    }
}

function bukaHalamanTambahBuku() {
    activeBook = null;
    currentPageView = 'add-book';
    renderSidebar();
    sembunyikanSemuaHalaman();
    document.getElementById('view-add-book').style.display = 'block';
    document.getElementById('inputJudulBuku').value = '';
}

function simpanBukuBaru() {
    const judul = document.getElementById('inputJudulBuku').value.trim();
    if (!judul) return alert("Judul buku wajib diisi!");
    if (libraryData[judul]) return alert("Buku ini sudah ada!");

    libraryData[judul] = []; 
    simpanData();
    bukaDaftarCatatan(judul);
}

function hapusBuku(judul) {
    if (confirm(`Hapus Volume "${judul}" beserta isinya permanen?`)) {
        delete libraryData[judul];
        simpanData();
        if (activeBook === judul) bukaHalamanTambahBuku();
        else renderSidebar();
    }
}

// --- DAFTAR CATATAN ---
function bukaDaftarCatatan(judul) {
    activeBook = judul;
    currentPageView = 'book-list';
    renderSidebar();
    sembunyikanSemuaHalaman();
    document.getElementById('view-book-list').style.display = 'block';
    document.getElementById('judulBukuList').textContent = judul;
    
    const catatan = libraryData[judul] || [];
    document.getElementById('infoTotalCatatan').textContent = `${catatan.length} Fragments inscribed`;
    
    const container = document.getElementById('notesContainer');
    container.innerHTML = '';

    if (catatan.length === 0) {
        container.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;"><p>Buku ini masih kosong.</p></div>`;
        return;
    }

    catatan.forEach((note, index) => {
        let card = document.createElement('div');
        card.className = 'note-card';
        card.onclick = () => bukaHalamanPembaca(index); 
        card.innerHTML = `
            <div class="note-meta"><i class="fas fa-bookmark"></i> ${note.bab} ${note.halaman ? ' • Hal: '+note.halaman : ''}</div>
            <div class="note-preview">${note.isi}</div>
        `;
        container.appendChild(card);
    });
}

// --- EDITOR ---
function bukaHalamanEditor(index) {
    activeNoteIndex = index;
    currentPageView = 'editor';
    sembunyikanSemuaHalaman();
    document.getElementById('view-note-editor').style.display = 'block';
    
    if (index === -1) {
        document.getElementById('editorTitle').textContent = "Inscribe New Fragment";
        document.getElementById('inputBab').value = '';
        document.getElementById('inputHalaman').value = '';
        document.getElementById('inputIsi').value = '';
    } else {
        const note = libraryData[activeBook][index];
        document.getElementById('editorTitle').textContent = "Modify Fragment";
        document.getElementById('inputBab').value = note.bab;
        document.getElementById('inputHalaman').value = note.halaman;
        document.getElementById('inputIsi').value = note.isi;
    }
}

function simpanCatatan() {
    const bab = document.getElementById('inputBab').value.trim();
    const halaman = document.getElementById('inputHalaman').value.trim();
    const isi = document.getElementById('inputIsi').value.trim();

    if (!bab || !isi) return alert("Bab dan Isi wajib diisi!");

    const catatanBaru = { bab, halaman, isi };
    if (activeNoteIndex === -1) libraryData[activeBook].unshift(catatanBaru);
    else libraryData[activeBook][activeNoteIndex] = catatanBaru; 
    
    simpanData();
    bukaDaftarCatatan(activeBook); 
}

// --- PEMBACA ---
function bukaHalamanPembaca(index) {
    activeNoteIndex = index;
    currentPageView = 'reader';
    const note = libraryData[activeBook][index];
    
    sembunyikanSemuaHalaman();
    document.getElementById('view-note-reader').style.display = 'block';
    
    document.getElementById('readerMeta').innerHTML = `<i class="fas fa-bookmark"></i> ${note.bab} ${note.halaman ? ' • Hal: '+note.halaman : ''}`;
    document.getElementById('readerContent').textContent = note.isi;
    document.querySelector('.main-content').scrollTo({ top: 0, behavior: 'smooth' });
}

function editCatatanAktif() { bukaHalamanEditor(activeNoteIndex); }

function hapusCatatan() {
    if (confirm("Hapus fragmen ini permanen?")) {
        libraryData[activeBook].splice(activeNoteIndex, 1);
        simpanData();
        bukaDaftarCatatan(activeBook);
    }
}

// --- SETTINGS VISUAL ---
function bukaHalamanSettings() {
    previousPage = currentPageView;
    activeBook = null;
    renderSidebar();
    sembunyikanSemuaHalaman();
    document.getElementById('view-settings').style.display = 'block';
    renderPreviewSettings();
}

function kembaliKeHalamanSebelumnya() {
    if (previousPage === 'book-list' && Object.keys(libraryData).length > 0) {
        const sortedTitles = Object.keys(libraryData).sort((a, b) => a.localeCompare(b));
        bukaDaftarCatatan(sortedTitles[0]);
    } else {
        bukaHalamanTambahBuku();
    }
}

function triggerImageUpload() { document.getElementById('inputBgImage').click(); }

document.getElementById('inputBgImage').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return alert("Ukuran file terlalu besar! Gunakan di bawah 2MB.");

    const reader = new FileReader();
    reader.onload = function(event) {
        const base64Data = event.target.result;
        classicBgImageData = base64Data;
        try {
            localStorage.setItem('libraryClassicBg', base64Data);
            alert("Atmosfer latar klasik berhasil diunggah!");
            terapkanVisualKlasik();
            renderPreviewSettings();
        } catch (e) { alert("Gagal menyimpan gambar. Batas memori browser penuh."); }
    };
    reader.readAsDataURL(file);
});

function hapusGambarLatar() {
    if (confirm("Hapus Atmosfer latar belakang?")) {
        classicBgImageData = null;
        localStorage.removeItem('libraryClassicBg');
        terapkanVisualKlasik();
        renderPreviewSettings();
    }
}

function renderPreviewSettings() {
    const container = document.getElementById('previewBgContainer');
    const img = document.getElementById('previewBgImg');
    if (classicBgImageData) { container.style.display = 'flex'; img.src = classicBgImageData; } 
    else { container.style.display = 'none'; }
}

function terapkanVisualKlasik() {
    const bgOverlays = document.querySelectorAll('.section-bg-image');
    bgOverlays.forEach(overlay => {
        if (classicBgImageData) {
            overlay.style.display = 'block';
            overlay.style.backgroundImage = `url(${classicBgImageData})`;
        } else {
            overlay.style.display = 'none';
            overlay.style.backgroundImage = 'none';
        }
    });
}

// --- PENYIMPANAN & INISIALISASI ---
function simpanData() {
    localStorage.setItem('libraryBukuV2', JSON.stringify(libraryData));
    renderSidebar();
}

renderSidebar();
terapkanVisualKlasik();
const sortedTitles = Object.keys(libraryData).sort((a, b) => a.localeCompare(b));
if(sortedTitles[0]) bukaDaftarCatatan(sortedTitles[0]);
else bukaHalamanTambahBuku();