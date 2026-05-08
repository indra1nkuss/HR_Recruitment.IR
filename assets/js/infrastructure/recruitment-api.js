import { APPS_SCRIPT_URL } from '../core/constants.js';
import { fileToBase64 } from '../core/utils.js';

export async function submitApplication() {
  console.log("Mencoba mengirim ke:", APPS_SCRIPT_URL);


  // Gunakan URLSearchParams (lebih stabil untuk Google Apps Script)
  const params = new URLSearchParams();

  // 1. Ambil semua field teks
  const fields = [
    'nik', 'nama', 'tempat_lahir', 'tanggal_lahir', 'agama',
    'status', 'anak', 'pendidikan', 'alamat', 'rt', 'rw',
    'kecamatan', 'kelurahan', 'kota', 'provinsi', 'hp', 'email',
    'npwp_yn', 'npwp', 'rekomendasi', 'posisi', 'pengalaman',
    'perusahaan', 'posisi_terakhir', 'lama_kerja', 'pernah_pai', 'riwayat_pai'
  ];

  fields.forEach(f => {
    const el = document.getElementById(f);
    if (el) params.append(f, el.value || '');
  });

  // 2. Radio Gender
  const gender = document.querySelector('input[name="gender"]:checked');
  params.append('gender', gender ? gender.value : '');
  
  // 3. Timestamp
  params.append('timestamp', new Date().toLocaleString('id-ID'));

  // 4. File CV
  const cvFile = document.getElementById('file_cv')?.files[0];
  if (cvFile) {
    const b64 = await fileToBase64(cvFile);
    params.append('cv_filename', cvFile.name);
    params.append('cv_base64', b64);
  }

  // 5. File Surat
  const suratFile = document.getElementById('file_surat')?.files[0];
  if (suratFile) {
    const b64 = await fileToBase64(suratFile);
    params.append('surat_filename', suratFile.name);
    params.append('surat_base64', b64);
  }

  try {
    // Mengirim data menggunakan fetch
    // Note: Google Apps Script sering bermasalah dengan CORS jika menggunakan header kustom.
    // Kita biarkan browser menentukan Content-Type secara otomatis dari URLSearchParams.
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      body: params,
      mode: 'no-cors', // Kita gunakan no-cors untuk melewati blokir browser
    });

    // Karena menggunakan no-cors, kita tidak bisa membaca JSON respon (status akan 0).
    // Namun jika sampai di sini tanpa catch error, artinya data sudah terkirim.
    return { status: 'ok', message: 'Data berhasil dikirim ke server.' };

  } catch (err) {
    console.error('Submission error:', err);
    throw new Error("Koneksi gagal. Pastikan URL Apps Script benar dan sudah di-deploy sebagai 'Anyone'.");
  }
}