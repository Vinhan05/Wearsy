/**
 * WEARSY Gmail HTTPS Bridge (Google Apps Script Web App)
 *
 * Dùng để gửi OTP trực tiếp từ chính tài khoản Gmail (wearsycontacts@gmail.com)
 * qua HTTPS (cổng 443), tránh bị Render Free Tier chặn cổng SMTP 465/587.
 *
 * Cách triển khai:
 * 1. Đăng nhập https://script.google.com bằng tài khoản wearsycontacts@gmail.com
 * 2. Tạo Project mới → dán toàn bộ code file này vào Code.gs
 * 3. Vào Project Settings (biểu tượng bánh răng) → Script Properties → thêm:
 *      Key:   GMAIL_SCRIPT_SECRET
 *      Value: <một chuỗi bí mật dài bất kỳ>
 *    (Hoặc gán trực tiếp vào hằng số DEFAULT_SECRET bên dưới)
 * 4. Bấm Deploy → New deployment → Type: Web app
 *      - Execute as: Me (wearsycontacts@gmail.com)
 *      - Who has access: Anyone
 * 5. Copy Web app URL (dạng https://script.google.com/macros/s/.../exec)
 * 6. Trên Render Dashboard → wearsy-backend → Environment → thêm:
 *      - GMAIL_SCRIPT_URL    = <Web app URL>
 *      - GMAIL_SCRIPT_SECRET = <chuỗi bí mật trùng bước 3>
 */

const DEFAULT_SECRET = '';

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || '{}';
    const payload = JSON.parse(raw);

    const expectedSecret =
      PropertiesService.getScriptProperties().getProperty(
        'GMAIL_SCRIPT_SECRET',
      ) || DEFAULT_SECRET;

    if (!expectedSecret || payload.secret !== expectedSecret) {
      return jsonResponse({ success: false, error: 'Unauthorized' });
    }

    const to = String(payload.to || '').trim();
    const subject = String(payload.subject || '').trim();
    const html = String(payload.html || '');
    const name = String(payload.name || 'WEARSY Support').trim();

    if (!to || !subject || !html) {
      return jsonResponse({
        success: false,
        error: 'Missing required fields: to, subject, html',
      });
    }

    GmailApp.sendEmail(to, subject, '', {
      htmlBody: html,
      name: name,
    });

    return jsonResponse({ success: true });
  } catch (err) {
    return jsonResponse({
      success: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}
