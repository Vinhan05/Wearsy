import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  HttpCode,
  HttpStatus,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UsersService } from '../services/users.service';
import { AuthenticatedRequest, JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Users & Premium')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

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
  async upgradeVip(@Body() body: any, @Req() request: AuthenticatedRequest) {
    const coupon = body?.coupon || 'WEARSY';
    return this.usersService.upgradeVip(coupon, request.user.email);
  }

  @Get('profile')
  @ApiOperation({ summary: 'Lấy thông tin tài khoản từ PostgreSQL Database' })
  async getProfile(@Req() request: AuthenticatedRequest) {
    return this.usersService.getProfile(request.user.sub);
  }

  @Put('profile')
  @ApiOperation({
    summary: 'Cập nhật thông tin tài khoản trên PostgreSQL Database',
  })
  async updateProfile(@Body() body: any, @Req() request: AuthenticatedRequest) {
    return this.usersService.updateProfile(request.user.sub, body);
  }

  @Delete('profile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Xóa vĩnh viễn tài khoản và dữ liệu liên quan của chủ sở hữu',
  })
  async deleteProfile(@Req() request: AuthenticatedRequest) {
    return this.usersService.deleteAccount(request.user.sub);
  }

  @Put('consent')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cập nhật consent chủ thể dữ liệu' })
  async updateConsent(
    @Body() body: { analyticsConsent?: boolean; consentVersion?: string },
    @Req() request: AuthenticatedRequest,
  ) {
    return this.usersService.updateConsent(
      request.user.sub,
      body?.analyticsConsent,
      body?.consentVersion,
    );
  }

  @Get('style-profile')
  @ApiOperation({ summary: 'Lấy hồ sơ phong cách thời trang của người dùng' })
  async getStyleProfile(@Req() request: AuthenticatedRequest) {
    const profile = await this.usersService.getProfile(request.user.sub);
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
