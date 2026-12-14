import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdminAuditLogEntity } from '../models/admin-audit-log.entity';

@Injectable()
export class AdminAuditService {
  constructor(
    @InjectRepository(AdminAuditLogEntity)
    private readonly repository: Repository<AdminAuditLogEntity>,
  ) {}

  async record(actorId: string, action: string, targetType: string, targetId: string | null, metadata: Record<string, unknown> = {}) {
    return this.repository.save(this.repository.create({ actor_id: actorId, action, target_type: targetType, target_id: targetId, metadata }));
  }

  list(limit = 50) {
    return this.repository.find({ order: { created_at: 'DESC' }, take: Math.min(limit, 200) });
  }
}
