#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6390cfff1e254b134a2eccd9855de8e362307bc098014e52d1c8d562dbce9b8f/contract';
import endContract from '../../snapshots/6390cfff1e254b134a2eccd9855de8e362307bc098014e52d1c8d562dbce9b8f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f00b7521c9bd436327d68c5d3d616f88fde27b54eb24c2bc2a2df0293a042778/contract';
import startContract from '../../snapshots/f00b7521c9bd436327d68c5d3d616f88fde27b54eb24c2bc2a2df0293a042778/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'EmailVerificationCode' }),
      this.dropColumn({ schema: 'public', table: 'User', column: 'emailVerifiedAt' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
