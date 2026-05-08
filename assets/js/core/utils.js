/**
 * Convert file to base64 string
 * @param {File} file 
 * @returns {Promise<string>}
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Scroll to top with smooth behavior
 */
export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
