import type { IAccount } from "../../accounts/interfaces/accounts.interface";
import type { IProfile } from "../../profiles/interfaces/profiles.interface";

export interface IUsers extends Omit<IProfile, 'id'>, IAccount {}