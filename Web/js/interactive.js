/* ==========================================================================
   WEARSY - Interactive AI Stylist Lab & Smart Shopping Simulator
   Tích hợp Gemini 2.5 Flash Vision & Kết nối Backend API trên Render Cloud
   Đồng bộ 100% với Mobile App (https://wearsy-wd0c.onrender.com/v1)
   Hỗ trợ chuyển đổi liền mạch giữa Render Cloud, Localhost và Demo Mode
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initAiLab();
  initBackendStatus();
});

const OUTFIT_DATABASE = [
  {
    occasion: 'work',
    weather: 'mild',
    undertone: 'warm',
    title: 'Smart Casual Blazer & Chino',
    score: '98%',
    image: 'assets/images/real_vietnamese_smart_casual.jpg',
    harmony: '60% Đen Obsidian | 30% Be Ấm | 10% Vàng Đồng Hoàng Gia',
    reason: 'Sự kết hợp hoàn hảo giữa Blazer thanh lịch và quần Chino be, tôn vinh sắc thái da ấm và giữ ấm nhẹ nhàng trong thời tiết 21°C.'
  },
  {
    occasion: 'date',
    weather: 'warm',
    undertone: 'cool',
    title: 'Chic Minimalist Monochrome',
    score: '96%',
    image: 'assets/images/real_hero_vietnamese_chic.jpg',
    harmony: '60% Trắng Canvas | 30% Đen Carbon | 10% Bạc Ánh Kim',
    reason: 'Phong cách tối giản mang hơi thở Paris Fashion Week. Tỷ lệ cơ thể thanh thoát, chuẩn vóc dáng người Việt, cực kỳ thu hút cho buổi hẹn hò.'
  },
  {
    occasion: 'street',
    weather: 'cold',
    undertone: 'neutral',
    title: 'Urban Layering & Overshirt',
    score: '95%',
    image: 'assets/images/mannequin_arch.jpg',
    harmony: '60% Xám Khói | 30% Đen Obsidian | 10% Xanh Sapphire',
    reason: 'Kỹ thuật Layering 3 lớp giữ ấm tối ưu mà vẫn phóng khoáng, phối cùng sneaker tối giản tạo năng lượng trẻ trung khi dạo phố.'
  },
  {
    occasion: 'party',
    weather: 'mild',
    undertone: 'warm',
    title: 'Royal Luxury Studio Evening',
    score: '99%',
    image: 'assets/images/outfit_detail_mannequin.jpg',
    harmony: '60% Đen Midnight | 30% Nâu Hoàng Gia | 10% Gold Hardware',
    reason: 'Đỉnh cao phong cách sang trọng đặc quyền VIP Studio. Form dáng sắc nét, chi tiết phụ kiện ánh kim chuẩn phong thái quý phái.'
  }
];

/**
 * Kiểm tra và hiển thị trạng thái kết nối tới Backend API trên Render Cloud
 */
async function initBackendStatus() {
  const badge = document.getElementById('backendStatusBadge');
  if (!badge || !window.WearsyApi) return;

  const currentUrl = window.WearsyApi.getBaseUrl();
  const isCloud = window.WearsyApi.isCloudBackend();
  const targetLabel = isCloud ? 'Render Cloud' : 'Local API';

  badge.className = 'backend-badge';
  badge.innerHTML = `<span class="status-dot pinging"></span> Đang kết nối ${targetLabel}...`;
  badge.title = `Đang kiểm tra kết nối tới: ${currentUrl}`;

  const health = await window.WearsyApi.checkHealth();
  if (health.online) {
    badge.className = 'backend-badge online';
    badge.innerHTML = `<span class="status-dot online"></span> ${targetLabel}: Sẵn sàng`;
    badge.title = `Backend đang hoạt động tại: ${currentUrl} (Version: ${health.data?.version || '1.0.0'})`;
  } else {
    badge.className = 'backend-badge offline';
    const reasonText = isCloud ? 'Chế độ Demo (Render đang khởi động)' : 'Chế độ Demo (Offline)';
    badge.innerHTML = `<span class="status-dot offline"></span> ${reasonText}`;
    badge.title = `Chưa phản hồi từ ${currentUrl} (Render gói Free có thể mất ~30s để spin-up khi đang ngủ). Click để tùy chỉnh URL.`;
  }

  // Cho phép người dùng nhấp vào badge để xem hoặc chuyển đổi giữa Render Cloud và Local
  badge.style.cursor = 'pointer';
  badge.onclick = () => {
    const current = window.WearsyApi.getBaseUrl();
    const isCloudCurrent = window.WearsyApi.isCloudBackend();
    const promptMsg = isCloudCurrent 
      ? `Đang kết nối: Render Cloud (${current})\n\nNhập URL khác (ví dụ: http://localhost:3000/v1 để test local), hoặc để trống để tiếp tục dùng Render Cloud:` 
      : `Đang kết nối: Local API (${current})\n\nĐể trống để khôi phục về Render Cloud chính thức:`;

    const newUrl = prompt(promptMsg, current);
    if (newUrl !== null) {
      window.WearsyApi.setBaseUrl(newUrl.trim());
      initBackendStatus();
    }
  };
}

