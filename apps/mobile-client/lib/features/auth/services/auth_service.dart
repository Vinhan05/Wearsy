import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter_facebook_auth/flutter_facebook_auth.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/constants/api_constants.dart';
import '../../../core/mock/mock_data_service.dart';
import '../../../core/network/api_client.dart';
import '../../../core/services/email_service.dart';
import '../../../core/storage/token_storage.dart';
import '../models/user_model.dart';

class AuthService {
  final ApiClient _apiClient = ApiClient();
  final GoogleSignIn _googleSignIn = GoogleSignIn(
    serverClientId:
        '542169574265-god0pmi4siobijlobf42ooiggc41d0cr.apps.googleusercontent.com',
    scopes: ['email', 'profile'],
  );

  bool _isDefaultOrEmailName(String? name, String email) {
    if (name == null || name.trim().isEmpty) return true;
    final n = name.trim().toLowerCase();
    final cleanEmail = email.trim().toLowerCase();
    final prefix = cleanEmail.split('@')[0];
    if (n == 'nguyễn văn demo' ||
        n == 'a con dog' ||
        n == 'acondog468' ||
        n == 'acondog' ||
        n == 'user 1') {
      return true;
    }
    if (n.contains('@')) return true;
    if (n == prefix) return true;
    if (n == _deriveNameFromEmail(cleanEmail).toLowerCase()) return true;
    if (n.replaceAll(' ', '') ==
        prefix.replaceAll('.', '').replaceAll('_', '')) {
      return true;
    }
    return false;
  }

