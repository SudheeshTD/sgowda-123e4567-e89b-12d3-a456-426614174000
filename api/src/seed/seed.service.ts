import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Organization } from '../app/entities/organization.entity';
import { User } from '../app/entities/user.entity';
import { Role } from '../app/entities/role.enum';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

    async onModuleInit() {
    let root = await this.orgRepo.findOne({ where: { name: 'Root Organization' } });

    if (!root) {
      root = this.orgRepo.create({ name: 'Root Organization' });
      await this.orgRepo.save(root);
    }

    let child = await this.orgRepo.findOne({ where: { name: 'Child Organization' } });

    if (!child) {
      child = this.orgRepo.create({ name: 'Child Organization', parent: root });
      await this.orgRepo.save(child);
      console.log('✅ Seeded Child Organization under Root');
    }

    const seedUser = async (email: string, role: Role, orgId: string) => {
      const exists = await this.userRepo.findOne({ where: { email } });
      if (exists) return;

      const password = await bcrypt.hash('password123', 10);
      const u = this.userRepo.create({
        email,
        password,
        role,
        organization: { id: orgId } as any,
      });

      await this.userRepo.save(u);
      console.log(`✅ Seeded ${role} user: ${email} / password123`);
    };

    await seedUser('owner@example.com', Role.OWNER, root.id);
    await seedUser('admin@example.com', Role.ADMIN, root.id);
    await seedUser('viewer@example.com', Role.VIEWER, root.id);

    await seedUser('child-admin@example.com', Role.ADMIN, child.id);
    await seedUser('child-viewer@example.com', Role.VIEWER, child.id);
  }
}
