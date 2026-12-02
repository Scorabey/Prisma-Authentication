import {Inject, Injectable} from "@nestjs/common";
import { type Mailable, Mailer} from "@nestjs/mail";
import {AuthenticationRegistry, PasswordResetHandler, type PasswordResetLink} from "@nestjs/authentication";
import {AccountsReepository} from "../accounts/accounts.repository.ts";

@Injectable()
export class PasswordResetMail implements Mailable<PasswordResetLink> {
    render({ url }: PasswordResetLink) {
        return {
            subject: "Reset your password",
            template: "password-reset",
            context: { url },
        };
    }
}

@Injectable()
export class PasswordResetMailer extends PasswordResetHandler {
    constructor(
        @Inject(AccountsReepository) private readonly AccountsReepository: AccountsReepository,
        @Inject(Mailer) private readonly mailer: Mailer,
        @Inject(AuthenticationRegistry) registry: AuthenticationRegistry
    ) {
        super();
        registry.registerHandler('passwordReset', this)
    }

    async findUser(email: string): Promise<{ id: string, email: string, passwordHash: string | null } | null> {
        const found = await this.AccountsReepository.findCredentials(email);
        return found && { id: found.user.id, email: found.user.email, passwordHash: found.passwordHash };
    }

    async send(link: PasswordResetLink): Promise<void> {
        await this.mailer.send(PasswordResetMail, { to: link.email, data: link })
    }

    updatePassword(userId: string, passwordHash: string): Promise<void> {
        return this.AccountsReepository.updatePasswordHash(userId, passwordHash);
    }
}