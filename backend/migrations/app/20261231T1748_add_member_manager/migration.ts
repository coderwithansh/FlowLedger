#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/081cf1eecf8e9da69e3499396705ca7c6231e395fe2c94ecab51845fb7955b3c/contract';
import endContract from '../../snapshots/081cf1eecf8e9da69e3499396705ca7c6231e395fe2c94ecab51845fb7955b3c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/ac3aaa97a1e6b6be196cdc9f96104cb417022df2f0dbfc4dc6e8ce3ef1054ae1/contract';
import startContract from '../../snapshots/ac3aaa97a1e6b6be196cdc9f96104cb417022df2f0dbfc4dc6e8ce3ef1054ae1/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'workspace_members',
        column: col('managerId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.createIndex({
        schema: 'public',
        table: 'workspace_members',
        index: 'workspace_members_managerId_idx_f8369ba6',
        columns: ['managerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'workspace_members',
        index: 'workspace_members_workspaceId_role_idx_8dc1760e',
        columns: ['workspaceId', 'role'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'workspace_members',
        foreignKey: {
          name: 'workspace_members_managerId_fkey',
          columns: ['managerId'],
          references: { schema: 'public', table: 'workspace_members', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
