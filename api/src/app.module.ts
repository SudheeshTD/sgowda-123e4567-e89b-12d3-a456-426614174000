import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '../src/app/database.module';
import { AuthModule } from './auth/auth.module';
import { SeedModule } from './seed/seed.module';
import { TasksModule } from '../src/tasks/tasks.module';
import { AuditModule } from '../src/audit/audit.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'api/.env',
    }),
    DatabaseModule,
    AuthModule,
    SeedModule,
    AuditModule,
    TasksModule,
  ],
})
export class AppModule {}
