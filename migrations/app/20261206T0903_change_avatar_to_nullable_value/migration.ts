#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/076d420c44263a9b511bb9c21e8969b165f99c52a7e9a366f1e1ec53d56efdad/contract';
import startContract from '../../snapshots/076d420c44263a9b511bb9c21e8969b165f99c52a7e9a366f1e1ec53d56efdad/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/eb2adada281298abf453e11498084cb8342cb934e1e825736fa925d461370a5d/contract';
import endContract from '../../snapshots/eb2adada281298abf453e11498084cb8342cb934e1e825736fa925d461370a5d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropNotNull({ schema: 'public', table: 'profiles', column: 'avatar' })];
  }
}

MigrationCLI.run(import.meta.url, M);
