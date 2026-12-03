import {CurrentUser, EmailVerificationService, Public} from "@nestjs/authentication";
import {
    BadRequestException,
    Body,
    ConflictException,
    Controller,
    HttpCode,
    HttpStatus, Inject,
    Post,
} from "@nestjs/common";
import type {IAccount} from "../accounts/interfaces/accounts.interface.ts";
import { minutes, Throttle } from "@nestjs/throttler";

@Controller('auth/email')
export class EmailVerificationController {
    constructor(@Inject(EmailVerificationService) private readonly emailVerificationService: EmailVerificationService) {}

    @Public()
    @Post('verify')
    @HttpCode(HttpStatus.OK)
    async verify(@Body('token') token: string) {
        const verified = await this.emailVerificationService.verify(token);
        if(!verified) {
            throw new BadRequestException("Invalid or expired link");
        }
        return { email: verified.email, emailVerified: true };
    }

    @Throttle({
        default: { limit: 10, ttl: minutes(15) },
        account: { limit: 3, ttl: minutes(15) },
    })
    @Post('verification')
    @HttpCode(HttpStatus.ACCEPTED)
    async resend(@CurrentUser() user: IAccount) {
        if(user.emailVerified) {
            throw new ConflictException("Email address already verified");
        }
        await this.emailVerificationService.send(user);
    }
}