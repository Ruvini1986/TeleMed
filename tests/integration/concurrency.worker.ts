import { parentPort, workerData } from 'node:worker_threads';
import { openDatabase } from '../../src/infrastructure/database.ts';
import { sqliteRepository } from '../../src/infrastructure/repository.ts';

const { database, doctorId, slot, appointmentId, gate } = workerData;
const repo = sqliteRepository(openDatabase(database));
parentPort!.postMessage('ready');
Atomics.wait(new Int32Array(gate), 0, 0);
try {
  repo.transaction(() => repo.reserveSlot(doctorId, slot, appointmentId));
  parentPort!.postMessage('reserved');
} catch (error) {
  parentPort!.postMessage((error as { code?: string }).code ?? String(error));
}
