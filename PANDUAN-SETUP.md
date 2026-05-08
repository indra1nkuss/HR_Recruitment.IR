# PANDUAN SETUP — Integrasi Google Sheets & Google Drive
# Website Rekrutmen PT Pratama Abadi Industri
# ==================================================

## LANGKAH 1: Buka Google Apps Script

1. Buka: https://script.google.com
2. Klik "+ Proyek Baru"
3. Ganti nama proyek: "Rekrutmen PAI"

## LANGKAH 2: Paste Kode Apps Script Berikut

```javascript
// ========================================
// Google Apps Script — Rekrutmen PAI
// Data → Google Sheets | File → Google Drive
// ========================================

const SHEET_ID   = "PASTE_GOOGLE_SHEET_ID_DI_SINI";
const FOLDER_ID  = "PASTE_GOOGLE_DRIVE_FOLDER_ID_DI_SINI";
const SHEET_NAME = "Lamaran";

function doPost(e) {
  try {
    const data = e.parameter;

    // ---- 1. Simpan data ke Google Sheets ----
    const ss    = SpreadsheetApp.openById(SHEET_ID);
    let   sheet = ss.getSheetByName(SHEET_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      // Header baris pertama
      sheet.appendRow([
        "No","Timestamp","NIK","Nama Lengkap","Tempat Lahir","Tgl Lahir",
        "Jenis Kelamin","Agama","Status Kawin","Tanggungan Anak","Pendidikan",
        "Alamat","RT","RW","Kecamatan","Kelurahan","Kota","Provinsi",
        "No HP/WA","Email","Punya NPWP","No NPWP","Rekomendasi Karyawan",
        "Posisi Dilamar","Pengalaman Kerja","Perusahaan Terakhir",
        "Posisi Terakhir","Lama Bekerja","Pernah di PAI","Riwayat PAI",
        "File CV","File Surat PAI"
      ]);
      sheet.setFrozenRows(1);
      formatHeader(sheet);
    }

    // ---- 2. Upload file ke Google Drive ----
    const folder  = DriveApp.getFolderById(FOLDER_ID);
    const nikName = data.nik || "unknown";
    let cvLink = "", suratLink = "";

    if (data.cv_base64 && data.cv_filename) {
      const cvBlob  = Utilities.newBlob(
        Utilities.base64Decode(data.cv_base64),
        getMimeType(data.cv_filename),
        `CV_${nikName}_${data.cv_filename}`
      );
      const cvFile  = folder.createFile(cvBlob);
      cvFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      cvLink = cvFile.getUrl();
    }

    if (data.surat_base64 && data.surat_filename) {
      const suratBlob = Utilities.newBlob(
        Utilities.base64Decode(data.surat_base64),
        getMimeType(data.surat_filename),
        `Surat_${nikName}_${data.surat_filename}`
      );
      const suratFile = folder.createFile(suratBlob);
      suratFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      suratLink = suratFile.getUrl();
    }

    // ---- 3. Tambah baris data ----
    const lastRow = sheet.getLastRow();
    sheet.appendRow([
      lastRow,                    // No (auto)
      data.timestamp || new Date().toLocaleString("id-ID"),
      data.nik,
      data.nama,
      data.tempat_lahir,
      data.tanggal_lahir,
      data.gender,
      data.agama,
      data.status,
      data.anak,
      data.pendidikan,
      data.alamat,
      data.rt,
      data.rw,
      data.kecamatan,
      data.kelurahan,
      data.kota,
      data.provinsi,
      data.hp,
      data.email,
      data.npwp_yn,
      data.npwp || "-",
      data.rekomendasi || "-",
      data.posisi,
      data.pengalaman || "-",
      data.perusahaan || "-",
      data.posisi_terakhir || "-",
      data.lama_kerja || "-",
      data.pernah_pai,
      data.riwayat_pai || "-",
      cvLink || "-",
      suratLink || "-"
    ]);

    // ---- 4. Kirim notif email ke HRD (opsional) ----
    // sendEmailNotif(data, cvLink);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "ok", message: "Berhasil tersimpan." }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Format header sheet
function formatHeader(sheet) {
  const headerRange = sheet.getRange(1, 1, 1, sheet.getLastColumn());
  headerRange.setBackground("#1A1A2E");
  headerRange.setFontColor("#FFFFFF");
  headerRange.setFontWeight("bold");
  sheet.setRowHeight(1, 32);
}

// Mime type helper
function getMimeType(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  const map = {
    pdf:  "application/pdf",
    doc:  "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    jpg:  "image/jpeg",
    jpeg: "image/jpeg",
    png:  "image/png"
  };
  return map[ext] || "application/octet-stream";
}

// Notif email (opsional — uncomment di doPost jika diinginkan)
function sendEmailNotif(data, cvLink) {
  const to = "hrd@pratama-abadi.co.id"; // ganti dengan email HRD
  const subject = `[Lamaran Baru] ${data.nama} – ${data.posisi}`;
  const body = `
    Lamaran baru diterima:\n
    Nama   : ${data.nama}
    NIK    : ${data.nik}
    HP/WA  : ${data.hp}
    Email  : ${data.email}
    Posisi : ${data.posisi}\n
    Link CV: ${cvLink || "-"}\n
    Silakan cek Google Sheets untuk detail lengkap.
  `;
  MailApp.sendEmail(to, subject, body);
}
```

