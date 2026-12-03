import {Inject, Injectable} from "@nestjs/common";
import {AuthenticationRegistry, SessionCookieProvider, type SessionRecord} from "@nestjs/authentication";
import type {IAccount} from "../accounts/interfaces/accounts.interface.ts";
import { UsersRepository } from "../users/users.repository.ts";
import type { IUsers } from "../users/interfaces/users.interface.ts";

@Injectable()
export class SessionAuth extends SessionCookieProvider<Omit<IUsers, "accountId">> {
    constructor(
        @Inject(UsersRepository) private readonly usersRepository: UsersRepository,
        @Inject(AuthenticationRegistry) registry: AuthenticationRegistry,
    ) {
        super();
        registry.registerProvider(this)
    }

    protected validate(session: SessionRecord): Promise<Omit<IUsers, "accountId"> | null | undefined> | null | undefined | Omit<IUsers, "accountId"> {
        return this.usersRepository.getById(session.userId);
    }
}