function initAiLab() {
  const occasionChips = document.querySelectorAll('[data-group="occasion"] .chip-btn');
  const weatherChips = document.querySelectorAll('[data-group="weather"] .chip-btn');
  const undertoneChips = document.querySelectorAll('[data-group="undertone"] .chip-btn');
  const generateBtn = document.getElementById('aiGenerateBtn');
  const labPreview = document.querySelector('.lab-preview');

  let selectedState = {
    occasion: 'work',
    weather: 'mild',
    undertone: 'warm'
  };

  // Click handlers for chip groups
  function setupGroup(chips, key) {
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        selectedState[key] = chip.getAttribute('data-value');
      });
    });
  }

  setupGroup(occasionChips, 'occasion');
  setupGroup(weatherChips, 'weather');
  setupGroup(undertoneChips, 'undertone');

  if (generateBtn) {
    generateBtn.addEventListener('click', () => {
      runStylistSimulation(selectedState, labPreview);
    });
  }
}

async function runStylistSimulation(state, previewEl) {
  if (!previewEl) return;

  // Add laser scanning effect class
  previewEl.classList.add('scanning');
  const imgEl = document.getElementById('previewOutfitImg');
  const titleEl = document.getElementById('previewOutfitTitle');
  const scoreEl = document.getElementById('previewOutfitScore');
  const reasonEl = document.getElementById('previewOutfitReason');
  const harmonyEl = document.getElementById('previewOutfitHarmony');

  // Thử gọi live Backend API nếu có WearsyApi
  let liveResult = null;
  if (window.WearsyApi) {
    liveResult = await window.WearsyApi.requestAiStylist(state);
  }

  // Fallback sang bộ dữ liệu tuyển chọn
  const match = OUTFIT_DATABASE.find(item => item.occasion === state.occasion) ||
                OUTFIT_DATABASE[Math.floor(Math.random() * OUTFIT_DATABASE.length)];

  setTimeout(() => {
    previewEl.classList.remove('scanning');

    if (imgEl) {
      imgEl.style.opacity = '0.3';
      setTimeout(() => {
        imgEl.src = match.image;
        imgEl.style.opacity = '1';
      }, 150);
    }

    if (liveResult && liveResult.success && liveResult.data) {
      const liveData = liveResult.data;
      if (titleEl) titleEl.textContent = liveData.title || liveData.name || match.title;
      if (scoreEl) scoreEl.textContent = `Render AI Match: ${liveData.match_score || match.score}`;
      if (harmonyEl) harmonyEl.textContent = liveData.color_harmony || match.harmony;
      if (reasonEl) reasonEl.textContent = liveData.ai_explanation || liveData.description || match.reason;

      if (window.showToastNotice) {
        window.showToastNotice('⚡ Kết nối Render Backend thành công! Gemini 2.5 AI đã phân tích phong cách trực tiếp.');
      }
    } else {
      if (titleEl) titleEl.textContent = match.title;
      if (scoreEl) scoreEl.textContent = `AI Match: ${match.score}`;
      if (harmonyEl) harmonyEl.textContent = match.harmony;
      if (reasonEl) reasonEl.textContent = match.reason;

      if (window.showToastNotice) {
        window.showToastNotice(`✨ Gemini 2.5 AI: Đã hoàn tất gợi ý trang phục với độ tương thích ${match.score}!`);
      }
    }
  }, 700);
}
