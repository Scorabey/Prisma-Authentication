import {ConflictException, ForbiddenException, Inject, Injectable} from "@nestjs/common";
import {
    AuthenticationRegistry,
    OidcAccountResolver,
    type OidcProfile,
    type OidcResolveContext
} from "@nestjs/authentication";
import {AccountsRepository} from "../accounts/accounts.repository.ts";
import type {OAuthToken} from "alchemy/GCP/CloudScheduler";
import type {IAccount} from "../accounts/interfaces/accounts.interface.ts";

@Injectable()
export class AccountLinker extends OidcAccountResolver {
    constructor(
        @Inject(AccountsRepository) private AccountsRepository: AccountsRepository,
        @Inject(AuthenticationRegistry) registry: AuthenticationRegistry,
    ) {
        super();
        registry.registerHandler('oidc', this)
    }

    async resolveUser(profile: OidcProfile, _tokens: OAuthToken, { linkTo }: OidcResolveContext): Promise<IAccount | null> {
        const linked = await this.AccountsRepository.findByIdentity(profile.provider, profile.subject)
        if (linkTo) {
            if(linked && linked.id !== linkTo.id) {
                throw new ConflictException('This Google account belongs to another customer')
            }
            return this.AccountsRepository.linkIdentity(linkTo.id, profile.provider, profile.subject)
        }
        if(linked) {
            return linked
        }
        if(!profile.email || !profile.emailVerified) {
            return null;
        }
        const existing = await this.AccountsRepository.findByEmail(profile.email)
        if(!existing) {
            const user = await this.AccountsRepository.create(profile.email, null, { emailVerified: profile.emailVerified })
            return this.AccountsRepository.linkIdentity(user.id, profile.provider, profile.subject)
        }
        if(!existing.emailVerified) {
            throw new ForbiddenException('Sign in with your password, then connect Google from your account')
        }
        return this.AccountsRepository.linkIdentity(existing.id, profile.provider, profile.subject)
    }
}
