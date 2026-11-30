const { AsyncLocalStorage } = require('node:async_hooks');

// SQLite connections are shared by requests. Queue ordinary operations too,
// so an unrelated request cannot accidentally run inside another transaction.
function enableTransactions(database) {
  const context = new AsyncLocalStorage();
  let tail = Promise.resolve();
  const original = {};
  function enqueue(operation) {
    const result = tail.then(operation);
    tail = result.catch(() => {});
    return result;
  }
  for (const method of ['run', 'get', 'all', 'exec', 'close']) {
    original[method] = database[method].bind(database);
    database[method] = (...args) => context.getStore()
      ? original[method](...args)
      : enqueue(() => original[method](...args));
  }
  database.transaction = (operation) => enqueue(() => context.run(true, async () => {
    await original.exec('BEGIN IMMEDIATE');
    try {
      const result = await operation();
      await original.exec('COMMIT');
      return result;
    } catch (error) {
      await original.exec('ROLLBACK');
      throw error;
    }
  }));
  return database;
}

module.exports = { enableTransactions };
