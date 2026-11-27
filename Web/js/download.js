/* ==========================================================================
   WEARSY - Automated APK Download & Installation Handler
   Liên kết trực tiếp với GitHub Repository Release APK & Local Archive
   Tự động tải file cài đặt APK khi người dùng nhấn nút Tải Ngay
   ========================================================================== */

// Official GitHub repository APK raw URL & releases
const GITHUB_APK_URL = 'https://github.com/Vinhan05/Wearsy/raw/main/releases/apk/wearsy-latest.apk';
const GITHUB_RAW_FALLBACK = 'https://raw.githubusercontent.com/Vinhan05/Wearsy/main/releases/apk/wearsy-latest.apk';
const LOCAL_APK_URL = '../releases/apk/wearsy-latest.apk';

document.addEventListener('DOMContentLoaded', () => {
  initDownloadHandlers();
  initToastNotice();
});

function initDownloadHandlers() {
  const downloadBtns = document.querySelectorAll('[data-action="download-apk"]');

  downloadBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      triggerApkDownload();
    });
  });

  // Mirror toggle or GitHub button
  const githubMirrorBtn = document.getElementById('githubMirrorBtn');
  if (githubMirrorBtn) {
    githubMirrorBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.open(GITHUB_APK_URL, '_blank');
      showToastNotice('🚀 Đang mở đường dẫn tải file APK từ GitHub Repository...');
    });
  }
}

/**
 * Kích hoạt tự động tải file APK
 */
function triggerApkDownload() {
  const isLocalFile = window.location.protocol === 'file:' || 
                      window.location.hostname === 'localhost' || 
                      window.location.hostname === '127.0.0.1';
  const downloadUrl = isLocalFile ? LOCAL_APK_URL : GITHUB_APK_URL;

  // Tạo thẻ liên kết ảo để kích hoạt download
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.setAttribute('download', 'wearsy-latest.apk');
  link.setAttribute('target', '_blank');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Hiển thị thông báo trạng thái
  showToastNotice('📦 Đang tự động tải về file WEARSY APK mới nhất. Vui lòng kiểm tra thanh trạng thái trình duyệt!');

  // Cuộn mượt tới khu vực hướng dẫn cài đặt nếu đang ở xa
  const installSection = document.getElementById('download');
  if (installSection && window.scrollY < installSection.offsetTop - 300) {
    setTimeout(() => {
      const headerHeight = document.querySelector('.site-header')?.offsetHeight || 70;
      window.scrollTo({
        top: installSection.offsetTop - headerHeight + 20,
        behavior: 'smooth'
      });
    }, 600);
  }
}

/**
 * Hệ thống Toast Notification toàn cục
 */
function initToastNotice() {
  let toastEl = document.getElementById('toastNotice');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'toastNotice';
    toastEl.className = 'toast-notice';
    document.body.appendChild(toastEl);
  }
}

window.showToastNotice = function(message) {
  let toastEl = document.getElementById('toastNotice');
  if (!toastEl) return;

  toastEl.innerHTML = `
    <div style="color: var(--gold-primary); font-size: 1.4rem;">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
        <polyline points="7 10 12 15 17 10"></polyline>
        <line x1="12" y1="15" x2="12" y2="3"></line>
      </svg>
    </div>
    <div style="font-size: 0.9rem; line-height: 1.4;">${message}</div>
  `;

  toastEl.classList.add('show');

  if (window.toastTimeout) {
    clearTimeout(window.toastTimeout);
  }

  window.toastTimeout = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 5000);
};
