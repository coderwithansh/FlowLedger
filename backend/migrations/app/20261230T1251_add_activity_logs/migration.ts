#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/3cbc1561695bb74f72e2e6af318df94e2e5c56df08b8b7abb95bced7aa394aba/contract';
import startContract from '../../snapshots/3cbc1561695bb74f72e2e6af318df94e2e5c56df08b8b7abb95bced7aa394aba/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/44d1799ae785c1c58a686d023d222a074dbb3bf2a3c45b6e14991755f62b4c65/contract';
import endContract from '../../snapshots/44d1799ae785c1c58a686d023d222a074dbb3bf2a3c45b6e14991755f62b4c65/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'activity_logs',
        columns: [
          col('action', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('actorId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('entityId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('entityType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('workspaceId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'activity_logs',
        index: 'activity_logs_actorId_idx_a58f6b4b',
        columns: ['actorId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'activity_logs',
        index: 'activity_logs_createdAt_idx_9575dbd7',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'activity_logs',
        index: 'activity_logs_entityType_entityId_idx_ea0fa809',
        columns: ['entityType', 'entityId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'activity_logs',
        index: 'activity_logs_workspaceId_idx_ba65f874',
        columns: ['workspaceId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'activity_logs',
        foreignKey: {
          name: 'activity_logs_actorId_fkey',
          columns: ['actorId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'activity_logs',
        foreignKey: {
          name: 'activity_logs_workspaceId_fkey',
          columns: ['workspaceId'],
          references: { schema: 'public', table: 'workspaces', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
