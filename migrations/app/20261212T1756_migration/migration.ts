#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/6390cfff1e254b134a2eccd9855de8e362307bc098014e52d1c8d562dbce9b8f/contract';
import startContract from '../../snapshots/6390cfff1e254b134a2eccd9855de8e362307bc098014e52d1c8d562dbce9b8f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b366c042667a81e567c68c2284a80032eaad8b892462793d1a5071cbe6c6901b/contract';
import endContract from '../../snapshots/b366c042667a81e567c68c2284a80032eaad8b892462793d1a5071cbe6c6901b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.alterColumnType({
        schema: 'public',
        table: 'Report',
        column: 'totalHours',
        type: 'float8',
        operationClass: 'widening',
      }),
      this.addUnique({
        schema: 'public',
        table: 'RidingAccount',
        constraint: 'RidingAccount_accountEmail_key',
        columns: ['accountEmail'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'RidingAccount',
        constraint: 'RidingAccount_deputyEmail_key',
        columns: ['deputyEmail'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
