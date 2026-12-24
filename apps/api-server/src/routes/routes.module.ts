import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

// Models (Data Access Layer)
import {
  UserEntity,
  UserProfileEntity,
  CategoryEntity,
  WardrobeItemEntity,
  OutfitEntity,
  OutfitItemEntity,
  ShoppingCheckLogEntity,
  PendingEmailOtpEntity,
  RevokedAccessTokenEntity,
} from '../models';

// Controllers (Presentation Layer)
import {
  HealthController,
  AuthController,
  UsersController,
  WardrobeController,
  OutfitsController,
  ShoppingController,
  GamificationController,
  SystemController,
} from '../controllers';

// Services (Business Logic Layer)
import {
  AuthService,
  MailService,
  UsersService,
  WardrobeService,
  WardrobeScannerService,
  AiOutfitService,
  OutfitsService,
  ShoppingService,
  GamificationService,
  CloudinaryService,
  CloudinaryProvider,
  BgRemovalService,
  AiGatewayService,
  ImageSanitizerService,
} from '../services';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      UserProfileEntity,
      CategoryEntity,
      WardrobeItemEntity,
      OutfitEntity,
      OutfitItemEntity,
      ShoppingCheckLogEntity,
      PendingEmailOtpEntity,
      RevokedAccessTokenEntity,
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.get<string>('JWT_SECRET');
        if (!secret || secret.length < 32) {
          throw new Error('JWT_SECRET must contain at least 32 characters.');
        }
        return {
          secret,
          signOptions: { expiresIn: '24h' },
        };
      },
    }),
  ],
  controllers: [
    HealthController,
    AuthController,
    UsersController,
    WardrobeController,
    OutfitsController,
    ShoppingController,
    GamificationController,
    SystemController,
  ],
  providers: [
    JwtAuthGuard,
    AuthService,
    MailService,
    UsersService,
    WardrobeService,
    WardrobeScannerService,
    AiOutfitService,
    OutfitsService,
    ShoppingService,
    GamificationService,
    CloudinaryService,
    CloudinaryProvider,
    BgRemovalService,
    AiGatewayService,
    ImageSanitizerService,
  ],
  exports: [
    AuthService,
    UsersService,
    WardrobeService,
    WardrobeScannerService,
    AiOutfitService,
    OutfitsService,
    ShoppingService,
    GamificationService,
    CloudinaryService,
    BgRemovalService,
    AiGatewayService,
    ImageSanitizerService,
    JwtModule,
    TypeOrmModule,
  ],
})
export class RoutesModule {}
