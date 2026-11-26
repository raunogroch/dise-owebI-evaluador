import { Module } from '@nestjs/common';
import { ApiController } from './api/api.controller';
import { ApiStateService } from './api/api-state.service';
import { SpaController } from './api/spa.controller';
import { DatabaseModule } from './database/database.module';
import { PrismaModule } from './prisma/prisma.module';
import { RealtimeModule } from './realtime/realtime.module';

@Module({
  imports: [PrismaModule, DatabaseModule, RealtimeModule],
  controllers: [ApiController, SpaController],
  providers: [ApiStateService]
})
export class AppModule {}
