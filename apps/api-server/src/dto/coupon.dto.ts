import {
  IsDateString,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';

export class CreateCouponDto {
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z0-9_-]{6,32}$/)
  code?: string;

  @IsIn(['PREMIUM_DAYS', 'PERCENT', 'FIXED'])
  benefit_type: 'PREMIUM_DAYS' | 'PERCENT' | 'FIXED';

  @IsNumber()
  @Min(0.01)
  @Max(100000000)
  benefit_value: number;

  @IsInt()
  @Min(1)
  @Max(1000000)
  max_uses: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1)
  per_user_limit?: number;

  @IsOptional()
  @IsDateString()
  starts_at?: string;

  @IsOptional()
  @IsDateString()
  expires_at?: string;
}

export class UpdateCouponDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000000)
  max_uses?: number;

  @IsOptional()
  @IsDateString()
  expires_at?: string;

  @IsOptional()
  @IsIn([true, false])
  is_active?: boolean;
}

export class RedeemCouponDto {
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{6,32}$/)
  code: string;
}
