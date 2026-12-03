import {Body, ConflictException, Controller, Get, Inject, Patch} from "@nestjs/common";
import {Authenticate, CurrentUser, EmailVerificationService} from "@nestjs/authentication";
import {AccountsReepository} from "./accounts.repository.ts";
import {type EmailDto, emailSchema} from "../auth/dto/auth.schemas.ts";
import type { IUsers } from "../users/interfaces/users.interface.ts";

@Controller("me")
export class MeController {
    constructor(
        @Inject(AccountsReepository) private readonly AccountsReepository: AccountsReepository,
        @Inject(EmailVerificationService) private readonly emailVerificationService: EmailVerificationService,
    ) {}

    @Get()
    me(@CurrentUser() user: IUsers) {
        return user;
    }

    @Authenticate({ mfa: true })
    @Patch('email')
    async changeEmail(@CurrentUser('id') userId: string, @Body({ schema: emailSchema }) body: EmailDto) {
        if(await this.AccountsReepository.findByEmail(body.email)) {
            throw new ConflictException('Email already registered')
        }
        const user = await this.AccountsReepository.updateEmail(body.email, userId)
        if(user) {
            await this.emailVerificationService.send(user)
        }
        return user;
    }
}