import { INestApplication } from "@nestjs/common";
import { afterAll, beforeAll, expect, it } from "vitest";
import { Test } from "@nestjs/testing";
import { AppModule } from "../../src/app.module.ts";
import { db } from "../../src/prisma/db.ts";

let app: INestApplication;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = moduleRef.createNestApplication();
  await app.init();
});

afterAll(async () => {
  await app.close();
});

it("start database has empty", async () => {
  const accounts = await db.orm.public.Accounts.all();
  expect(accounts).toHaveLength(0);
});
