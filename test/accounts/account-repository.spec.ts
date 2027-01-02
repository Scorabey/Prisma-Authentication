import {
  BadRequestException,
  ConflictException,
  INestApplication,
  NotFoundException,
} from "@nestjs/common";
import {
  describe,
  afterAll,
  beforeAll,
  expect,
  it,
  vi,
  beforeEach,
} from "vitest";
import { Test } from "@nestjs/testing";
import { AppModule } from "../../src/app.module.ts";
import { AccountsRepository } from "../../src/accounts/accounts.repository.ts";
import { MeController } from "../../src/accounts/me.controller.ts";
import { IAccount } from "../../src/accounts/interfaces/accounts.interface.ts";
import { db } from "../../src/prisma/db.ts";
import { SqlQueryError } from "@prisma/orm-family-sql/errors";

let app: INestApplication;
let meController: MeController;
let accountsRepository: AccountsRepository;
let account: IAccount;
const email: string = "test@example.com";
const passwordHash: string = "$scrypt$ln=17,r=8,p=1$c29tZXNhbHQ$c29tZWhhc2g";
const updatedPasswordHash: string =
  "$scrypt$ln=17,r=8,p=1$c29pZXOh2aJ$c29tZWhhc2g";
const repo = { link: vi.fn() };
let service: AccountsRepository;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = moduleRef.createNestApplication();
  await app.init();

  meController = moduleRef.get(MeController);
  accountsRepository = moduleRef.get(AccountsRepository);

  const acc = await accountsRepository.create(email, passwordHash);
  if (!acc) return null;
  account = acc;
});

afterAll(async () => {
  await app.close();
});

