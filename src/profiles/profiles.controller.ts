import { Body, Controller, Get, Inject, NotFoundException, Param, Patch, Query } from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import type { IProfile } from './interfaces/profiles.interface';
import { profileUpdateSchema, queryProfileSchema, type ProfileUpdateDto, type QueryProfileDto } from './dto/profile.schema';
import { ZodValidationPipe } from '../common/pipe/zod-validation-pipe';
import { CurrentUser } from '@nestjs/authentication';
import type { IUsers } from '../users/interfaces/users.interface';

@Controller('profile')
export class ProfilesController {
    constructor(@Inject(ProfilesService) private readonly profilesService: ProfilesService) {}

    @Get("users")
    async getAll(
        @Query(new ZodValidationPipe(queryProfileSchema)) query: QueryProfileDto
    ): Promise<IProfile[]> {
        return await this.profilesService.findAll(query)
    }

    @Get(":id")
    async getById(@Param("id") id: string): Promise<IProfile> {
        const profile = await this.profilesService.findById(id)
        if(!profile) throw new NotFoundException("Profile not found")
        return profile
    }

    @Patch()
    async update(
        @Body({ schema: profileUpdateSchema }) dto: ProfileUpdateDto,
        @CurrentUser() user: IUsers
    ) {
        await this.profilesService.update(user.id, dto)
    }
}
