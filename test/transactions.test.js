const { test } = require('node:test');
const assert = require('node:assert/strict');
const { initializeDatabase } = require('../src/database/database');

test('failed transactions roll back and concurrent requests cannot join them', async () => {
  const db = await initializeDatabase(':memory:');
  try {
    await db.exec('CREATE TABLE transaction_probe (value TEXT)');
    let entered;
    const ready = new Promise((resolve) => { entered = resolve; });
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    const failed = db.transaction(async () => {
      await db.run("INSERT INTO transaction_probe VALUES ('rollback')");
      entered();
      await gate;
      throw new Error('Attachment failure');
    });
    await ready;
    const independent = db.run("INSERT INTO transaction_probe VALUES ('keep')");
    release();
    await assert.rejects(failed, /Attachment failure/);
    await independent;
    assert.deepEqual(await db.all('SELECT value FROM transaction_probe'), [{ value: 'keep' }]);
  } finally { await db.close(); }
});
