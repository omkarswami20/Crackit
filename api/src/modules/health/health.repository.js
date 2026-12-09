// Data access only: no business rules here.
function createHealthRepository(db) {
  return {
    async ping() {
      const result = await db.execute('SELECT 1 AS ok');
      return Number(result.rows?.[0]?.ok) === 1;
    },
  };
}

module.exports = { createHealthRepository };
