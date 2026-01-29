import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../app/entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepo: Repository<AuditLog>,
  ) {}

  async log(params: {
    userId: string;
    action: string;
    resource: string;
    allowed: boolean;
  }) {
    const entry = this.auditRepo.create(params);
    await this.auditRepo.save(entry);
    console.log(
      `[AUDIT] user=${params.userId} action=${params.action} resource=${params.resource} allowed=${params.allowed}`,
    );
  }
}
