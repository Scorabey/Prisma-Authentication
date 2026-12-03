import { Module } from '@nestjs/common';
import { ProfilesService } from './profiles.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  providers: [ProfilesService],
  exports: [ProfilesService]
})
export class ProfilesModule {}
