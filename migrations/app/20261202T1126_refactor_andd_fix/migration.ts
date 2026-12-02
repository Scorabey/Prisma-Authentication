#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/076d420c44263a9b511bb9c21e8969b165f99c52a7e9a366f1e1ec53d56efdad/contract';
import endContract from '../../snapshots/076d420c44263a9b511bb9c21e8969b165f99c52a7e9a366f1e1ec53d56efdad/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/ee02f0024ebaf8cf6b9d646ff8e795abf8279217e8b5e46ad4f690f5285a0964/contract';
import startContract from '../../snapshots/ee02f0024ebaf8cf6b9d646ff8e795abf8279217e8b5e46ad4f690f5285a0964/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'user_identities',
        constraint: 'user_identities_user_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'user_identities',
        constraint: 'user_identities_provider_key',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'user_identities',
        constraint: 'user_identities_subject_key',
      }),
      this.dropTable({ schema: 'public', table: 'ProfileAccount' }),
      this.dropTable({ schema: 'public', table: 'ProfileComments' }),
      this.dropTable({ schema: 'public', table: 'Comments' }),
      this.dropTable({ schema: 'public', table: 'Profiles' }),
      this.dropColumn({ schema: 'public', table: 'user_identities', column: 'createdAt' }),
      this.dropTable({ schema: 'public', table: 'Accounts' }),
      this.createTable({
        schema: 'public',
        table: 'accounts',
        columns: [
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1' },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('emailVerified', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('passwordHash', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', {
            notNull: true,
            default: lit('USER'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('accounts_role_check_1954e8c0', sql`"role" IN ('USER', 'ADMIN')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'comments',
        columns: [
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1' },
          }),
          col('description', 'character varying(500)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('rate', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'profile_comments',
        columns: [
          col('comment_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1' },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('profile_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'profiles',
        columns: [
          col('account_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('avatar', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('description', 'character varying(500)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('username', 'character varying(36)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 36 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'user_identities',
        column: col('created_at', 'timestamptz', {
          notNull: true,
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-date@1' },
        }),
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'email_tokens',
        column: 'user_id',
        type: 'uuid',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'mfa_authenticators',
        column: 'user_id',
        type: 'uuid',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'mfa_failures',
        column: 'user_id',
        type: 'uuid',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'mfa_recovery_codes',
        column: 'user_id',
        type: 'uuid',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'oidc_logins',
        column: 'link_user_id',
        type: 'uuid',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'refresh_tokens',
        column: 'user_id',
        type: 'uuid',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'sessions',
        column: 'user_id',
        type: 'uuid',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'user_identities',
        column: 'id',
        type: 'uuid',
      }),
      this.addUnique({
        schema: 'public',
        table: 'accounts',
        constraint: 'accounts_email_key',
        columns: ['email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'profile_comments',
        constraint: 'profile_comments_comment_id_key',
        columns: ['comment_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'profiles',
        constraint: 'profiles_account_id_key',
        columns: ['account_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'profiles',
        constraint: 'profiles_username_key',
        columns: ['username'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'email_tokens',
        index: 'email_tokens_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'mfa_failures',
        index: 'mfa_failures_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'mfa_recovery_codes',
        index: 'mfa_recovery_codes_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'profile_comments',
        index: 'profile_comments_profile_id_idx_ff36b76a',
        columns: ['profile_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'email_tokens',
        foreignKey: {
          name: 'email_tokens_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'accounts', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'mfa_authenticators',
        foreignKey: {
          name: 'mfa_authenticators_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'accounts', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'mfa_failures',
        foreignKey: {
          name: 'mfa_failures_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'accounts', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'mfa_recovery_codes',
        foreignKey: {
          name: 'mfa_recovery_codes_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'accounts', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'profile_comments',
        foreignKey: {
          name: 'profile_comments_comment_id_fkey',
          columns: ['comment_id'],
          references: { schema: 'public', table: 'comments', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'profile_comments',
        foreignKey: {
          name: 'profile_comments_profile_id_fkey',
          columns: ['profile_id'],
          references: { schema: 'public', table: 'profiles', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'profiles',
        foreignKey: {
          name: 'profiles_account_id_fkey',
          columns: ['account_id'],
          references: { schema: 'public', table: 'accounts', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'refresh_tokens',
        foreignKey: {
          name: 'refresh_tokens_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'accounts', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'sessions',
        foreignKey: {
          name: 'sessions_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'accounts', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'user_identities',
        foreignKey: {
          name: 'user_identities_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'accounts', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
