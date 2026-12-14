import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WardrobeItemEntity } from '../models/wardrobe-item.entity';
import { OutfitEntity } from '../models/outfit.entity';
import { ShoppingCheckLogEntity } from '../models/shopping-check-log.entity';

@Injectable()
export class AdminAnalyticsService {
  constructor(
    @InjectRepository(WardrobeItemEntity)
    private readonly wardrobeRepository: Repository<WardrobeItemEntity>,
    @InjectRepository(OutfitEntity)
    private readonly outfitRepository: Repository<OutfitEntity>,
    @InjectRepository(ShoppingCheckLogEntity)
    private readonly shoppingRepository: Repository<ShoppingCheckLogEntity>,
  ) {}

  async getWardrobeOverview() {
    const [total, active, processing, completed, recent] = await Promise.all([
      this.wardrobeRepository.count(),
      this.wardrobeRepository.count({ where: { status: 'ACTIVE' } }),
      this.wardrobeRepository.count({ where: { ai_processing_status: 'PROCESSING' } }),
      this.wardrobeRepository.count({ where: { ai_processing_status: 'COMPLETED' } }),
      this.wardrobeRepository.find({ order: { created_at: 'DESC' }, take: 8 }),
    ]);

    return {
      totals: { total, active, processing, completed },
      recent: recent.map((item) => ({
        id: item.id,
        name: item.name,
        brand: item.brand,
        category_id: item.category_id,
        status: item.status,
        ai_processing_status: item.ai_processing_status,
        created_at: item.created_at,
      })),
    };
  }

  async getAiOverview() {
    const [outfits, aiOutfits, favorites, shoppingChecks, recent] = await Promise.all([
      this.outfitRepository.count(),
      this.outfitRepository.count({ where: { ai_generated: true } }),
      this.outfitRepository.count({ where: { is_favorite: true } }),
      this.shoppingRepository.count(),
      this.outfitRepository.find({ order: { created_at: 'DESC' }, take: 8 }),
    ]);

    return {
      totals: { outfits, aiOutfits, favorites, shoppingChecks },
      recent: recent.map((outfit) => ({
        id: outfit.id,
        title: outfit.title,
        occasion: outfit.occasion,
        ai_generated: outfit.ai_generated,
        elegance_score: outfit.elegance_score,
        is_favorite: outfit.is_favorite,
        created_at: outfit.created_at,
      })),
    };
  }
}
