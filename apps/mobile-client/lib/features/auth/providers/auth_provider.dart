import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/network/api_client.dart';
import '../../../core/services/email_service.dart';
import '../../../core/storage/token_storage.dart';
import '../models/user_model.dart';
import '../services/auth_service.dart';

enum AuthStatus { uninitialized, authenticated, unauthenticated }

class AuthProvider with ChangeNotifier {
  final AuthService _authService = AuthService();

  AuthStatus _status = AuthStatus.uninitialized;
  UserModel? _user;
  bool _isLoading = false;
  String? _errorMessage;
  bool _hasLoggedOut = false;

  AuthStatus get status => _status;
  UserModel? get user => _user;
  bool get isAuthenticated => _status == AuthStatus.authenticated;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  bool get hasLoggedOut => _hasLoggedOut;

  AuthProvider() {
    checkAuthStatus();
  }

  Future<void> checkAuthStatus() async {
    _isLoading = true;
    notifyListeners();

    try {
      final prefs = await SharedPreferences.getInstance();
      _hasLoggedOut = prefs.getBool('has_logged_out') ?? false;
      final hasToken = await TokenStorage.hasToken();
      if (hasToken) {
        _user = await _authService.getProfile();
        _status = AuthStatus.authenticated;
      } else {
        _status = AuthStatus.unauthenticated;
      }
    } catch (_) {
      // Token might be expired or invalid
      await TokenStorage.clearSession();
      _user = null;
      _status = AuthStatus.unauthenticated;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> _setHasLoggedOut(bool value) async {
    _hasLoggedOut = value;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool('has_logged_out', value);
    } catch (_) {}
  }

  Future<bool> login(String email, String password) async {
    _setLoading(true);
    _clearError();

    try {
      final authData =
          await _authService.login(email: email, password: password);
      _user = authData.user;
      _status = AuthStatus.authenticated;
      await _setHasLoggedOut(false);
      notifyListeners();
      return true;
    } on ApiException catch (e) {
      _setError(e.message);
      return false;
    } catch (e) {
      _setError('Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<bool> loginWithGoogle({
    bool consentAccepted = false,
    bool analyticsConsent = false,
  }) async {
    _setLoading(true);
    _clearError();

    try {
      final authData = await _authService.loginWithGoogle(
        consentAccepted: consentAccepted,
        analyticsConsent: analyticsConsent,
      );
      _user = authData.user;
      _status = AuthStatus.authenticated;
      await _setHasLoggedOut(false);
      notifyListeners();
      return true;
    } on ApiException catch (e) {
      _setError(e.message);
      return false;
    } catch (e) {
      _setError('Đăng nhập Google thất bại: ${e.toString()}');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<bool> loginWithFacebook({
    bool consentAccepted = false,
    bool analyticsConsent = false,
  }) async {
    _setLoading(true);
    _clearError();

    try {
      final authData = await _authService.loginWithFacebook(
        consentAccepted: consentAccepted,
        analyticsConsent: analyticsConsent,
      );
      _user = authData.user;
      _status = AuthStatus.authenticated;
      await _setHasLoggedOut(false);
      notifyListeners();
      return true;
    } catch (e) {
      _setError('Đăng nhập Facebook thất bại. Vui lòng thử lại.');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<bool> register(
    String fullName,
    String email,
    String password, {
    required String emailVerificationToken,
    String? gender,
    DateTime? birthDate,
    bool consentAccepted = false,
    bool analyticsConsent = false,
  }) async {
    _setLoading(true);
    _clearError();

    try {
      final authData = await _authService.register(
        fullName: fullName,
        email: email,
        password: password,
        emailVerificationToken: emailVerificationToken,
        gender: gender,
        birthDate: birthDate,
        consentAccepted: consentAccepted,
        analyticsConsent: analyticsConsent,
      );
      _user = authData.user;
      _status = AuthStatus.authenticated;
      await _setHasLoggedOut(false);
      notifyListeners();
      return true;
    } on ApiException catch (e) {
      _setError(e.message);
      return false;
    } catch (e) {
      _setError('Đăng ký thất bại. Email có thể đã được sử dụng.');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<EmailSendResult> sendOtpEmail(String email, {String? fullName}) async {
    _setLoading(true);
    _clearError();
    try {
      final result = await _authService.sendOtpEmail(email, fullName: fullName);
      if (!result.success && result.errorMessage != null) {
        _setError(result.errorMessage!);
      }
      return result;
    } catch (e) {
      final err = 'Không thể gửi mã OTP về email: ${e.toString()}';
      _setError(err);
      return EmailSendResult(success: false, errorMessage: err);
    } finally {
      _setLoading(false);
    }
  }

  Future<String?> verifyOtp(String email, String otpCode) async {
    _clearError();
    try {
      return await _authService.verifyOtp(email, otpCode);
    } on ApiException catch (e) {
      _setError(e.message);
      return null;
    } catch (e) {
      _setError('Không thể xác minh OTP. Vui lòng thử lại.');
      return null;
    }
  }

  Future<bool> updateStyleProfile(Map<String, dynamic> styleData) async {
    _setLoading(true);
    _clearError();

    try {
      final updatedUser = await _authService.updateStyleProfile(styleData);
      _user = updatedUser;
      notifyListeners();
      return true;
    } on ApiException catch (e) {
      _setError(e.message);
      return false;
    } catch (e) {
      _setError('Cập nhật hồ sơ phong cách thất bại.');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<bool> updateUserInfo({required String fullName}) async {
    _setLoading(true);
    _clearError();
    try {
      if (_user != null) {
        _user = _user!.copyWith(fullName: fullName);
        try {
          final prefs = await SharedPreferences.getInstance();
          final cleanEmail = _user!.email.trim().toLowerCase();
          await prefs.setString(
              'user_custom_name_$cleanEmail', fullName.trim());
        } catch (_) {}
        final token = await TokenStorage.getToken() ?? 'mock_token';
        await TokenStorage.saveSession(
          token: token,
          userId: _user!.id,
          email: _user!.email,
          fullName: fullName,
        );
        await _authService.persistUserProfile(_user!);
        await _authService.updateProfileOnServer(
          fullName: fullName,
          userEmail: _user!.email,
        );
      }
      notifyListeners();
      return true;
    } catch (e) {
      _setError('Cập nhật thông tin thất bại.');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<bool> updateAvatar(String avatarPath) async {
    try {
      if (_user != null) {
        _user = _user!.copyWith(avatarUrl: avatarPath);
        await _authService.persistUserProfile(_user!);
        await _authService.updateProfileOnServer(
          avatarUrl: avatarPath,
          userEmail: _user!.email,
        );
        notifyListeners();
      }
      return true;
    } catch (e) {
      _setError('Cập nhật ảnh đại diện thất bại.');
      return false;
    }
  }

  Future<bool> changePassword({
    required String oldPassword,
    required String newPassword,
  }) async {
    _setLoading(true);
    _clearError();
    try {
      await _authService.changePassword(
        oldPassword: oldPassword,
        newPassword: newPassword,
      );
      return true;
    } on ApiException catch (e) {
      _setError(e.message);
      return false;
    } catch (e) {
      _setError('Đổi mật khẩu thất bại. Vui lòng thử lại.');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<void> logout() async {
    await _authService.logout();
    _user = null;
    _status = AuthStatus.unauthenticated;
    await _setHasLoggedOut(true);
    notifyListeners();
  }

  Future<bool> deleteAccount() async {
    _setLoading(true);
    _clearError();
    try {
      await _authService.deleteAccount();
      _user = null;
      _status = AuthStatus.unauthenticated;
      await _setHasLoggedOut(true);
      notifyListeners();
      return true;
    } catch (e) {
      if (e is ApiException) {
        _setError(e.message);
      } else {
        _setError('Xóa tài khoản thất bại. Vui lòng thử lại.');
      }
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<bool> upgradeVip(String couponCode) async {
    _setLoading(true);
    _clearError();
    try {
      final updatedUser = await _authService.upgradeVip(couponCode: couponCode);
      _user = updatedUser;
      notifyListeners();
      return true;
    } on ApiException catch (e) {
      _setError(e.message);
      return false;
    } catch (e) {
      _setError(
          'Nâng cấp WEARSY PREMIUM thất bại. Vui lòng kiểm tra lại mã coupon.');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<void> resetAccountsToDefault() async {
    await _authService.resetAllAccountsToDefault();
    _user = null;
    _status = AuthStatus.unauthenticated;
    notifyListeners();
  }

  void _setLoading(bool loading) {
    _isLoading = loading;
    notifyListeners();
  }

  void _setError(String message) {
    _errorMessage = message;
    notifyListeners();
  }

  void _clearError() {
    _errorMessage = null;
    notifyListeners();
  }
}
