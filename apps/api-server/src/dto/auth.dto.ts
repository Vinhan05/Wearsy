import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  Matches,
  IsBoolean,
} from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Email không đúng định dạng.' })
  @IsNotEmpty({ message: 'Email không được để trống.' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Mật khẩu không được để trống.' })
  @MinLength(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự.' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)/, {
    message: 'Mật khẩu phải chứa ít nhất 1 chữ cái và 1 chữ số.',
  })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Họ tên không được để trống.' })
  full_name: string;

  @IsString()
  @IsNotEmpty({ message: 'Cần xác minh email trước khi đăng ký.' })
  emailVerificationToken: string;

  @IsBoolean({ message: 'Vui lòng xác nhận đồng ý xử lý dữ liệu.' })
  consentAccepted: boolean;

  @IsBoolean()
  @IsOptional()
  analyticsConsent?: boolean;

  @IsString()
  @IsOptional()
  consentVersion?: string;
}

export class LoginDto {
  @IsEmail({}, { message: 'Email không đúng định dạng.' })
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}

export class SsoLoginDto {
  @IsEmail({}, { message: 'Email không đúng định dạng.' })
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  id_token?: string;

  @IsString()
  @IsOptional()
  access_token?: string;

  @IsString()
  @IsOptional()
  full_name?: string;

  @IsString()
  @IsOptional()
  avatar_url?: string;

  @IsString()
  @IsOptional()
  google_id?: string;

  @IsString()
  @IsOptional()
  facebook_id?: string;

  @IsBoolean({ message: 'Vui lòng xác nhận đồng ý xử lý dữ liệu.' })
  @IsOptional()
  consentAccepted?: boolean;

  @IsBoolean()
  @IsOptional()
  analyticsConsent?: boolean;

  @IsString()
  @IsOptional()
  consentVersion?: string;
}

export class SendOtpDto {
  @IsEmail({}, { message: 'Email không đúng định dạng.' })
  @IsNotEmpty({ message: 'Email không được để trống.' })
  email: string;

  @IsString()
  @IsOptional()
  fullName?: string;
}

export class VerifyOtpDto {
  @IsEmail({}, { message: 'Email không đúng định dạng.' })
  @IsNotEmpty({ message: 'Email không được để trống.' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Mã OTP không được để trống.' })
  otp: string;
}

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty()
  old_password: string;

  @IsString()
  @MinLength(8, { message: 'Mật khẩu mới phải có ít nhất 8 ký tự.' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)/, {
    message: 'Mật khẩu mới phải chứa ít nhất 1 chữ cái và 1 chữ số.',
  })
  new_password: string;
}
