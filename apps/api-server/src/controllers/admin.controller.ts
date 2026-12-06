import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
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

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(
    private readonly couponService: CouponService,
    private readonly usersService: UsersService,
  ) {}

  @Get('users')
  listUsers() {
    return this.usersService.listUsers();
  }

  @Patch('users/:id/role')
  changeRole(@Req() req: any, @Param('id') id: string, @Body('role') role: string) {
    return this.usersService.changeRole(req.user.id, id, role);
  }

  @Get('coupons')
  listCoupons() {
    return this.couponService.list();
  }

  @Post('coupons')
  createCoupon(@Req() req: any, @Body() dto: CreateCouponDto) {
    return this.couponService.create(req.user.id, dto);
  }

  @Patch('coupons/:id')
  updateCoupon(@Param('id') id: string, @Body() dto: UpdateCouponDto) {
    return this.couponService.update(id, dto);
  }

  @Delete('coupons/:id')
  revokeCoupon(@Param('id') id: string) {
    return this.couponService.revoke(id);
  }
}
