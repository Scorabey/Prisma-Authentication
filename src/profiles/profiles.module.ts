import { Module } from '@nestjs/common';
import { ProfilesService } from './profiles.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ProfilesController } from './profiles.controller.js';

@Module({
  imports: [PrismaModule],
  providers: [ProfilesService],
  exports: [ProfilesService],
  controllers: [ProfilesController]
})
export class ProfilesModule {}
