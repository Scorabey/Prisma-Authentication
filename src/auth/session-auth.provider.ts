import {Inject, Injectable} from "@nestjs/common";
import {AuthenticationRegistry, SessionCookieProvider, type SessionRecord} from "@nestjs/authentication";
import type {User} from "../accounts/interfaces/users.interface.ts";
import {AccountsReepository} from "../accounts/accounts.repository.ts";

@Injectable()
export class SessionAuth extends SessionCookieProvider<User> {
    constructor(
        @Inject(AccountsReepository) private readonly userRepository: AccountsReepository,
        @Inject(AuthenticationRegistry) registry: AuthenticationRegistry,
    ) {
        super();
        registry.registerProvider(this)
    }

    protected validate(session: SessionRecord): Promise<User | null | undefined> | null | undefined | User {
        return this.userRepository.findById(session.userId);
    }
}