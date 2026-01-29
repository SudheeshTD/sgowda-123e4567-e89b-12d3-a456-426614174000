import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { Organization } from '../app/entities/organization.entity';
import { User } from '../app/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Organization, User])],
  providers: [SeedService],
})
export class SeedModule {}
