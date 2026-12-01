#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/b1b92c7737f22e104d8980f0ffab3eec51264e508126bc7f45a49ea8a2fe30da/contract';
import startContract from '../../snapshots/b1b92c7737f22e104d8980f0ffab3eec51264e508126bc7f45a49ea8a2fe30da/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b8c1c2605090c48d3efffb320dbad570aa32424ecfa0983f5c27e6c5f45df0df/contract';
import endContract from '../../snapshots/b8c1c2605090c48d3efffb320dbad570aa32424ecfa0983f5c27e6c5f45df0df/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      ...this.renameTable({ schema: 'public', table: 'User', to: 'Accounts' }),
      this.dropColumn({ schema: 'public', table: 'Accounts', column: 'createdAt' }),
      this.dropColumn({ schema: 'public', table: 'Accounts', column: 'updatedAt' }),
      this.createTable({
        schema: 'public',
        table: 'Comments',
        columns: [
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('description', 'character varying(500)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('rate', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'ProfileAccount',
        columns: [
          col('account_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('profile_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'ProfileComments',
        columns: [
          col('comment_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('profile_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Profiles',
        columns: [
          col('avatar', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('description', 'character varying(500)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('username', 'character varying(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 36 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'Accounts',
        column: col('created_at', 'timestamptz', {
          notNull: true,
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-temporal@1' },
        }),
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'Accounts',
        column: 'updated_at',
        type: 'timestamptz',
        temporaryDefault: sql`'epoch'`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'Profiles',
        constraint: 'Profiles_username_key',
        columns: ['username'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileAccount',
        index: 'ProfileAccount_account_id_idx_3b48271c',
        columns: ['account_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileAccount',
        index: 'ProfileAccount_profile_id_idx_ff36b76a',
        columns: ['profile_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileComments',
        index: 'ProfileComments_comment_id_idx_fe121171',
        columns: ['comment_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProfileComments',
        index: 'ProfileComments_profile_id_idx_ff36b76a',
        columns: ['profile_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProfileAccount',
        foreignKey: {
          name: 'ProfileAccount_profile_id_fkey',
          columns: ['profile_id'],
          references: { schema: 'public', table: 'Profiles', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProfileAccount',
        foreignKey: {
          name: 'ProfileAccount_account_id_fkey',
          columns: ['account_id'],
          references: { schema: 'public', table: 'Accounts', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProfileComments',
        foreignKey: {
          name: 'ProfileComments_comment_id_fkey',
          columns: ['comment_id'],
          references: { schema: 'public', table: 'Comments', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProfileComments',
        foreignKey: {
          name: 'ProfileComments_profile_id_fkey',
          columns: ['profile_id'],
          references: { schema: 'public', table: 'Profiles', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
