import { Inject, Injectable } from '@nestjs/common';
import type { IUsers } from './interfaces/users.interface';
import { PrismaService } from '../prisma/prisma.service';
import type { IAccount } from '../accounts/interfaces/accounts.interface';

@Injectable()
export class UsersRepository {
    constructor(@Inject(PrismaService) private readonly prismaService: PrismaService) {}

    async getAll(): Promise<IUsers[]> {
        const users = await this.prismaService.db.transaction(async (tx) => {
            const accounts = await tx.orm.public.Accounts
                .select(...ACCOUNT_FIELDS)
                .all()
                .toArray()

            const profiles = await tx.orm.public.Profiles
                .select(...PROFILE_FIELDS)
                .all()
                .toArray()

            return { accounts, profiles }
        })
        const { accounts, profiles } = users;

        const profilesByAccountId = new Map(profiles.map((p) => [p.accountId, p]))

        const result: IUsers[] = accounts.flatMap((account: IAccount) => {
            const profile = profilesByAccountId.get(account.id)

            return profile ? [{ ...account, ...profile }] : []
        })

        return result
    }

    async getById(id: string): Promise<Omit<IUsers, "accountId"> | null> {
        return await this.prismaService.db.transaction(async (tx) => {
            const account = await tx.orm.public.Accounts
                .select(...ACCOUNT_FIELDS)
                .where({ id })
                .first()

            const profile = await tx.orm.public.Profiles
                .select(...PROFILE_FIELDS)
                .where({ accountId: id })
                .first()

            if(!account || !profile) return null;

            const { accountId, ...profileRest } = profile

            return { ...account, ...profileRest }
        })
    }
}

const ACCOUNT_FIELDS = ["id", "email", "emailVerified", "role", "createdAt", "updatedAt"] as const;
const PROFILE_FIELDS = ["accountId", "avatar", "description", "username"] as const;