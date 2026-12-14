import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CouponService } from '../services/coupon.service';
import { UsersService } from '../services/users.service';
import { CreateCouponDto, UpdateCouponDto } from '../dto/coupon.dto';
import { JwtAuthGuard } from '../routes/jwt-auth.guard';
import { Roles } from '../routes/roles.decorator';
import { RolesGuard } from '../routes/roles.guard';
import { AdminAuditService } from '../services/admin-audit.service';
import { AdminAnalyticsService } from '../services/admin-analytics.service';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(
    private readonly couponService: CouponService,
    private readonly usersService: UsersService,
    private readonly auditService: AdminAuditService,
    private readonly analyticsService: AdminAnalyticsService,
  ) {}

  @Get('users')
  listUsers(@Query() query: { page?: string; limit?: string; status?: string; plan?: string; search?: string }) {
    return this.usersService.listUsers(query);
  }

  @Get('users/:id')
  getUser(@Param('id') id: string) {
    return this.usersService.getAdminUser(id);
  }

  @Patch('users/:id/role')
  async changeRole(@Req() req: any, @Param('id') id: string, @Body('role') role: string) {
    const result = await this.usersService.changeRole(req.user.id, id, role);
    await this.auditService.record(req.user.id, 'CHANGE_ROLE', 'USER', id, { role });
    return result;
  }

  @Patch('users/:id/status')
  async changeStatus(@Req() req: any, @Param('id') id: string, @Body('is_active') isActive: boolean) {
    const result = await this.usersService.changeStatus(req.user.id, id, isActive);
    await this.auditService.record(req.user.id, isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER', 'USER', id);
    return result;
  }

  @Patch('users/:id/2fa')
  async changeTwoFactor(@Req() req: any, @Param('id') id: string, @Body('enabled') enabled: boolean) {
    const result = await this.usersService.changeTwoFactor(req.user.id, id, enabled);
    await this.auditService.record(req.user.id, enabled ? 'ENABLE_2FA' : 'DISABLE_2FA', 'USER', id);
    return result;
  }

  @Get('audit-logs')
  listAuditLogs(@Query('limit') limit?: string) {
    return this.auditService.list(Number(limit) || 50);
  }

  @Get('analytics/wardrobe')
  wardrobeAnalytics() {
    return this.analyticsService.getWardrobeOverview();
  }

  @Get('analytics/ai')
  aiAnalytics() {
    return this.analyticsService.getAiOverview();
  }

  @Get('coupons')
  listCoupons() {
    return this.couponService.list();
  }

  @Post('coupons')
  async createCoupon(@Req() req: any, @Body() dto: CreateCouponDto) {
    const result = await this.couponService.create(req.user.id, dto);
    await this.auditService.record(req.user.id, 'CREATE_COUPON', 'COUPON', result.id, { benefit_type: dto.benefit_type });
    return result;
  }

  @Patch('coupons/:id')
  updateCoupon(@Param('id') id: string, @Body() dto: UpdateCouponDto) {
    return this.couponService.update(id, dto);
  }

  @Delete('coupons/:id')
  async revokeCoupon(@Req() req: any, @Param('id') id: string) {
    const result = await this.couponService.revoke(id);
    await this.auditService.record(req.user.id, 'REVOKE_COUPON', 'COUPON', id);
    return result;
  }
}
