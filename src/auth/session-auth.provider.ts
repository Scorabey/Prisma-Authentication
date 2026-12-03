import {Inject, Injectable} from "@nestjs/common";
import {AuthenticationRegistry, SessionCookieProvider, type SessionRecord} from "@nestjs/authentication";
import type {IAccount} from "../accounts/interfaces/accounts.interface.ts";
import {AccountsReepository} from "../accounts/accounts.repository.ts";

@Injectable()
export class SessionAuth extends SessionCookieProvider<IAccount> {
    constructor(
        @Inject(AccountsReepository) private readonly userRepository: AccountsReepository,
        @Inject(AuthenticationRegistry) registry: AuthenticationRegistry,
    ) {
        super();
        registry.registerProvider(this)
    }

    protected validate(session: SessionRecord): Promise<IAccount | null | undefined> | null | undefined | IAccount {
        return this.userRepository.findById(session.userId);
    }
}