import {ConflictException, Inject, Injectable} from "@nestjs/common";
import {AccountsReepository} from "../accounts/accounts.repository.ts";
import {PasswordHasher} from "@nestjs/authentication";
import type {IAccount} from "../accounts/interfaces/accounts.interface.ts";

@Injectable()
export class CredentialsService {
    constructor(
        @Inject(AccountsReepository) private readonly userRepository: AccountsReepository,
        @Inject(PasswordHasher) private readonly passwordHasher: PasswordHasher,
    ) {}

    async register(email: string, password: string): Promise<IAccount> {
        if(await this.userRepository.findByEmail(email)) {
            throw new ConflictException("Email already registered");
        }
        return this.userRepository.create(email, await this.passwordHasher.hash(password));
    }

    async verify(email: string, password: string): Promise<IAccount | null> {
        const found = await this.userRepository.findCredentials(email);
        const valid = await this.passwordHasher.verify(password, found?.passwordHash);
        if (!valid || !found?.passwordHash) {
            return null;
        }
        if(this.passwordHasher.needsRehash(found.passwordHash)) {
            await this.userRepository.updatePasswordHash(found.user.id, await this.passwordHasher.hash(password));
        }
        return found.user;
    }
}