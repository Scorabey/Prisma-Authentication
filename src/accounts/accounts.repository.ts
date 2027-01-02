import {
  BadRequestException,
  NotFoundException,
  Inject,
  Injectable,
  ConflictException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.ts";
import type { IAccount } from "./interfaces/accounts.interface.ts";
import { customAlphabet } from "nanoid";
import { SqlQueryError } from "@prisma/orm-family-sql/errors";

const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
const PREFIX = "user_";
const SUFIX_LEN = 12;

const nano = customAlphabet(ALPHABET, SUFIX_LEN);

@Injectable()
export class AccountsRepository {
  constructor(
    @Inject(PrismaService) private readonly prismaService: PrismaService,
  ) {}

  async findAll(): Promise<IAccount[]> {
    return await this.prismaService.db.orm.public.Accounts.select(
      ...USER_FIELDS,
    )
      .all()
      .toArray();
  }

  async create(
    email: string,
    passwordHash: string | null,
    { emailVerified = false }: { emailVerified?: boolean } = {},
  ): Promise<IAccount> {
    if (passwordHash) this.isScryptHash(passwordHash);
    this.isValidEmail(email);
    try {
      const account = await this.prismaService.db.transaction(async (tx) => {
        const account = await tx.orm.public.Accounts.select(
          ...USER_FIELDS,
        ).create({
          email: normalize(email),
          emailVerified,
          passwordHash,
        });

        await tx.orm.public.Profiles.create({
          username: this.generateNickname(),
          accountId: account.id,
        });

        return account;
      });
      return account;
    } catch (error) {
      if (SqlQueryError.is(error)) {
        switch (error.sqlState) {
          case "23505":
            throw new ConflictException("Email already linked");
        }
      }
      throw error;
    }
  }

  async findById(id: string): Promise<IAccount | null> {
    this.isValidUuid(id);
    return await this.prismaService.db.orm.public.Accounts.select(
      ...USER_FIELDS,
    )
      .where({ id })
      .first();
  }

  async findByEmail(email: string): Promise<IAccount | null> {
    this.isValidEmail(email);
    return await this.prismaService.db.orm.public.Accounts.select(
      ...USER_FIELDS,
    )
      .where({ email: normalize(email) })
      .first();
  }

  async findCredentials(
    email: string,
  ): Promise<{ user: IAccount; passwordHash: string | null } | null> {
    this.isValidEmail(email);
    const result = await this.prismaService.db.orm.public.Accounts.select(
      ...USER_FIELDS,
      "passwordHash",
    )
      .where({ email: normalize(email) })
      .first();

    if (!result) {
      return null;
    }

    const { passwordHash, ...user } = result;

    return { user, passwordHash };
  }

  async updatePasswordHash(id: string, passwordHash: string): Promise<boolean> {
    this.isScryptHash(passwordHash);
    this.isValidUuid(id);
    const result = await this.prismaService.db.orm.public.Accounts.where({
      id,
    }).update({
      passwordHash,
    });
    return result !== null;
  }

  async updateEmail(email: string, id: string): Promise<IAccount | null> {
    this.isValidUuid(id);
    this.isValidEmail(email);
    return await this.prismaService.db.orm.public.Accounts.select(
      ...USER_FIELDS,
    )
      .where({ id })
      .update({ email: normalize(email) });
  }

  async markEmailVerified(id: string, email: string): Promise<boolean> {
    this.isValidUuid(id);
    this.isValidEmail(email);
    const updated = await this.prismaService.db.orm.public.Accounts.where({
      id,
      email: normalize(email),
    }).update({ emailVerified: true });

    return updated !== null;
  }

  async findByIdentity(
    provider: string,
    subject: string,
  ): Promise<IAccount | null> {
    const found = await this.prismaService.db.orm.public.UserIdentity.select(
      "userId",
    )
      .where({ provider, subject })
      .first();

    return found ? this.findById(found.userId) : null;
  }

  async linkIdentity(
    userId: string,
    provider: string,
    subject: string,
  ): Promise<IAccount | null> {
    this.isValidUuid(userId);

    try {
      await this.prismaService.db.orm.public.UserIdentity.select(
        "id",
        "userId",
        "provider",
        "subject",
        "createdAt",
      ).create({
        id: crypto.randomUUID(),
        userId,
        provider,
        subject,
      });
    } catch (error) {
      if (SqlQueryError.is(error)) {
        switch (error.sqlState) {
          case "23503":
            throw new NotFoundException("User with id not found");
          case "23505":
            throw new ConflictException("Identity already linked");
        }
      }
    }

    return this.findById(userId);
  }

  private isScryptHash(hash: string) {
    if (!isScryptHash(hash)) throw new BadRequestException("Not valid hash");
  }

  private isValidUuid(uuid: string) {
    if (!isValidUuid(uuid)) throw new BadRequestException("Not valid id");
  }

  private isValidEmail(email: string) {
    if (!isValidEmail(normalize(email)))
      throw new BadRequestException("Not valid email");
  }

  private generateNickname() {
    return `${PREFIX}${nano()}`.toLowerCase();
  }
}

export const USER_FIELDS = [
  "id",
  "email",
  "emailVerified",
  "role",
  "createdAt",
  "updatedAt",
] as const;

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
export function isValidUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    id,
  );
}

export const isScryptHash = (value: string): boolean =>
  /^\$scrypt\$ln=\d+,r=\d+,p=\d+\$[^$]+\$[^$]+$/.test(value);

export const normalize = (email: string) =>
  email.trim().normalize("NFC").toLowerCase();
