#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/494cac59a3d25b6da3b6c76501736670d8acd7b87c7647cf8ad02c686a342fb9/contract';
import endContract from '../../snapshots/494cac59a3d25b6da3b6c76501736670d8acd7b87c7647cf8ad02c686a342fb9/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/eb2adada281298abf453e11498084cb8342cb934e1e825736fa925d461370a5d/contract';
import startContract from '../../snapshots/eb2adada281298abf453e11498084cb8342cb934e1e825736fa925d461370a5d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ schema: 'public', table: 'comments', column: 'created_at' }),
      this.dropColumn({ schema: 'public', table: 'comments', column: 'updated_at' }),
      this.createIndex({
        schema: 'public',
        table: 'comments',
        index: 'comments_rate_idx_1ac1a2ee',
        columns: ['rate'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'profile_comments',
        index: 'profile_comments_profile_id_created_at_idx_fc99acdf',
        columns: ['profile_id', 'created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'profiles',
        index: 'profiles_account_id_username_idx_58722065',
        columns: ['account_id', 'username'],
      }),
      this.addCheckConstraint({ schema: "public", table: "profiles", constraint: "profile_username_range", expression: '"username" BETWEEN 4 AND 36' }),
      this.addCheckConstraint({ schema: "public", table: "comments", constraint: "comments_rate_range", expression: '"rate" BETWEEN 1 and 5' })
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
