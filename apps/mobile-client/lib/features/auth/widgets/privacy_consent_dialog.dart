import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../../core/localization/language_provider.dart';
import '../../../../core/theme/app_fonts.dart';
import '../../../../core/theme/app_theme.dart';

class PrivacyConsentDialogResult {
  final bool consentAccepted;
  final bool analyticsConsent;

  const PrivacyConsentDialogResult({
    required this.consentAccepted,
    required this.analyticsConsent,
  });
}

Future<PrivacyConsentDialogResult?> showPrivacyConsentDialog(
  BuildContext context, {
  required String title,
}) {
  final isEn = Provider.of<LanguageProvider>(context, listen: false).isEnglish;
  bool consentAccepted = false;
  bool analyticsConsent = false;

  return showDialog<PrivacyConsentDialogResult>(
    context: context,
    barrierDismissible: false,
    builder: (dialogContext) => StatefulBuilder(
      builder: (context, setDialogState) => AlertDialog(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
        title: Text(
          title,
          style: AppFonts.outfit(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            color: AppTheme.darkTextPrimary,
          ),
        ),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              CheckboxListTile(
                contentPadding: EdgeInsets.zero,
                controlAffinity: ListTileControlAffinity.leading,
                activeColor: AppTheme.primaryColor,
                value: consentAccepted,
                onChanged: (value) {
                  setDialogState(() {
                    consentAccepted = value ?? false;
                  });
                },
                title: Text(
                  isEn
                      ? 'I agree for WEARSY to collect and process my personal data (name, email, clothing images) to provide the digital wardrobe and AI outfit recommendations.'
                      : 'Tôi đồng ý cho WEARSY thu thập và xử lý dữ liệu cá nhân (tên, email, ảnh trang phục) để cung cấp tủ đồ số và gợi ý phối đồ AI.',
                  style: AppFonts.inter(
                    fontSize: 12.5,
                    color: AppTheme.darkTextPrimary,
                    height: 1.4,
                  ),
                ),
              ),
              CheckboxListTile(
                contentPadding: EdgeInsets.zero,
                controlAffinity: ListTileControlAffinity.leading,
                activeColor: AppTheme.primaryColor,
                value: analyticsConsent,
                onChanged: (value) {
                  setDialogState(() {
                    analyticsConsent = value ?? false;
                  });
                },
                title: Text(
                  isEn
                      ? 'I optionally agree to allow usage analytics to improve my experience (not required).'
                      : 'Tôi đồng ý tùy chọn cho phép phân tích hành vi nhằm cải thiện trải nghiệm (không bắt buộc).',
                  style: AppFonts.inter(
                    fontSize: 12.5,
                    color: AppTheme.darkTextSecondary,
                    height: 1.4,
                  ),
                ),
              ),
              Align(
                alignment: Alignment.centerLeft,
                child: TextButton(
                  onPressed: () {
                    showModalBottomSheet(
                      context: dialogContext,
                      isScrollControlled: true,
                      builder: (_) => Padding(
                        padding: const EdgeInsets.all(20),
                        child: SingleChildScrollView(
                          child: Text(
                            isEn
                                ? 'WEARSY Privacy Policy\n\n'
                                    'WEARSY collects your name, email, clothing images, style preferences, and usage data to provide the digital wardrobe and AI recommendations.\n\n'
                                    'Data may be processed by Render, PostgreSQL (Render/Supabase), Cloudinary, Google Gemini, Google/Facebook Login, and Gmail SMTP/Resend.\n\n'
                                    'You have the right to access, edit, delete, restrict processing, withdraw consent, and lodge complaints.\n\n'
                                    'Contact: wearsycontacts@gmail.com'
                                : 'Chính sách bảo mật WEARSY\n\n'
                                    'WEARSY thu thập tên, email, ảnh trang phục, sở thích phong cách và dữ liệu sử dụng để cung cấp tủ đồ số và gợi ý AI.\n\n'
                                    'Dữ liệu có thể được xử lý bởi Render, PostgreSQL (Render/Supabase), Cloudinary, Google Gemini, Google/Facebook Login và Gmail SMTP/Resend.\n\n'
                                    'Bạn có quyền xem, chỉnh sửa, xóa, hạn chế xử lý, rút đồng ý và khiếu nại.\n\n'
                                    'Liên hệ: wearsycontacts@gmail.com',
                            style: AppFonts.inter(
                              fontSize: 13,
                              color: const Color(0xFF4B5563),
                              height: 1.6,
                            ),
                          ),
                        ),
                      ),
                    );
                  },
                  child: Text(
                    isEn ? 'View Privacy Policy' : 'Xem Chính sách bảo mật',
                  ),
                ),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext),
            child: Text(isEn ? 'CANCEL' : 'HỦY'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.primaryColor,
            ),
            onPressed: consentAccepted
                ? () => Navigator.pop(
                      dialogContext,
                      PrivacyConsentDialogResult(
                        consentAccepted: true,
                        analyticsConsent: analyticsConsent,
                      ),
                    )
                : null,
            child: Text(isEn ? 'CONTINUE' : 'TIẾP TỤC'),
          ),
        ],
      ),
    ),
  );
}
