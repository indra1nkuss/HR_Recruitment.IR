import { TOTAL_SECTIONS } from '../core/constants.js';
import { scrollToTop } from '../core/utils.js';
import { validateSection } from '../domain/validation.js';
import { submitApplication } from '../infrastructure/recruitment-api.js';

let currentSection = 1;

export function initFormController() {
  updateProgress();

  // Next Button
  const btnNext = document.getElementById('btn-next');
  if (btnNext) {
    btnNext.addEventListener('click', () => {
      if (validateSection(currentSection)) {
        if (currentSection < TOTAL_SECTIONS) showSection(currentSection + 1);
      }
    });
  }

  // Prev Button
  const btnPrev = document.getElementById('btn-prev');
  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      if (currentSection > 1) showSection(currentSection - 1);
    });
  }

  // Form Submit
  const form = document.getElementById('recruitment-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateSection(TOTAL_SECTIONS)) return;

      const btn = document.getElementById('btn-submit');
      const alert = document.getElementById('form-alert');
      const alertMsg = document.getElementById('alert-msg');

      if (!btn) return;

      btn.classList.add('loading');
      btn.disabled = true;
      if (alert) alert.classList.remove('show', 'error', 'success');

      try {
        const result = await submitApplication();
        if (result.status === 'ok') {
          const formWrap = document.getElementById('form-wrap');
          const successScreen = document.getElementById('success-screen');
          if (formWrap) formWrap.style.display = 'none';
          if (successScreen) successScreen.classList.add('show');
          scrollToTop();
        } else {
          throw new Error(result.message || 'Terjadi kesalahan.');
        }
      } catch (err) {
        if (alert) {
          alert.className = 'alert error show';
          if (alertMsg) alertMsg.textContent = 'Gagal mengirim: ' + err.message + '. Coba lagi atau hubungi HRD.';
        }
        btn.classList.remove('loading');
        btn.disabled = false;
      }
    });
  }

  // File Upload Handlers
  setupFileUpload('file_cv', 'cv-name', 'drop-cv');
  setupFileUpload('file_surat', 'surat-name', 'drop-surat');

  // Radio selection handlers
  setupRadioPills();
}

function showSection(n) {
  document.querySelectorAll('.form-section').forEach(s => {
    s.style.display = parseInt(s.dataset.section) === n ? 'block' : 'none';
  });
  currentSection = n;
  updateProgress();
  scrollToTop();
}

function updateProgress() {
  const pct = ((currentSection - 1) / (TOTAL_SECTIONS - 1)) * 100;
  const progressFill = document.getElementById('progress-fill');
  if (progressFill) progressFill.style.width = pct + '%';

  document.querySelectorAll('.step').forEach(s => {
    const n = parseInt(s.dataset.step);
    s.classList.remove('active', 'done');
    if (n === currentSection) s.classList.add('active');
    else if (n < currentSection) s.classList.add('done');
  });

  const btnPrev = document.getElementById('btn-prev');
  if (btnPrev) btnPrev.style.display = currentSection > 1 ? 'block' : 'none';
  
  const btnNext = document.getElementById('btn-next');
  if (btnNext) {
    if (currentSection === TOTAL_SECTIONS) {
      btnNext.style.display = 'none';
    } else {
      btnNext.style.display = 'block';
      btnNext.textContent = 'Lanjut →';
    }
  }
}

function setupFileUpload(inputId, nameId, dropId) {
  const input = document.getElementById(inputId);
  const nameEl = document.getElementById(nameId);
  const dropEl = document.getElementById(dropId);

  if (!input || !nameEl || !dropEl) return;

  input.addEventListener('change', () => {
    const f = input.files[0];
    nameEl.textContent = f ? '✓ ' + f.name : '';
  });

  dropEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropEl.classList.add('dragover');
  });

  dropEl.addEventListener('dragleave', () => {
    dropEl.classList.remove('dragover');
  });

  dropEl.addEventListener('drop', (e) => {
    e.preventDefault();
    dropEl.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
      input.files = e.dataTransfer.files;
      const f = input.files[0];
      nameEl.textContent = f ? '✓ ' + f.name : '';
    }
  });
}

function setupRadioPills() {
  // Listen for change events on all radio inputs inside radio-pills
  document.querySelectorAll('.radio-pill input[type="radio"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const name = radio.name;
      const val = radio.value;
      const pill = radio.closest('.radio-pill');

      // Update UI selection for all pills in this group
      document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
        const p = r.closest('.radio-pill');
        if (p) p.classList.remove('selected');
      });
      
      // Add selected class to the active pill if checked
      if (radio.checked && pill) {
        pill.classList.add('selected');
      }

      // Custom toggles
      if (name === 'npwp_yn') toggleNPWP(val === 'Ya');
      if (name === 'pernah_pai') togglePAI(val === 'Ya');
    });
  });
}

function toggleNPWP(show) {
  const fieldWrap = document.getElementById('npwp-field-wrap');
  const noticeBox = document.getElementById('npwp-notice');
  
  if (fieldWrap) fieldWrap.style.display = show ? 'block' : 'none';
  if (noticeBox) noticeBox.style.display = show ? 'none' : 'block';
}

function togglePAI(show) {
  const history = document.getElementById('pai-history-wrap');
  const doc = document.getElementById('pai-doc-section');
  if (history) history.style.display = show ? 'block' : 'none';
  if (doc) doc.style.display = show ? 'block' : 'none';
}