## LANGKAH 3: Buat Google Spreadsheet

1. Buka https://sheets.google.com → Buat spreadsheet baru
2. Nama: "Data Lamaran Rekrutmen PAI 2025"
3. Salin ID dari URL:
   → https://docs.google.com/spreadsheets/d/**[SHEET_ID_ADA_DI_SINI]**/edit
4. Paste ke variabel `SHEET_ID` di Apps Script

## LANGKAH 4: Buat Folder Google Drive

1. Buka https://drive.google.com → Buat folder baru
2. Nama: "Dokumen Lamaran PAI 2025"
3. Salin ID folder dari URL:
   → https://drive.google.com/drive/folders/**[FOLDER_ID_ADA_DI_SINI]**
4. Paste ke variabel `FOLDER_ID` di Apps Script

## LANGKAH 5: Deploy sebagai Web App

1. Di Apps Script → klik "Deploy" → "New Deployment"
2. Pilih type: **Web App**
3. Pengaturan:
   - Execute as: **Me (akun Google Anda)**
   - Who has access: **Anyone** ← PENTING agar form bisa submit
4. Klik "Deploy"
5. Salin URL yang muncul (bentuknya: https://script.google.com/macros/s/AKfycby.../exec)

## LANGKAH 6: Pasang URL ke Website

1. Buka file `rekrutmen-pai.html`
2. Cari baris:
   ```
   const APPS_SCRIPT_URL = "https://script.google.com/macros/s/PASTE_YOUR_SCRIPT_URL_HERE/exec";
   ```
3. Ganti `PASTE_YOUR_SCRIPT_URL_HERE` dengan URL deployment Anda
4. Simpan dan upload ke hosting

## LANGKAH 7: Test Pengiriman

1. Buka website, isi form, submit
2. Cek Google Sheets — baris baru harus muncul
3. Cek Google Drive folder — file harus tersimpan
4. Jika ada error, periksa:
   - Apps Script sudah di-deploy ulang setelah edit kode
   - Permission "Anyone" sudah dipilih saat deploy
   - SHEET_ID dan FOLDER_ID sudah benar

## TIPS HOSTING

- **Gratis**: Upload ke GitHub Pages, Netlify, atau Vercel
- **Berbayar**: Upload ke cPanel hosting biasa sebagai file HTML statis
- Tidak perlu server/backend khusus — semua logika ada di Google Apps Script

## TROUBLESHOOTING

| Masalah | Solusi |
|---------|--------|
| CORS error | Pastikan deploy ulang setelah edit, pilih "Anyone" |
| Data tidak masuk Sheet | Cek SHEET_ID benar |
| File tidak muncul di Drive | Cek FOLDER_ID dan izin folder |
| Kolom header tidak ada | Hapus sheet "Lamaran", submit ulang |

---
Dibuat untuk: PT Pratama Abadi Industri
Versi: 1.0 — 2025
