import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { IProfile } from './interfaces/profiles.interface';
import type { ProfileUpdateDto, QueryProfileDto } from './dto/profile.schema';

@Injectable()
export class ProfilesService {
    constructor(@Inject(PrismaService) private readonly prismaService: PrismaService) {}

    async findAll(query: QueryProfileDto): Promise<IProfile[]> {
        const { limit, orderBy, page, search } = query;

        let base = this.prismaService.db.orm.public.Profiles.select(...PROFILE_FIELDS)

        if(search?.trim()) {
            const pattern = `%${search.trim()}%`

            base = base.where((profile) => profile.username.ilike(pattern))
        }

        const finnal = await base
            .orderBy((order) =>
                orderBy === "asc" ? order["username"].asc() : order["username"].desc()
            )
            .limit(limit)
            .offset((page - 1) * limit)
            .include("profileComments")
            .all();

        return finnal;
    }

    async findById(id: string): Promise<IProfile | null> {
        return await this.prismaService.db.orm.public.Profiles
            .select(...PROFILE_FIELDS)
            .where({ id })
            .first()
    }

    async update(id: string, dto: ProfileUpdateDto): Promise<void> {
        const attacted = await this.prismaService.db.orm.public.Profiles
            .where({ accountId: id })
            .update({
                avatar: dto.avatar,
                description: dto.description,
                username: dto.username?.toLowerCase()
            })

        if(!attacted) throw new NotFoundException("Profile by id, not found")
    }
}

const PROFILE_FIELDS = ["id", "accountId", "avatar", "description", "username"] as const;