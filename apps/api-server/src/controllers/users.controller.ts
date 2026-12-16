import {
  Controller,
  Post,
  Get,
  Put,
  Query,
  Body,
  HttpCode,
  HttpStatus,
  Delete,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsersService } from '../services/users.service';
import { JwtService } from '@nestjs/jwt';

@ApiTags('Users & Premium')
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  @Post('upgrade-vip')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Nâng cấp tài khoản WEARSY PREMIUM bằng mã Coupon hoặc trực tiếp trên PostgreSQL Server',
  })
  @ApiResponse({
    status: 200,
    description: 'Nâng cấp WEARSY PREMIUM thành công',
  })
  async upgradeVip(@Body() body: any) {
    const coupon = body?.coupon || 'WEARSY';
    return this.usersService.upgradeVip(coupon, body?.email);
  }

  @Get('profile')
  @ApiOperation({ summary: 'Lấy thông tin tài khoản từ PostgreSQL Database' })
  async getProfile(@Query('email') email?: string) {
    return this.usersService.getProfile(email);
  }

  @Put('profile')
  @ApiOperation({
    summary: 'Cập nhật thông tin tài khoản trên PostgreSQL Database',
  })
  async updateProfile(@Body() body: any) {
    return this.usersService.updateProfile(body?.email, body);
  }

  @Delete('profile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Xóa vĩnh viễn tài khoản và dữ liệu liên quan của chủ sở hữu',
  })
  async deleteProfile(@Headers('authorization') authHeader: string) {
    const token = authHeader?.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      throw new UnauthorizedException('Yêu cầu đăng nhập để xóa tài khoản.');
    }

    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Phiên đăng nhập không hợp lệ.');
    }

    const userId = payload?.sub ?? payload?.id;
    if (!userId) {
      throw new UnauthorizedException('Không xác định được chủ tài khoản.');
    }

    return this.usersService.deleteAccount(userId);
  }

  @Put('consent')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cập nhật consent chủ thể dữ liệu' })
  async updateConsent(
    @Headers('authorization') authHeader: string,
    @Body() body: { analyticsConsent?: boolean; consentVersion?: string },
  ) {
    const token = authHeader?.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      throw new UnauthorizedException('Yêu cầu đăng nhập.');
    }

    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Phiên đăng nhập không hợp lệ.');
    }

    const userId = payload?.sub ?? payload?.id;
    if (!userId) {
      throw new UnauthorizedException('Không xác định được chủ tài khoản.');
    }

    return this.usersService.updateConsent(
      userId,
      body?.analyticsConsent,
      body?.consentVersion,
    );
  }

  @Get('style-profile')
  @ApiOperation({ summary: 'Lấy hồ sơ phong cách thời trang của người dùng' })
  async getStyleProfile(@Query('email') email?: string) {
    const profile = await this.usersService.getProfile(email);
    return {
      success: true,
      data: {
        userId: profile.id,
        preferred_styles: ['Casual', 'Minimalism', 'Smart Casual'],
        color_preferences: { primary: ['Black', 'White', 'Beige'] },
        budget_range: { tier: 'medium' },
      },
    };
  }
}