  /// Real Email & Password Login with Backend Database API
  /// Merge with local persistent profile so user's custom name, avatar, and VIP status are never lost
  Future<UserModel> _mergeWithLocalSavedUser(UserModel newUser) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final cleanEmail = newUser.email.trim().toLowerCase();
      final savedJson = prefs.getString('saved_user_profile_$cleanEmail');
      final explicitlySavedName =
          prefs.getString('user_custom_name_$cleanEmail');
      if (savedJson != null && savedJson.isNotEmpty) {
        final decoded = jsonDecode(savedJson) as Map<String, dynamic>;
        final savedUser = UserModel.fromJson(decoded);

        final isSavedCustom =
            !_isDefaultOrEmailName(savedUser.fullName, cleanEmail);
        final isNewCustom =
            !_isDefaultOrEmailName(newUser.fullName, cleanEmail);
        final hasExplicit = explicitlySavedName != null &&
            !_isDefaultOrEmailName(explicitlySavedName, cleanEmail);

        String bestFullName;
        if (hasExplicit) {
          bestFullName = explicitlySavedName;
        } else if (isSavedCustom && !isNewCustom) {
          bestFullName = savedUser.fullName;
        } else if (isNewCustom) {
          bestFullName = newUser.fullName;
        } else if (isSavedCustom) {
          bestFullName = savedUser.fullName;
        } else {
          bestFullName = newUser.fullName.isNotEmpty
              ? newUser.fullName
              : (savedUser.fullName.isNotEmpty
                  ? savedUser.fullName
                  : _deriveNameFromEmail(cleanEmail));
        }

        // Tự động đồng bộ tên tùy chỉnh lên server
        if ((isSavedCustom || hasExplicit) && !isNewCustom) {
          updateProfileOnServer(
            fullName: bestFullName,
            userEmail: cleanEmail,
          );
        }

        final bestAvatar = newUser.avatarUrl ?? savedUser.avatarUrl;
        final isVip = newUser.hasActiveVip ||
            savedUser.hasActiveVip ||
            newUser.isVip ||
            savedUser.isVip;

        DateTime? bestExpiry = newUser.vipExpiresAt;
        if (savedUser.vipExpiresAt != null) {
          if (bestExpiry == null ||
              savedUser.vipExpiresAt!.isAfter(bestExpiry)) {
            bestExpiry = savedUser.vipExpiresAt;
          }
        }

        return newUser.copyWith(
          fullName: bestFullName,
          avatarUrl: bestAvatar,
          isVip: isVip,
          vipExpiresAt: bestExpiry,
          preferredStyles: savedUser.preferredStyles.isNotEmpty
              ? savedUser.preferredStyles
              : newUser.preferredStyles,
          bodyMeasurements:
              savedUser.bodyMeasurements ?? newUser.bodyMeasurements,
          budgetRange: savedUser.budgetRange ?? newUser.budgetRange,
          colorPreferences:
              savedUser.colorPreferences ?? newUser.colorPreferences,
        );
      }
    } catch (_) {}
    return newUser;
  }

  /// Real Email & Password Login with Backend Database API
  Future<AuthSuccessData> login({
    required String email,
    required String password,
    String? fullName,
  }) async {
    final cleanEmail = email.trim().toLowerCase();

    // Đăng nhập trực tiếp qua Server Backend API (PostgreSQL database)
    try {
      final response = await _apiClient.post(
        ApiConstants.login,
        body: {'email': cleanEmail, 'password': password},
      );
      final rawAuthData = AuthSuccessData.fromJson(response);
      final mergedUser = await _mergeWithLocalSavedUser(rawAuthData.user);
      await TokenStorage.saveSession(
        token: rawAuthData.token,
        userId: mergedUser.id,
        email: mergedUser.email,
        fullName: mergedUser.fullName,
      );
      await persistUserProfile(mergedUser);
      return AuthSuccessData(
        token: rawAuthData.token,
        expiresIn: rawAuthData.expiresIn,
        user: mergedUser,
      );
    } on ApiException catch (e) {
      if (e.statusCode == 401 || e.statusCode == 400 || e.statusCode == 403) {
        throw ApiException(
          statusCode: 401,
          message:
              'Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.',
        );
      }
      rethrow;
    } catch (e) {
      throw ApiException(
        statusCode: 500,
        message:
            'Không thể kết nối đến máy chủ Backend. Vui lòng kiểm tra kết nối mạng và thử lại.',
      );
    }
  }

  /// Real Google SSO Authentication with dynamic user profile extraction
  Future<AuthSuccessData> loginWithGoogle({
    bool consentAccepted = false,
    bool analyticsConsent = false,
  }) async {
    if (!consentAccepted) {
      throw ApiException(
        statusCode: 400,
        message: 'Bạn cần đồng ý xử lý dữ liệu cá nhân để tiếp tục.',
      );
    }
    // 1. Clear any stale session cache
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove('saved_user_profile_current');
    } catch (_) {}

    // 2. Sign out past session to always prompt Google account picker
    try {
      await _googleSignIn.signOut();
    } catch (_) {}

    // 3. Interactive Sign In via native Google Play Services dialog
    GoogleSignInAccount? googleUser;
    try {
      googleUser = await _googleSignIn.signIn();
    } catch (e) {
      debugPrint('[AuthService] GoogleSignIn error: $e');
      throw ApiException(
        statusCode: 400,
        message: 'Lỗi xác thực Google ($e). Vui lòng thử lại.',
      );
    }

    if (googleUser == null) {
      throw ApiException(
        statusCode: 400,
        message: 'Đăng nhập Google đã bị hủy.',
      );
    }

    final googleAuthentication = await googleUser.authentication;
    final idToken = googleAuthentication.idToken;
    if (idToken == null || idToken.isEmpty) {
      throw ApiException(
        statusCode: 401,
        message: 'Không nhận được ID token hợp lệ từ Google.',
      );
    }

    final realEmail = googleUser.email.trim().toLowerCase();
    final realName = (googleUser.displayName != null &&
            googleUser.displayName!.trim().isNotEmpty)
        ? googleUser.displayName!.trim()
        : _deriveNameFromEmail(realEmail);
    final photoUrl = googleUser.photoUrl;
    final googleId = googleUser.id;

    final cleanEmail = realEmail;
    final prefs = await SharedPreferences.getInstance();
    final explicitlySavedName = prefs.getString('user_custom_name_$cleanEmail');
    final savedJson = prefs.getString('saved_user_profile_$cleanEmail');
    String? localSavedName;
    if (explicitlySavedName != null &&
        explicitlySavedName.trim().isNotEmpty &&
        !_isDefaultOrEmailName(explicitlySavedName, cleanEmail)) {
      localSavedName = explicitlySavedName.trim();
    } else if (savedJson != null && savedJson.isNotEmpty) {
      try {
        final decoded = jsonDecode(savedJson) as Map<String, dynamic>;
        final n =
            decoded['full_name']?.toString() ?? decoded['fullName']?.toString();
        if (n != null && !_isDefaultOrEmailName(n, cleanEmail)) {
          localSavedName = n.trim();
        }
      } catch (_) {}
    }

    final finalEmail = cleanEmail;
    final finalName = localSavedName ?? realName;

    late final UserModel serverUser;
    late final String serverToken;
    try {
      final res = await _apiClient.post(
        ApiConstants.googleLogin,
        body: {
          'id_token': idToken,
          'email': finalEmail,
          'full_name': finalName,
          'avatar_url': photoUrl,
          'google_id': googleId,
          'consentAccepted': consentAccepted,
          'analyticsConsent': analyticsConsent,
          'consentVersion': 'wearsy-privacy-v1',
        },
      );
      if (res is! Map<String, dynamic> ||
          res['user'] is! Map<String, dynamic> ||
          res['token'] is! String ||
          (res['token'] as String).isEmpty) {
        throw ApiException(
          statusCode: 500,
          message: 'Máy chủ trả về dữ liệu đăng nhập Google không hợp lệ.',
        );
      }
      serverUser = UserModel.fromJson(res['user'] as Map<String, dynamic>);
      serverToken = res['token'] as String;
    } catch (err) {
      debugPrint('[AuthService] Backend googleLogin sync error: $err');
      if (err is ApiException) rethrow;
      throw ApiException(
        statusCode: 500,
        message: 'Không thể đồng bộ tài khoản Google với máy chủ.',
      );
    }

    final mergedUser = await _mergeWithLocalSavedUser(serverUser);

    await TokenStorage.saveSession(
      token: serverToken,
      userId: mergedUser.id,
      email: finalEmail,
      fullName: mergedUser.fullName,
    );
    await persistUserProfile(mergedUser);
    await Future.delayed(const Duration(milliseconds: 300));

    return AuthSuccessData(
      token: serverToken,
      expiresIn: 86400,
      user: mergedUser,
    );
  }

  /// Real Facebook SSO Authentication
  Future<AuthSuccessData> loginWithFacebook({
    bool consentAccepted = false,
    bool analyticsConsent = false,
  }) async {
    if (!consentAccepted) {
      throw ApiException(
        statusCode: 400,
        message: 'Bạn cần đồng ý xử lý dữ liệu cá nhân để tiếp tục.',
      );
    }
    String? realEmail;
    String? realName;
    late final String providerAccessToken;

    try {
      final LoginResult result = await FacebookAuth.instance.login(
        permissions: ['email', 'public_profile'],
      );

      final tokenString = result.accessToken?.tokenString;
      if (result.status != LoginStatus.success ||
          tokenString == null ||
          tokenString.isEmpty) {
        throw ApiException(
          statusCode: 400,
          message: 'Đăng nhập Facebook đã bị hủy hoặc không hợp lệ.',
        );
      }
      providerAccessToken = tokenString;
      final userData = await FacebookAuth.instance.getUserData();
      realEmail = userData['email'] as String?;
      realName = userData['name'] as String?;
    } on ApiException {
      rethrow;
    } catch (error) {
      throw ApiException(
        statusCode: 401,
        message: 'Không thể xác thực tài khoản Facebook: $error',
      );
    }

    if (realEmail == null || realEmail.trim().isEmpty) {
      throw ApiException(
        statusCode: 400,
        message: 'Tài khoản Facebook không cung cấp email.',
      );
    }
    final finalEmail = realEmail.trim().toLowerCase();
    final finalName = realName ?? _deriveNameFromEmail(finalEmail);

    late final UserModel serverUser;
    late final String serverToken;
    try {
      final res = await _apiClient.post(
        ApiConstants.facebookLogin,
        body: {
          'access_token': providerAccessToken,
          'email': finalEmail,
          'full_name': finalName,
          'consentAccepted': consentAccepted,
          'analyticsConsent': analyticsConsent,
          'consentVersion': 'wearsy-privacy-v1',
        },
      );
      if (res is! Map<String, dynamic> ||
          res['user'] is! Map<String, dynamic> ||
          res['token'] is! String ||
          (res['token'] as String).isEmpty) {
        throw ApiException(
          statusCode: 500,
          message: 'Máy chủ trả về dữ liệu đăng nhập Facebook không hợp lệ.',
        );
      }
      serverUser = UserModel.fromJson(res['user'] as Map<String, dynamic>);
      serverToken = res['token'] as String;
    } catch (err) {
      if (err is ApiException) rethrow;
      throw ApiException(
        statusCode: 500,
        message: 'Không thể đồng bộ tài khoản Facebook với máy chủ.',
      );
    }

    final mergedUser = await _mergeWithLocalSavedUser(serverUser);

    await TokenStorage.saveSession(
      token: serverToken,
      userId: mergedUser.id,
      email: finalEmail,
      fullName: mergedUser.fullName,
    );
    await persistUserProfile(mergedUser);
    await Future.delayed(const Duration(milliseconds: 300));

    return AuthSuccessData(
      token: serverToken,
      expiresIn: 86400,
      user: mergedUser,
    );
  }

  /// Real Registration via Backend Database API
  Future<AuthSuccessData> register({
    required String fullName,
    required String email,
    required String password,
    required String emailVerificationToken,
    String? gender,
    DateTime? birthDate,
    bool consentAccepted = false,
    bool analyticsConsent = false,
  }) async {
    if (!consentAccepted) {
      throw ApiException(
        statusCode: 400,
        message: 'Bạn cần đồng ý xử lý dữ liệu cá nhân trước khi đăng ký.',
      );
    }
    final cleanEmail = email.trim().toLowerCase();

    try {
      final response = await _apiClient.post(
        ApiConstants.register,
        body: {
          'full_name': fullName,
          'email': cleanEmail,
          'password': password,
          'emailVerificationToken': emailVerificationToken,
          'consentAccepted': true,
          'analyticsConsent': analyticsConsent,
          'consentVersion': 'wearsy-privacy-v1',
        },
      );
      final authData = AuthSuccessData.fromJson(response);
      await TokenStorage.saveSession(
        token: authData.token,
        userId: authData.user.id,
        email: authData.user.email,
        fullName: authData.user.fullName,
      );
      await _persistUserProfile(authData.user);
      return authData;
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException(
        statusCode: 500,
        message: 'Không thể kết nối đến máy chủ để hoàn tất đăng ký.',
      );
    }
  }

  /// Gửi mã OTP xác thực tới Email người dùng (ưu tiên qua Server API với SMTP lưu trên server)
  Future<EmailSendResult> sendOtpEmail(String email, {String? fullName}) async {
    final cleanEmail = email.trim().toLowerCase();

    // 1. Gọi API Backend Server để gửi OTP bằng SMTP cấu hình trên Server
    try {
      final res = await _apiClient.post(
        ApiConstants.sendOtp,
        body: {'email': cleanEmail, 'fullName': fullName},
      );
      if (res != null && res['success'] == true) {
        return EmailSendResult(success: true);
      }
      if (res != null && res['message'] != null) {
        return EmailSendResult(
          success: false,
          errorMessage: res['message'].toString(),
        );
      }
    } catch (e) {
      final err = e.toString();
      if (err.contains('SMTP_USER') || err.contains('SMTP_PASS')) {
        return EmailSendResult(
          success: false,
          errorMessage:
              'Server chưa được cấu hình thông tin SMTP_USER & SMTP_PASS trong file .env.',
          isConfigMissing: true,
        );
      }
      return EmailSendResult(
        success: false,
        errorMessage: 'Lỗi kết nối máy chủ (${ApiConstants.baseUrl}): $err',
      );
    }

    return EmailSendResult(
      success: false,
      errorMessage: 'Không thể gửi mã OTP. Vui lòng thử lại sau giây lát.',
    );
  }

  /// Xác minh OTP tại server và nhận quyền đăng ký gắn với email đã xác minh.
  Future<String> verifyOtp(String email, String otpCode) async {
    final cleanEmail = email.trim().toLowerCase();
    final response = await _apiClient.post(
      ApiConstants.verifyOtp,
      body: {'email': cleanEmail, 'otp': otpCode.trim()},
    );
    final verificationToken = response['verificationToken']?.toString();
    if (response['success'] != true ||
        verificationToken == null ||
        verificationToken.isEmpty) {
      throw ApiException(
        statusCode: 502,
        message: 'Máy chủ không trả về quyền đăng ký đã xác minh.',
      );
    }
    return verificationToken;
  }

  Future<UserModel> _getSavedOrMockUser(
      String cleanEmail, String fullName) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedJson = prefs.getString('saved_user_profile_$cleanEmail');
      if (savedJson != null && savedJson.isNotEmpty) {
        final decoded = jsonDecode(savedJson) as Map<String, dynamic>;
        final user = UserModel.fromJson(decoded);
        return user.copyWith(
          email: cleanEmail,
          fullName: (fullName.isNotEmpty &&
                  !_isDefaultOrEmailName(fullName, cleanEmail))
              ? fullName
              : (user.fullName.isNotEmpty
                  ? user.fullName
                  : _deriveNameFromEmail(cleanEmail)),
        );
      }
    } catch (_) {}

    final bestName =
        (fullName.isNotEmpty && !_isDefaultOrEmailName(fullName, cleanEmail))
            ? fullName
            : _deriveNameFromEmail(cleanEmail);

    return MockDataService.getMockAuthData(
      email: cleanEmail,
      fullName: bestName,
    ).user;
  }

  Future<UserModel> getProfile() async {
    final email = await TokenStorage.getUserEmail() ?? '';
    final cleanEmail = email.trim().toLowerCase();
    final fullName = await TokenStorage.getUserName() ?? 'Người Dùng WEARSY';

    // 1. Luôn tải trực tiếp từ PostgreSQL Server Database trước để đảm bảo dữ liệu mới nhất
    try {
      final response = await _apiClient.get(
        ApiConstants.profile,
        queryParameters: {'email': cleanEmail},
      );
      if (response is Map<String, dynamic> && response['email'] != null) {
        final serverUser = UserModel.fromJson(response);
        final merged = await _mergeWithLocalSavedUser(serverUser);
        await _persistUserProfile(merged);
        return merged;
      }
    } catch (_) {}

    // 2. Fallback nếu mất mạng hoặc offline: Đọc từ cache theo đúng email người dùng
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedUserJson = prefs.getString('saved_user_profile_$cleanEmail');
      if (savedUserJson != null && savedUserJson.isNotEmpty) {
        final decoded = jsonDecode(savedUserJson) as Map<String, dynamic>;
        return UserModel.fromJson(decoded);
      }
    } catch (_) {}

    return await _getSavedOrMockUser(cleanEmail, fullName);
  }

  Future<UserModel> updateStyleProfile(Map<String, dynamic> styleData) async {
    try {
      final response = await _apiClient.put(
        ApiConstants.styleProfile,
        body: styleData,
      );
      final user = UserModel.fromJson(response);
      await _persistUserProfile(user);
      return user;
    } catch (_) {
      final currentUser = await getProfile();
      final updatedUser = currentUser.copyWith(
        preferredStyles: (styleData['preferred_styles'] as List<dynamic>?)
            ?.map((e) => e.toString())
            .toList(),
        colorPreferences: styleData['color_preferences'] is Map
            ? Map<String, dynamic>.from(styleData['color_preferences'] as Map)
            : null,
        budgetRange: styleData['budget_range'] is Map
            ? Map<String, dynamic>.from(styleData['budget_range'] as Map)
            : null,
        bodyMeasurements: styleData['body_measurements'] is Map
            ? Map<String, dynamic>.from(styleData['body_measurements'] as Map)
            : null,
      );
      await _persistUserProfile(updatedUser);
      await Future.delayed(const Duration(milliseconds: 300));
      return updatedUser;
    }
  }

  Future<void> updateProfileOnServer(
      {String? fullName, String? avatarUrl, String? userEmail}) async {
    try {
      var email = userEmail ?? await TokenStorage.getUserEmail() ?? '';
      if (email.isEmpty) {
        final cached = await getProfile();
        email = cached.email;
      }
      if (email.isNotEmpty) {
        await _apiClient.put(
          ApiConstants.profile,
          body: {
            'email': email.trim().toLowerCase(),
            if (fullName != null) 'full_name': fullName.trim(),
            if (avatarUrl != null) 'avatar_url': avatarUrl,
          },
        );
      }
    } catch (_) {}
  }

  Future<void> persistUserProfile(UserModel user) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final storedEmail = await TokenStorage.getUserEmail();
      final emailToUse =
          user.email.isNotEmpty ? user.email : (storedEmail ?? '');
      final cleanEmail = emailToUse.trim().toLowerCase();
      final jsonStr = jsonEncode(user.toJson());
      await prefs.setString('saved_user_profile_$cleanEmail', jsonStr);
      await prefs.setString('saved_user_profile_current', jsonStr);
    } catch (_) {}
  }

  Future<void> _persistUserProfile(UserModel user) => persistUserProfile(user);

  Future<void> logout() async {
    try {
      await _googleSignIn.signOut().timeout(const Duration(seconds: 2));
    } catch (_) {}
    try {
      await FacebookAuth.instance.logOut().timeout(const Duration(seconds: 2));
    } catch (_) {}
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove('saved_user_profile_current');
    } catch (_) {}
    await TokenStorage.clearSession();
  }

  /// Đổi mật khẩu tài khoản qua Backend API
  Future<void> changePassword({
    required String oldPassword,
    required String newPassword,
  }) async {
    // Gọi trực tiếp API Backend
    try {
      await _apiClient.post(
        '/auth/change-password',
        body: {
          'old_password': oldPassword,
          'new_password': newPassword,
        },
      );
      await TokenStorage.clearSession();
    } on ApiException catch (e) {
      if (e.statusCode == 400 || e.statusCode == 401) {
        throw ApiException(
          statusCode: 400,
          message: 'Mật khẩu hiện tại không chính xác. Vui lòng kiểm tra lại.',
        );
      }
      rethrow;
    } catch (_) {
      throw ApiException(
        statusCode: 500,
        message: 'Không thể kết nối đến máy chủ Backend để đổi mật khẩu.',
      );
    }
  }

  /// Cập nhật hoặc rút lại đồng ý phân tích hành vi (VN Law 91/2025/QH15)
  Future<bool> updateAnalyticsConsent(bool analyticsConsent) async {
    final response = await _apiClient.put(
      ApiConstants.consent,
      body: {'analyticsConsent': analyticsConsent},
    );
    final updated =
        response is Map<String, dynamic> && response['analyticsConsent'] is bool
            ? response['analyticsConsent'] as bool
            : analyticsConsent;

    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool('pref_analytics_enabled', updated);
      final cached = await getProfile();
      await _persistUserProfile(cached.copyWith(analyticsConsent: updated));
    } catch (_) {}

    return updated;
  }

  /// Xóa tài khoản vĩnh viễn
  Future<void> deleteAccount() async {
    final email = await TokenStorage.getUserEmail() ?? '';
    final cleanEmail = email.trim().toLowerCase();

    await _apiClient.delete('/users/profile');

    try {
      final prefs = await SharedPreferences.getInstance();
      if (cleanEmail.isNotEmpty) {
        await prefs.remove('saved_user_profile_$cleanEmail');
        await prefs.remove('user_pwd_$cleanEmail');
        await prefs.remove('reg_pwd_$cleanEmail');
        await prefs.remove('reg_name_$cleanEmail');
        await prefs.remove('is_new_account_$cleanEmail');
        await prefs.remove('custom_wardrobe_items_$cleanEmail');
        await prefs.remove('custom_outfits_$cleanEmail');
      }
      await prefs.remove('saved_user_profile_current');
      await _googleSignIn.signOut();
      await FacebookAuth.instance.logOut();
    } catch (_) {}

    await TokenStorage.clearSession();
  }

  /// Nâng cấp tài khoản VIP bằng mã Coupon (WEARSY -> 1 năm VIP)
  Future<UserModel> upgradeVip({required String couponCode}) async {
    final cleanCoupon = couponCode.trim().toUpperCase();

    if (cleanCoupon != 'WEARSY') {
      throw ApiException(
        statusCode: 400,
        message:
            'Mã Coupon không hợp lệ. Vui lòng nhập đúng mã "WEARSY" để nhận 1 năm WEARSY PREMIUM!',
      );
    }

    var email = await TokenStorage.getUserEmail() ?? '';
    if (email.isEmpty) {
      final cached = await getProfile();
      email = cached.email;
    }
    final cleanEmail = email.trim().toLowerCase();

    try {
      final response = await _apiClient.post(
        ApiConstants.upgradeVip,
        body: {
          'coupon': cleanCoupon,
          if (cleanEmail.isNotEmpty) 'email': cleanEmail,
        },
      );
      if (response is Map<String, dynamic> && response['user'] != null) {
        final serverUser =
            UserModel.fromJson(response['user'] as Map<String, dynamic>);
        final merged = await _mergeWithLocalSavedUser(serverUser);
        await _persistUserProfile(merged);
        return merged;
      }
    } catch (_) {}

    final currentUser = await getProfile();
    final now = DateTime.now();
    DateTime baseTime = now;
    if (currentUser.vipExpiresAt != null &&
        currentUser.vipExpiresAt!.isAfter(now)) {
      baseTime = currentUser.vipExpiresAt!;
    }

    final newVipExpiry = baseTime.add(const Duration(days: 365));
    final updatedUser = currentUser.copyWith(
      isVip: true,
      vipExpiresAt: newVipExpiry,
    );

    await _persistUserProfile(updatedUser);
    return updatedUser;
  }

  /// Khôi phục toàn bộ tài khoản và cấu hình về trạng thái mặc định ban đầu
  Future<void> resetAllAccountsToDefault() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.clear();
      await TokenStorage.clearSession();
    } catch (_) {}
  }

  String _deriveNameFromEmail(String email) {
    if (email.contains('@')) {
      final prefix = email.split('@')[0].toLowerCase();
      if (prefix.contains('vinhan') || prefix.contains('vi.nhan')) {
        return 'Vi Nhân';
      }
      final parts = prefix.replaceAll('.', ' ').replaceAll('_', ' ');
      return parts
          .split(' ')
          .map((w) =>
              w.isNotEmpty ? '${w[0].toUpperCase()}${w.substring(1)}' : '')
          .join(' ')
          .trim();
    }
    return email;
  }
}
