import {Body, ConflictException, Controller, Get, Inject, Patch} from "@nestjs/common";
import {Authenticate, CurrentUser, EmailVerificationService} from "@nestjs/authentication";
import {AccountsRepository} from "./accounts.repository.ts";
import {type EmailDto, emailSchema} from "../auth/dto/auth.schemas.ts";
import type { IUsers } from "../users/interfaces/users.interface.ts";

@Controller("me")
export class MeController {
    constructor(
        @Inject(AccountsRepository) private readonly AccountsRepository: AccountsRepository,
        @Inject(EmailVerificationService) private readonly emailVerificationService: EmailVerificationService,
    ) {}

    @Get()
    me(@CurrentUser() user: IUsers) {
        return user;
    }

    @Authenticate({ mfa: true })
    @Patch('email')
    async changeEmail(@CurrentUser('id') userId: string, @Body({ schema: emailSchema }) body: EmailDto) {
        if(await this.AccountsRepository.findByEmail(body.email)) {
            throw new ConflictException('Email already registered')
        }
        const user = await this.AccountsRepository.updateEmail(body.email, userId)
        if(user) {
            await this.emailVerificationService.send(user)
        }
        return user;
    }
}
