import { Module } from '@nestjs/common';
import {AccountsReepository} from "./accounts.repository.ts";
import {PrismaModule} from "../prisma/prisma.module.ts";
import {MeController} from "./me.controller.ts";

@Module({
    imports: [PrismaModule],
    providers: [AccountsReepository],
    controllers: [MeController],
    exports: [AccountsReepository]
})
export class AccountsModule {}
