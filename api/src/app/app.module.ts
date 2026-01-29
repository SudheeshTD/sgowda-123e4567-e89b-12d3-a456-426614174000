import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '../app/database.module';
import { AuthModule } from '../auth/auth.module';
import { SeedModule } from '../seed/seed.module';
import { TasksModule } from '../tasks/tasks.module';
import { AuditModule } from '../audit/audit.module';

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
  controllers: [AppController],
  providers: [AppService],
  
})
export class AppModule {}
