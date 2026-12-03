import { Module } from '@nestjs/common';
import { ProfilesService } from './profiles.service.js';

@Module({
  providers: [ProfilesService]
})
export class ProfilesModule {}
