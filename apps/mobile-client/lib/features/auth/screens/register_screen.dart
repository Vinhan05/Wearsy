import 'package:flutter/material.dart';
import 'package:wearsy_mobile/core/theme/app_fonts.dart';
import 'package:flutter_spinkit/flutter_spinkit.dart';
import 'package:provider/provider.dart';
import '../../../core/localization/language_provider.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/theme_provider.dart';
import '../../../core/utils/security_utils.dart';
import '../../home/screens/main_navigation_screen.dart';
import '../../wardrobe/providers/wardrobe_provider.dart';
import '../providers/auth_provider.dart';
import '../widgets/privacy_consent_dialog.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();

  bool _obscurePassword = true;
  bool _obscureConfirmPassword = true;
  bool _consentAccepted = false;
  bool _analyticsConsent = false;

  final String _selectedGender = 'Nam';
  final DateTime _selectedBirthDate = DateTime(2002, 5, 20);

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  void _handleRegister() async {
    final isEn =
        Provider.of<LanguageProvider>(context, listen: false).isEnglish;
    if (!_formKey.currentState!.validate()) return;
    if (!_consentAccepted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            isEn
                ? 'Please agree to personal data processing before registering.'
                : 'Bạn cần đồng ý xử lý dữ liệu cá nhân trước khi đăng ký.',
          ),
          backgroundColor: AppTheme.accentColor,
        ),
      );
      return;
    }

    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    final email = _emailController.text.trim();
    final name = _nameController.text.trim();

    final result = await authProvider.sendOtpEmail(email, fullName: name);
    if (!mounted) return;

    if (result.success) {
      _showOtpModal(email);
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            result.errorMessage ??
                (isEn
                    ? 'Unable to send OTP code to email.'
                    : 'Không thể gửi mã OTP tới email.'),
          ),
          backgroundColor: AppTheme.accentColor,
        ),
      );
    }
  }

  void _showOtpModal(String email) {
    final isEn =
        Provider.of<LanguageProvider>(context, listen: false).isEnglish;
    final otpControllers = List.generate(6, (_) => TextEditingController());
    final focusNodes = List.generate(6, (_) => FocusNode());
    bool isVerifying = false;
    String? otpError;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (bottomSheetContext) {
        return StatefulBuilder(
          builder: (modalContext, setModalState) {
            void verifyAndRegister() async {
              if (isVerifying) return;
              final otpCode = otpControllers.map((c) => c.text).join();
              if (otpCode.length < 6) {
                setModalState(() {
                  otpError = isEn
                      ? 'Please enter all 6 OTP digits'
                      : 'Vui lòng nhập đủ 6 chữ số OTP';
                });
                return;
              }

              setModalState(() {
                isVerifying = true;
                otpError = null;
              });

              final authProvider =
                  Provider.of<AuthProvider>(modalContext, listen: false);
              final emailVerificationToken =
                  await authProvider.verifyOtp(email, otpCode);

              if (emailVerificationToken == null) {
                final rawErr = authProvider.errorMessage ?? '';
                final isRateLimited = rawErr.contains('ThrottlerException') ||
                    rawErr.contains('Too Many Requests') ||
                    rawErr.contains('429');
                if (!modalContext.mounted) return;
                setModalState(() {
                  isVerifying = false;
                  otpError = isRateLimited
                      ? (isEn
                          ? 'Too many requests. Please wait a minute and try again.'
                          : 'Bạn thao tác quá nhanh. Vui lòng đợi 1 phút rồi thử lại.')
                      : (rawErr.isNotEmpty
                          ? rawErr
                          : (isEn
                              ? 'Invalid or expired OTP code. Please check your email.'
                              : 'Mã OTP không chính xác hoặc đã hết hạn. Vui lòng kiểm tra lại email.'));
                });
                return;
              }

              final success = await authProvider.register(
                _nameController.text.trim(),
                email,
                _passwordController.text,
                emailVerificationToken: emailVerificationToken,
                gender: _selectedGender,
                birthDate: _selectedBirthDate,
                consentAccepted: _consentAccepted,
                analyticsConsent: _analyticsConsent,
              );

              if (bottomSheetContext.mounted) {
                Navigator.pop(bottomSheetContext);
              }

              if (!mounted) return;

              if (success) {
                try {
                  final wardrobeProvider =
                      Provider.of<WardrobeProvider>(context, listen: false);
                  await wardrobeProvider.clearAllItems();
                } catch (_) {}

                if (!mounted) return;
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(
                      isEn
                          ? 'OTP verified & account registered successfully!'
                          : 'Xác thực OTP & Đăng ký tài khoản thành công!',
                    ),
                    backgroundColor: AppTheme.primaryColor,
                  ),
                );
                Navigator.pushAndRemoveUntil(
                  context,
                  MaterialPageRoute(
                    builder: (_) => const MainNavigationScreen(),
                  ),
                  (route) => false,
                );
              } else if (authProvider.errorMessage != null) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(authProvider.errorMessage!),
                    backgroundColor: AppTheme.accentColor,
                  ),
                );
              }
            }

            return Padding(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(modalContext).viewInsets.bottom,
              ),
              child: Container(
                padding: const EdgeInsets.all(24),
                decoration: const BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black12,
                      blurRadius: 20,
                      offset: Offset(0, -4),
                    ),
                  ],
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Center(
                      child: Container(
                        width: 40,
                        height: 4,
                        decoration: BoxDecoration(
                          color: const Color(0xFFCBD5E1),
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                    ),
                    const SizedBox(height: 20),
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            gradient: AppTheme.primaryGradient,
                            shape: BoxShape.circle,
                          ),
                          child: const Icon(Icons.mark_email_read_rounded,
                              color: Colors.white, size: 24),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                isEn
                                    ? 'Email OTP Verification'
                                    : 'Xác thực mã OTP Email',
                                style: AppFonts.outfit(
                                  fontSize: 20,
                                  fontWeight: FontWeight.bold,
                                  color: const Color(0xFF0F172A),
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                isEn
                                    ? 'A 6-digit code has been sent to:'
                                    : 'Mã 6 chữ số đã được gửi đến:',
                                style: AppFonts.inter(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w500,
                                  color: const Color(0xFF64748B),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(
                          horizontal: 14, vertical: 10),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF1F5F9),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                            color: const Color(0xFFCBD5E1), width: 1.2),
                      ),
                      child: Text(
                        email,
                        style: AppFonts.inter(
                          fontWeight: FontWeight.bold,
                          color: const Color(0xFF0F172A),
                          fontSize: 14,
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: const Color(0xFFEFF6FF),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                            color: const Color(0xFFBFDBFE), width: 1.2),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.mark_email_unread_rounded,
                              color: Color(0xFF2563EB), size: 22),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              isEn
                                  ? 'A 6-digit OTP code has been sent via Gmail to your inbox. Please check your Inbox (or Spam folder).'
                                  : 'Mã OTP 6 số đã được gửi qua Gmail thật tới hộp thư của bạn. Vui lòng kiểm tra Hộp thư đến (hoặc thư mục Spam).',
                              style: AppFonts.inter(
                                color: const Color(0xFF1E293B),
                                fontSize: 12.5,
                                fontWeight: FontWeight.w500,
                                height: 1.4,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: List.generate(6, (index) {
                        return SizedBox(
                          width: 46,
                          height: 54,
                          child: TextField(
                            controller: otpControllers[index],
                            focusNode: focusNodes[index],
                            keyboardType: TextInputType.number,
                            textAlign: TextAlign.center,
                            maxLength: 1,
                            style: AppFonts.outfit(
                              fontSize: 22,
                              fontWeight: FontWeight.bold,
                              color: const Color(0xFF0F172A),
                            ),
                            decoration: InputDecoration(
                              counterText: '',
                              filled: true,
                              fillColor: const Color(0xFFF8FAFC),
                              contentPadding: EdgeInsets.zero,
                              focusedBorder: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(12),
                                borderSide: const BorderSide(
                                    color: Color(0xFF2563EB), width: 2),
                              ),
                              enabledBorder: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(12),
                                borderSide: const BorderSide(
                                    color: Color(0xFFCBD5E1), width: 1.5),
                              ),
                            ),
                            onChanged: (value) {
                              if (value.isNotEmpty && index < 5) {
                                focusNodes[index + 1].requestFocus();
                              } else if (value.isEmpty && index > 0) {
                                focusNodes[index - 1].requestFocus();
                              }
                              if (otpControllers
                                  .every((c) => c.text.isNotEmpty)) {
                                verifyAndRegister();
                              }
                            },
                          ),
                        );
                      }),
                    ),
                    if (otpError != null) ...[
                      const SizedBox(height: 12),
                      Text(
                        otpError!,
                        style: AppFonts.inter(
                            color: Colors.redAccent, fontSize: 13),
                      ),
                    ],
                    const SizedBox(height: 20),
                    SizedBox(
                      width: double.infinity,
                      height: 50,
                      child: Container(
                        decoration: BoxDecoration(
                          gradient: AppTheme.primaryGradient,
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: ElevatedButton(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Colors.transparent,
                            shadowColor: Colors.transparent,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(14),
                            ),
                          ),
                          onPressed: isVerifying ? null : verifyAndRegister,
                          child: isVerifying
                              ? const SpinKitThreeBounce(
                                  color: Colors.white, size: 20)
                              : Text(
                                  isEn
                                      ? 'VERIFY OTP & REGISTER'
                                      : 'XÁC NHẬN OTP & ĐĂNG KÝ',
                                  style: AppFonts.outfit(
                                    fontWeight: FontWeight.bold,
                                    fontSize: 15,
                                    color: Colors.white,
                                    letterSpacing: 1.0,
                                  ),
                                ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 10),
                    Center(
                      child: TextButton.icon(
                        onPressed: () async {
                          final ap = Provider.of<AuthProvider>(modalContext,
                              listen: false);
                          final res = await ap.sendOtpEmail(email,
                              fullName: _nameController.text.trim());
                          if (!modalContext.mounted) return;
                          if (res.success) {
                            ScaffoldMessenger.of(modalContext).showSnackBar(
                              SnackBar(
                                content: Text(
                                  isEn
                                      ? 'A new OTP code has been sent to your email!'
                                      : 'Đã gửi lại mã OTP mới tới email của bạn!',
                                ),
                                backgroundColor: AppTheme.primaryColor,
                              ),
                            );
                          } else {
                            ScaffoldMessenger.of(modalContext).showSnackBar(
                              SnackBar(
                                content: Text(
                                  res.errorMessage ??
                                      (isEn
                                          ? 'Failed to resend OTP.'
                                          : 'Gửi lại thất bại.'),
                                ),
                                backgroundColor: AppTheme.accentColor,
                              ),
                            );
                          }
                        },
                        icon: const Icon(Icons.refresh_rounded,
                            size: 16, color: Color(0xFF2563EB)),
                        label: Text(
                          isEn
                              ? "Didn't receive it? Resend OTP"
                              : 'Chưa nhận được? Gửi lại mã OTP',
                          style: AppFonts.inter(
                            color: const Color(0xFF2563EB),
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 6),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  void _handleGoogleLogin() async {
    final isEn =
        Provider.of<LanguageProvider>(context, listen: false).isEnglish;
    final consent = await showPrivacyConsentDialog(
      context,
      title: isEn ? 'Google Sign-In Consent' : 'Đồng ý khi sử dụng Google',
    );
    if (consent == null || !mounted) return;

    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    final success = await authProvider.loginWithGoogle(
      consentAccepted: consent.consentAccepted,
      analyticsConsent: consent.analyticsConsent,
    );
    if (!mounted) return;
    if (success) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            isEn
                ? 'Signed up / logged in successfully with Google!'
                : 'Đăng ký / Đăng nhập thành công bằng Google!',
          ),
          backgroundColor: AppTheme.primaryColor,
        ),
      );
      Navigator.pushAndRemoveUntil(
        context,
        MaterialPageRoute(builder: (_) => const MainNavigationScreen()),
        (route) => false,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    Provider.of<ThemeProvider>(context); // Listen to Theme changes
    final isEn = Provider.of<LanguageProvider>(context).isEnglish;
    final authProvider = Provider.of<AuthProvider>(context);

    return Scaffold(
      backgroundColor: AppTheme.lightBackground,
      appBar: AppBar(
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              color: AppTheme.darkTextPrimary),
          onPressed: () => Navigator.pop(context),
        ),
        elevation: 0,
        backgroundColor: Colors.transparent,
      ),
      body: Container(
        width: double.infinity,
        height: double.infinity,
        decoration: BoxDecoration(
          color: AppTheme.lightBackground,
          gradient: LinearGradient(
            colors: [
              AppTheme.lightBackground,
              AppTheme.lavenderCard.withOpacity(0.5),
            ],
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
          ),
        ),
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding:
                  const EdgeInsets.symmetric(horizontal: 24.0, vertical: 16.0),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  // Logo Badge & App Title
                  Container(
                    width: 80,
                    height: 80,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      shape: BoxShape.circle,
                      boxShadow: [
                        BoxShadow(
                          color: AppTheme.primaryColor.withOpacity(0.2),
                          blurRadius: 20,
                          spreadRadius: 2,
                          offset: const Offset(0, 6),
                        ),
                      ],
                    ),
                    padding: const EdgeInsets.all(14),
                    child: Image.asset(
                      'assets/images/logo_icon.png',
                      fit: BoxFit.contain,
                    ),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    'wearsy',
                    style: AppFonts.outfit(
                      fontSize: 32,
                      fontWeight: FontWeight.bold,
                      letterSpacing: -0.5,
                      color: AppTheme.darkTextPrimary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    isEn
                        ? 'AI Fashion Assistant & Smart Wardrobe'
                        : 'Trợ lý Thời trang & Tủ đồ Thông minh AI',
                    style: AppFonts.inter(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w500,
                      color: AppTheme.darkTextSecondary,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 20),

                  // Register Form Card (White Container)
                  Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 24, vertical: 24),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(28),
                      boxShadow: [
                        BoxShadow(
                          color: AppTheme.primaryColor.withOpacity(0.08),
                          blurRadius: 30,
                          offset: const Offset(0, 10),
                        ),
                      ],
                    ),
                    child: Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // Full Name Field
                          Text(
                            isEn ? 'Full Name' : 'Họ và Tên',
                            style: AppFonts.inter(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: AppTheme.darkTextPrimary,
                            ),
                          ),
                          const SizedBox(height: 6),
                          TextFormField(
                            controller: _nameController,
                            style: TextStyle(color: AppTheme.darkTextPrimary),
                            decoration: InputDecoration(
                              hintText: isEn ? 'John Doe' : 'Nguyễn Văn A',
                              fillColor: const Color(0xFFF7F5FC),
                              filled: true,
                              border: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(16),
                                borderSide: BorderSide.none,
                              ),
                              enabledBorder: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(16),
                                borderSide:
                                    const BorderSide(color: Color(0x1A8174DB)),
                              ),
                            ),
                            validator: (value) {
                              if (value == null || value.trim().isEmpty) {
                                return isEn
                                    ? 'Please enter your full name'
                                    : 'Vui lòng nhập họ và tên';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 16),

                          // Email Field
                          Text(
                            'Email',
                            style: AppFonts.inter(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: AppTheme.darkTextPrimary,
                            ),
                          ),
                          const SizedBox(height: 6),
                          TextFormField(
                            controller: _emailController,
                            keyboardType: TextInputType.emailAddress,
                            style: TextStyle(color: AppTheme.darkTextPrimary),
                            decoration: InputDecoration(
                              hintText: 'avannguyen@gmail.com',
                              fillColor: const Color(0xFFF7F5FC),
                              filled: true,
                              border: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(16),
                                borderSide: BorderSide.none,
                              ),
                              enabledBorder: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(16),
                                borderSide:
                                    const BorderSide(color: Color(0x1A8174DB)),
                              ),
                            ),
                            validator: (value) =>
                                SecurityUtils.validateEmail(value),
                          ),
                          const SizedBox(height: 16),

                          // Password Field
                          Text(
                            isEn ? 'Password' : 'Mật khẩu',
                            style: AppFonts.inter(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: AppTheme.darkTextPrimary,
                            ),
                          ),
                          const SizedBox(height: 6),
                          TextFormField(
                            controller: _passwordController,
                            obscureText: _obscurePassword,
                            style: TextStyle(color: AppTheme.darkTextPrimary),
                            decoration: InputDecoration(
                              hintText: '••••••••',
                              suffixIcon: IconButton(
                                icon: Icon(
                                  _obscurePassword
                                      ? Icons.visibility_off_outlined
                                      : Icons.visibility_outlined,
                                  color: AppTheme.darkTextSecondary
                                      .withOpacity(0.6),
                                  size: 20,
                                ),
                                onPressed: () {
                                  setState(() {
                                    _obscurePassword = !_obscurePassword;
                                  });
                                },
                              ),
                              fillColor: const Color(0xFFF7F5FC),
                              filled: true,
                              border: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(16),
                                borderSide: BorderSide.none,
                              ),
                              enabledBorder: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(16),
                                borderSide:
                                    const BorderSide(color: Color(0x1A8174DB)),
                              ),
                            ),
                            validator: (value) =>
                                SecurityUtils.validatePassword(value),
                          ),
                          const SizedBox(height: 16),

                          // Confirm Password Field
                          Text(
                            isEn ? 'Confirm Password' : 'Nhập lại mật khẩu',
                            style: AppFonts.inter(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: AppTheme.darkTextPrimary,
                            ),
                          ),
                          const SizedBox(height: 6),
                          TextFormField(
                            controller: _confirmPasswordController,
                            obscureText: _obscureConfirmPassword,
                            style: TextStyle(color: AppTheme.darkTextPrimary),
                            decoration: InputDecoration(
                              hintText: '••••••••',
                              suffixIcon: IconButton(
                                icon: Icon(
                                  _obscureConfirmPassword
                                      ? Icons.visibility_off_outlined
                                      : Icons.visibility_outlined,
                                  color: AppTheme.darkTextSecondary
                                      .withOpacity(0.6),
                                  size: 20,
                                ),
                                onPressed: () {
                                  setState(() {
                                    _obscureConfirmPassword =
                                        !_obscureConfirmPassword;
                                  });
                                },
                              ),
                              fillColor: const Color(0xFFF7F5FC),
                              filled: true,
                              border: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(16),
                                borderSide: BorderSide.none,
                              ),
                              enabledBorder: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(16),
                                borderSide:
                                    const BorderSide(color: Color(0x1A8174DB)),
                              ),
                            ),
                            validator: (value) {
                              if (value == null || value.isEmpty) {
                                return isEn
                                    ? 'Please confirm your password'
                                    : 'Vui lòng xác nhận mật khẩu';
                              }
                              if (value != _passwordController.text) {
                                return isEn
                                    ? 'Passwords do not match'
                                    : 'Mật khẩu xác nhận không trùng khớp';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 24),

                          CheckboxListTile(
                            contentPadding: EdgeInsets.zero,
                            controlAffinity: ListTileControlAffinity.leading,
                            activeColor: AppTheme.primaryColor,
                            value: _consentAccepted,
                            onChanged: (value) {
                              setState(() {
                                _consentAccepted = value ?? false;
                              });
                            },
                            title: Text(
                              isEn
                                  ? 'I agree for WEARSY to collect and process my personal data (name, email, clothing images) to provide the digital wardrobe and AI outfit recommendations under the Privacy Policy.'
                                  : 'Tôi đồng ý cho WEARSY thu thập và xử lý dữ liệu cá nhân (tên, email, ảnh trang phục) để cung cấp tủ đồ số và gợi ý phối đồ AI theo Chính sách bảo mật.',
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
                            value: _analyticsConsent,
                            onChanged: (value) {
                              setState(() {
                                _analyticsConsent = value ?? false;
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
                                  context: context,
                                  isScrollControlled: true,
                                  builder: (_) => Padding(
                                    padding: const EdgeInsets.all(20),
                                    child: SingleChildScrollView(
                                      child: Text(
                                        isEn
                                            ? 'WEARSY Privacy Policy\n\n'
                                                'WEARSY collects your name, email, clothing images, style preferences, and usage data to provide the digital wardrobe and AI recommendations.\n\n'
                                                'Data may be processed by Render, PostgreSQL (Render/Supabase), Cloudinary, Google Gemini, Google/Facebook Login, and Gmail SMTP.\n\n'
                                                'You have the right to access, edit, delete, restrict processing, withdraw consent, and lodge complaints.\n\n'
                                                'Contact: wearsycontacts@gmail.com'
                                            : 'Chính sách bảo mật WEARSY\n\n'
                                                'WEARSY thu thập tên, email, ảnh trang phục, sở thích phong cách và dữ liệu sử dụng để cung cấp tủ đồ số và gợi ý AI.\n\n'
                                                'Dữ liệu có thể được xử lý bởi Render, PostgreSQL (Render/Supabase), Cloudinary, Google Gemini, Google/Facebook Login và Gmail SMTP.\n\n'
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
                                isEn
                                    ? 'View Privacy Policy'
                                    : 'Xem Chính sách bảo mật',
                              ),
                            ),
                          ),
                          const SizedBox(height: 12),

                          // Submit Button
                          SizedBox(
                            width: double.infinity,
                            height: 52,
                            child: Container(
                              decoration: BoxDecoration(
                                gradient: AppTheme.primaryGradient,
                                borderRadius: BorderRadius.circular(26),
                                boxShadow: [
                                  BoxShadow(
                                    color:
                                        AppTheme.primaryColor.withOpacity(0.3),
                                    blurRadius: 16,
                                    offset: const Offset(0, 6),
                                  ),
                                ],
                              ),
                              child: ElevatedButton(
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: Colors.transparent,
                                  shadowColor: Colors.transparent,
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(26),
                                  ),
                                ),
                                onPressed: authProvider.isLoading
                                    ? null
                                    : _handleRegister,
                                child: authProvider.isLoading
                                    ? const SpinKitThreeBounce(
                                        color: Colors.white,
                                        size: 24,
                                      )
                                    : Text(
                                        isEn ? 'Register' : 'Đăng Ký',
                                        style: AppFonts.outfit(
                                          fontSize: 18,
                                          fontWeight: FontWeight.bold,
                                          color: Colors.white,
                                        ),
                                      ),
                              ),
                            ),
                          ),

                          const SizedBox(height: 20),

                          // Divider
                          Row(
                            children: [
                              const Expanded(
                                  child: Divider(
                                      color: Color(0xFFE5E0F2), height: 1)),
                              Padding(
                                padding:
                                    const EdgeInsets.symmetric(horizontal: 16),
                                child: Text(
                                  isEn ? 'Or' : 'Hoặc',
                                  style: AppFonts.inter(
                                    color: AppTheme.darkTextSecondary,
                                    fontSize: 13,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ),
                              const Expanded(
                                  child: Divider(
                                      color: Color(0xFFE5E0F2), height: 1)),
                            ],
                          ),

                          const SizedBox(height: 18),

                          // Google SSO Button
                          SizedBox(
                            width: double.infinity,
                            height: 52,
                            child: InkWell(
                              onTap: authProvider.isLoading
                                  ? null
                                  : _handleGoogleLogin,
                              borderRadius: BorderRadius.circular(26),
                              child: Container(
                                decoration: BoxDecoration(
                                  color: const Color(0xFFF7F5FC),
                                  borderRadius: BorderRadius.circular(26),
                                  border: Border.all(
                                      color: const Color(0xFFE5E0F2)),
                                ),
                                child: Row(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    Image.asset(
                                      'assets/images/google_logo.png',
                                      width: 26,
                                      height: 26,
                                      fit: BoxFit.contain,
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(height: 20),

                          // Login Link
                          Center(
                            child: GestureDetector(
                              onTap: () => Navigator.pop(context),
                              child: RichText(
                                textAlign: TextAlign.center,
                                text: TextSpan(
                                  style: AppFonts.inter(
                                    fontSize: 13,
                                    color: AppTheme.darkTextSecondary,
                                  ),
                                  children: [
                                    TextSpan(
                                      text: isEn
                                          ? 'Already have a Wearsy account? - '
                                          : 'Đã có tài khoản Wearsy? - ',
                                    ),
                                    TextSpan(
                                      text: isEn
                                          ? 'Log in now'
                                          : 'Đăng nhập ngay',
                                      style: AppFonts.inter(
                                        color: AppTheme.primaryColor,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
