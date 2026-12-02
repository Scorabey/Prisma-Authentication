import {Inject, Injectable} from "@nestjs/common";
import {AuthenticationRegistry, JwtBearerProvider, type JwtClaims} from "@nestjs/authentication";
import type {User} from "../accounts/interfaces/users.interface.ts";
import {AccountsReepository} from "../accounts/accounts.repository.ts";

@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
    constructor(
        @Inject(AccountsReepository) private readonly AccountsReepository: AccountsReepository,
        @Inject(AuthenticationRegistry) registry: AuthenticationRegistry,
    ) {
        super({ realm: 'store' });
        registry.registerProvider(this, { order: 1 })
    }

    validate({ sub }: JwtClaims) {
        return sub ? this.AccountsReepository.findById(sub) : null;
    }
}