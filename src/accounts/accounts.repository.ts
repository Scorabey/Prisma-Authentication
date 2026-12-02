import {Inject, Injectable} from "@nestjs/common";
import {PrismaService} from "../prisma/prisma.service.ts";
import type {User} from "./interfaces/users.interface.ts";
import { customAlphabet } from 'nanoid';

const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789"
const PREFIX = 'user_'
const SUFIX_LEN = 12

const nano = customAlphabet(ALPHABET, SUFIX_LEN)

@Injectable()
export class AccountsReepository {
    constructor(
        @Inject(PrismaService) private readonly prismaService: PrismaService
    ) {}

    async findAll(): Promise<User[]> {
        return await this.prismaService.db.orm.public.Accounts.select(...USER_FIELDS).all().toArray();
    }

    async create(
        email: string,
        passwordHash: string | null,
        { emailVerified = false }: { emailVerified?: boolean } = {},
    ): Promise<User> {
        const account = await this.prismaService.db.transaction(async (tx) => {
            const account = await tx.orm.public.Accounts
                .select(...USER_FIELDS)
                .create({
                    email: normalize(email),
                    emailVerified,
                    passwordHash
                })

            const profile = await tx.orm.public.Profiles
                .create({
                    username: this.generateNickname(),
                    avatar: "/public/avatar-placeholder.png",
                })

            await tx.orm.public.ProfileAccount.create({ accountId: account.id, profileId: profile.id })

            return account;
        });

        return account;

        // return await this.prismaService.db.orm.public.Accounts
        //     .select(...USER_FIELDS)
        //     .create({
        //         email: normalize(email),
        //         emailVerified,
        //         passwordHash,
        //     })
    }

    async findById(id: string): Promise<User | null> {
        return await this.prismaService.db.orm.public.Accounts
            .select(...USER_FIELDS)
            .where({ id })
            .first();
    }

    async findByEmail(email: string): Promise<User | null> {
        return await this.prismaService.db.orm.public.Accounts
            .select(...USER_FIELDS)
            .where({ email })
            .first();
    }

    async findCredentials(email: string): Promise<{ user: User, passwordHash: string | null } | null> {
        const result = await this.prismaService.db.orm.public.Accounts
            .select(...USER_FIELDS, "passwordHash")
            .where({ email: normalize(email) })
            .first();

        if (!result) {
            return null;
        }

        const { passwordHash, ...user } = result;

        return { user, passwordHash }
    }

    async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
        await this.prismaService.db.orm.public.Accounts
            .where({ id })
            .update({ passwordHash })
    }

    async updateEmail(email: string, id: string): Promise<User | null> {
        return await this.prismaService.db.orm.public.Accounts
            .select(...USER_FIELDS)
            .where({ id })
            .update({ email: normalize(email) })
    }

    async markEmailVerified(id: string, email: string): Promise<boolean> {
        const updated = await this.prismaService.db.orm.public.Accounts
            .where({ id, email: normalize(email) })
            .update({ emailVerified: true })

        return updated !== null;
    }

    async findByIdentity(provider: string, subject: string): Promise<User | null> {
        const found = await this.prismaService.db.orm.public.UserIdentity
            .select("userId")
            .where({ provider, subject })
            .first();

        return found ? this.findById(found.userId) : null;
    }

    async linkIdentity(userId: string, provider: string, subject: string): Promise<User | null> {
         await this.prismaService.db.orm.public.UserIdentity.select(
            "id",
            "userId",
            "provider",
            "subject",
            "createdAt"
        )
            .create({
                id: crypto.randomUUID(),
                userId: userId,
                provider,
                subject,
            })
        return this.findById(userId);
    }

    private generateNickname() {
        return `${PREFIX}${nano()}`
    }
}

const USER_FIELDS = ["id", "email", "emailVerified", "role", "createdAt", "updatedAt"] as const;
const normalize = (email: string) => email.trim().normalize("NFC").toLowerCase();