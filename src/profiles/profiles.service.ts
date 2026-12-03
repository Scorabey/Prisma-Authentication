import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { IProfile } from './interfaces/profiles.interface';
import type { ProfileUpdateDto } from './dto/profile.schema';

@Injectable()
export class ProfilesService {
    constructor(@Inject(PrismaService) private readonly prismaService: PrismaService) {}

    async findAll(): Promise<IProfile[]> {
        return await this.prismaService.db.orm.public.Profiles.select(...PROFILE_FIELDS).all().toArray()
    }

    async findById(id: string): Promise<IProfile | null> {
        return await this.prismaService.db.orm.public.Profiles
            .select(...PROFILE_FIELDS)
            .where({ id })
            .first()
    }

    async findByUsername(username: string): Promise<IProfile | null> {
        return await this.prismaService.db.orm.public.Profiles
            .select(...PROFILE_FIELDS)
            .where({ username })
            .first()
    }

    async update(id: string, dto: ProfileUpdateDto): Promise<void> {
        await this.prismaService.db.orm.public.Profiles
            .where({ id })
            .update(dto)
    }
}

const PROFILE_FIELDS = ["id", "accountId", "avatar", "description", "username"] as const;