describe("AccountsRepository", () => {
  describe("AccountsRepository create", () => {
    it("create test user", async () => {
      const passwordHash = "$scrypt$ln=17,r=8,p=1$c29tZXMhbHQ$c29tZWhhc2g";
      const email = "test1@example.com";
      const result = await accountsRepository.create(email, passwordHash);

      expect(result?.email).toEqual(email);
    });
    it("create user with duplicat email", async () => {
      await expect(
        accountsRepository.create(email, passwordHash),
      ).rejects.toThrow(ConflictException);
    });
    it("create user with not valid email", async () => {
      await expect(
        accountsRepository.create("notvalidemail", passwordHash),
      ).rejects.toThrow(BadRequestException);
    });
    it("create user with not valid passwordHash", async () => {
      await expect(
        accountsRepository.create(email, "notvalidhash"),
      ).rejects.toThrow(BadRequestException);
    });
    it("create user without hash", async () => {
      const result = await accountsRepository.create("test2@example.com", null);

      expect(result?.email).toEqual("test2@example.com");
    });
  });
  describe("AccountsRepository findAll", () => {
    it("find all users", async () => {
      const rows = await accountsRepository.findAll();
      const toHaveRowsLength = (await db.orm.public.Accounts.select("id").all())
        .length;
      expect(rows).toHaveLength(toHaveRowsLength);
    });
  });
  describe("AccountsRepository findById", () => {
    it("find user by id", async () => {
      const result = await accountsRepository.findById(account.id);

      expect(result).toEqual(account);
    });
    it("find user with not exist id", async () => {
      const result = await accountsRepository.findById(crypto.randomUUID());

      expect(result).toBeNull();
    });
    it("find user with not valid id", async () => {
      await expect(accountsRepository.findById("notValidId")).rejects.toThrow(
        BadRequestException,
      );
    });
  });
  describe("AccountsRepository findByEmail", () => {
    it("find user with email", async () => {
      const result = await accountsRepository.findByEmail(email);

      expect(result).toEqual(account);
    });
    it("find user with not exist email", async () => {
      const result = await accountsRepository.findByEmail(
        "notexistemail@example.com",
      );

      expect(result).toBeNull();
    });
    it("find user with not valid email", async () => {
      await expect(
        accountsRepository.findByEmail("notvalidemail"),
      ).rejects.toThrow(BadRequestException);
    });
  });
  describe("AccountsRepository findCredetials", () => {
    it("find user credentials", async () => {
      const result = await accountsRepository.findCredentials(email);

      expect(result).toEqual({ user: account, passwordHash });
    });
    it("find user credentials with not exist email", async () => {
      const result = await accountsRepository.findCredentials(
        "notexistemail@example.com",
      );

      expect(result).toBeNull();
    });
    it("find user with not valid email", async () => {
      await expect(
        accountsRepository.findCredentials("notvalidemail"),
      ).rejects.toThrow(BadRequestException);
    });
  });
  describe("AccountsRepository updatePasswordHash", () => {
    it("Update password for test account", async () => {
      await accountsRepository.updatePasswordHash(
        account.id,
        updatedPasswordHash,
      );

      const updated = await accountsRepository.findCredentials(account.email);

      expect(updated?.passwordHash).toEqual(updatedPasswordHash);
    });
    it("Set not valid hash", async () => {
      await expect(
        accountsRepository.updatePasswordHash(account.id, "notvalidhash"),
      ).rejects.toThrow(BadRequestException);
    });
    it("Set not valid id for updatePasswordHash", async () => {
      await expect(
        accountsRepository.updatePasswordHash("notvalidtid", passwordHash),
      ).rejects.toThrow(BadRequestException);
    });
    it("Set not exist id for updatePasswordHash", async () => {
      const result = await accountsRepository.updatePasswordHash(
        crypto.randomUUID(),
        passwordHash,
      );

      expect(result).toEqual(false);
    });
  });
  describe("AccountsRepository updateEmail", () => {
    it("update email for test account", async () => {
      const result = await accountsRepository.updateEmail(
        "newtestemail@example.com",
        account.id,
      );

      expect(result?.email).toEqual("newtestemail@example.com");

      const returned = await accountsRepository.updateEmail(email, account.id);

      expect(returned?.email).toEqual(email);
    });
    it("set updatedEmail not valid email", async () => {
      await expect(
        accountsRepository.updateEmail("notvalidemail", account.id),
      ).rejects.toThrow(BadRequestException);
    });
    it("set updatedEmail not valid id", async () => {
      await expect(
        accountsRepository.updateEmail(email, "notvalidid"),
      ).rejects.toThrow(BadRequestException);
    });
    it("set updatedEmail not exist id", async () => {
      const result = await accountsRepository.updateEmail(
        email,
        crypto.randomUUID(),
      );
      expect(result).toBeNull();
    });
  });
  describe("AccountsRepository markEmailVerified", () => {
    it("Mark email verified (value true)", async () => {
      const result = await accountsRepository.markEmailVerified(
        account.id,
        email,
      );

      expect(result).toEqual(true);
    });
    it("Set not exist id for markEmailVerified", async () => {
      const result = await accountsRepository.markEmailVerified(
        crypto.randomUUID(),
        email,
      );

      expect(result).toEqual(false);
    });
    it("Set not valid id for markEmailVerified", async () => {
      await expect(
        accountsRepository.markEmailVerified("notvalidid", email),
      ).rejects.toThrow(BadRequestException);
    });
    it("Set not exist email for markEmailVerified", async () => {
      const result = await accountsRepository.markEmailVerified(
        account.id,
        "notexistemail@example.com",
      );

      expect(result).toEqual(false);
    });
    it("Set not valid email for markEmailVerified", async () => {
      await expect(
        accountsRepository.markEmailVerified(account.id, "notvalidemail"),
      ).rejects.toThrow(BadRequestException);
    });
  });
  describe("AccountsRepository linkIdentity", () => {
    it("Link account identity", async () => {
      const result = await accountsRepository.linkIdentity(
        account.id,
        "google",
        "test",
      );

      expect(result?.id).toEqual(account.id);
    });
    it("Link account identity with not valid id", async () => {
      await expect(
        accountsRepository.linkIdentity("notvalidid", "google", "test"),
      ).rejects.toThrow(BadRequestException);
    });
    it("Link account identity with not exist id", async () => {
      await expect(
        accountsRepository.linkIdentity(
          crypto.randomUUID(),
          "google",
          "newtest",
        ),
      ).rejects.toThrow(NotFoundException);
    });
    it("Link already linked account ( provider & subject )", async () => {
      const identityAccount = await accountsRepository.create(
        "identity@example.com",
        passwordHash,
      );
      await expect(
        accountsRepository.linkIdentity(identityAccount.id, "google", "test"),
      ).rejects.toThrow(ConflictException);
    });
  });
  describe("AccountsRepository findByIdentity", () => {
    it("create user identity and find", async () => {
      const result = await accountsRepository.findByIdentity("google", "test");

      expect(result?.id).toEqual(account.id);
    });
    it("find with not exist provider", async () => {
      const result = await accountsRepository.findByIdentity(
        "notexist",
        "test",
      );

      expect(result).toBeNull();
    });
    it("find with not exist subject", async () => {
      const result = await accountsRepository.findByIdentity(
        "google",
        "notexist",
      );

      expect(result).toBeNull();
    });
  });
});
