import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RedeemCouponDto } from '../dto/coupon.dto';
import { CouponService } from '../services/coupon.service';
import { JwtAuthGuard } from '../routes/jwt-auth.guard';

@ApiTags('Coupons')
@ApiBearerAuth()
@Controller('coupons')
@UseGuards(JwtAuthGuard)
export class CouponsController {
  constructor(private readonly couponService: CouponService) {}

  @Post('redeem')
  redeem(@Req() req: any, @Body() dto: RedeemCouponDto) {
    return this.couponService.redeem(req.user.id, dto);
  }
}
