import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  OutfitEntity,
  ShoppingCheckLogEntity,
  UserEntity,
  WardrobeItemEntity,
} from '../models';
import { CloudinaryService } from './cloudinary.service';
import { UsersService } from './users.service';

describe('UsersService VIP coupon configuration', () => {
  let service: UsersService;
  let configService: { get: jest.Mock };
  let userRepository: { findOne: jest.Mock };

  beforeEach(async () => {
    configService = { get: jest.fn().mockReturnValue(undefined) };
    userRepository = { findOne: jest.fn() };
    const repository = {};
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: ConfigService, useValue: configService },
        { provide: getRepositoryToken(UserEntity), useValue: userRepository },
        {
          provide: getRepositoryToken(WardrobeItemEntity),
          useValue: repository,
        },
        {
          provide: getRepositoryToken(OutfitEntity),
          useValue: repository,
        },
        {
          provide: getRepositoryToken(ShoppingCheckLogEntity),
          useValue: repository,
        },
        { provide: CloudinaryService, useValue: {} },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('does not redeem a built-in coupon when no server coupon is configured', async () => {
    await expect(
      service.upgradeVip('WEARSY', 'user@example.com'),
    ).rejects.toThrow(ServiceUnavailableException);

    expect(userRepository.findOne).not.toHaveBeenCalled();
  });

  it('rejects coupon values that do not match the server configuration', async () => {
    configService.get.mockReturnValue('PRIVATE-PROMO');

    await expect(
      service.upgradeVip('WEARSY', 'user@example.com'),
    ).rejects.toThrow('Mã Coupon không hợp lệ!');

    expect(userRepository.findOne).not.toHaveBeenCalled();
  });
});
