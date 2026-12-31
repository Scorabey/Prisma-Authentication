import { Module } from '@nestjs/common';
import {AccountsRepository} from "./accounts.repository.ts";
import {PrismaModule} from "../prisma/prisma.module.ts";
import {MeController} from "./me.controller.ts";

@Module({
    imports: [PrismaModule],
    providers: [AccountsRepository],
    controllers: [MeController],
    exports: [AccountsRepository]
})
export class AccountsModule {}
