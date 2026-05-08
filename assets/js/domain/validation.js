/**
 * Validation Logic for Recruitment Form
 */

export function validateSection(n) {
  let valid = true;

  const req = (id, fieldId, check) => {
    const el = document.getElementById(id);
    const wrap = fieldId ? document.getElementById(fieldId) : null;
    if (!el) return;
    const val = el.value.trim();
    const ok = check ? check(val) : val !== '';
    if (wrap) wrap.classList.toggle('has-error', !ok);
    if (!ok) valid = false;
  };

  if (n === 1) {
    req('nik', 'f-nik', v => /^\d{16}$/.test(v));
    req('nama', 'f-nama');
    req('tempat_lahir', 'f-tempat');
    req('tanggal_lahir', 'f-tanggal');
    const g = document.querySelector('input[name="gender"]:checked');
    const genderErr = document.getElementById('gender-err');
    if (genderErr) genderErr.style.display = g ? 'none' : 'block';
    if (!g) valid = false;
    req('agama', 'f-agama');
    req('status', 'f-status');
    req('anak', 'f-anak');
    req('pendidikan', 'f-pendidikan');
  }

  if (n === 2) {
    req('alamat', 'f-alamat');
    req('rt', 'f-rt', v => /^\d{3}$/.test(v));
    req('rw', 'f-rw', v => /^\d{3}$/.test(v));
    req('kecamatan', 'f-kecamatan');
    req('kelurahan', 'f-kelurahan');
    req('kota', 'f-kota');
    req('provinsi', 'f-provinsi');
  }

  if (n === 3) {
    req('hp', 'f-hp');
    req('email', 'f-email', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
    const npwpYn = document.querySelector('input[name="npwp_yn"]:checked');
    const npwpYnErr = document.getElementById('npwp-yn-err');
    if (npwpYnErr) npwpYnErr.style.display = npwpYn ? 'none' : 'block';
    if (!npwpYn) valid = false;
    if (npwpYn && npwpYn.value === 'Ya') {
      req('npwp', 'f-npwp');
    }
  }

  if (n === 4) {
    const pai = document.querySelector('input[name="pernah_pai"]:checked');
    const paiErr = document.getElementById('pernah-pai-err');
    if (paiErr) paiErr.style.display = pai ? 'none' : 'block';
    if (!pai) valid = false;
  }

  if (n === 5) {
    const cv = document.getElementById('file_cv');
    const cvErr = document.getElementById('cv-err');
    if (!cv || !cv.files || cv.files.length === 0) {
      if (cvErr) cvErr.style.display = 'block';
      valid = false;
    } else {
      if (cvErr) cvErr.style.display = 'none';
    }
  }

  return valid;
}
