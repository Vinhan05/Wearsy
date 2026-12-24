import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WardrobeItemEntity } from '../models/wardrobe-item.entity';
import { WardrobeService } from './wardrobe.service';

describe('WardrobeService authorization', () => {
  let service: WardrobeService;
  let itemRepository: {
    find: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
    update: jest.Mock;
  };

  beforeEach(async () => {
    itemRepository = {
      find: jest.fn().mockResolvedValue([]),
      findOne: jest.fn(),
      create: jest.fn((item) => item),
      save: jest.fn(async (item) => ({ id: 'item-1', ...item })),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WardrobeService,
        {
          provide: getRepositoryToken(WardrobeItemEntity),
          useValue: itemRepository,
        },
      ],
    }).compile();

    service = module.get<WardrobeService>(WardrobeService);
  });

  it('uses the authenticated user as the owner when creating an item', async () => {
    await service.createItem(
      { name: 'Jacket', user_id: 'another-user', email: 'other@example.com' },
      'authenticated-user',
    );

    expect(itemRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: 'authenticated-user' }),
    );
  });

  it('does not update an item owned by another user', async () => {
    itemRepository.findOne.mockResolvedValue(null);

    await expect(
      service.updateItem('item-1', { name: 'Changed' }, 'authenticated-user'),
    ).rejects.toThrow(BadRequestException);

    expect(itemRepository.findOne).toHaveBeenCalledWith({
      where: { id: 'item-1', user_id: 'authenticated-user' },
    });
    expect(itemRepository.save).not.toHaveBeenCalled();
  });

  it('filters wardrobe reads by the authenticated user', async () => {
    await service.getItems('authenticated-user');

    expect(itemRepository.find).toHaveBeenCalledWith({
      where: { user_id: 'authenticated-user', status: 'ACTIVE' },
      order: { created_at: 'DESC' },
    });
  });
});
