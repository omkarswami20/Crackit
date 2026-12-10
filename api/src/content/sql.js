// Concept questions for the SQL track.

const basics = (q) => ({ type: 'concept', topic: 'sql/sql-basics', tags: ['sql'], ...q });
const adv = (q) => ({ type: 'concept', topic: 'sql/sql-advanced', tags: ['sql', 'database'], ...q });
const pg = (q) => ({ type: 'concept', topic: 'sql/postgresql', tags: ['sql', 'postgresql'], ...q });
const my = (q) => ({ type: 'concept', topic: 'sql/mysql', tags: ['sql', 'mysql'], ...q });

const questions = [
  // ---------- sql-basics ----------
  basics({
    id: 'sql-order-of-execution',
    difficulty: 'easy',
    title: 'Logical order of execution of a SELECT',
    prompt: 'In what order does the database logically process the clauses of a SELECT statement?',
    shortAnswer: 'FROM and JOIN, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, then LIMIT/OFFSET.',
    answer:
      'The written order of a query is not the order it runs in. Logically the database first builds the row source (FROM and JOINs), then filters rows with WHERE, groups them with GROUP BY, filters groups with HAVING, computes the SELECT list (including aliases and window functions), removes duplicates with DISTINCT, sorts with ORDER BY and finally applies LIMIT/OFFSET. This explains why you cannot use a SELECT alias in WHERE (it does not exist yet) but you can in ORDER BY. The optimizer may physically reorder work as long as the result is the same.',
    example: `SELECT dept, COUNT(*) AS n      -- 5
FROM employees                  -- 1
WHERE salary > 1000             -- 2
GROUP BY dept                   -- 3
HAVING COUNT(*) > 5             -- 4
ORDER BY n DESC                 -- 6 (alias n is visible here)
LIMIT 10;                       -- 7`,
    useCase: 'Debugging errors such as "column alias does not exist" in a WHERE clause, and reasoning about why a filter belongs in WHERE rather than HAVING.',
    followUp: 'Why can ORDER BY use an alias but WHERE cannot? Where do window functions fit in this order?',
    hints: ['Think: build rows, filter rows, group, filter groups, project, sort, cut.'],
  }),

  basics({
    id: 'sql-where-vs-having',
    difficulty: 'easy',
    title: 'WHERE vs HAVING',
    prompt: 'What is the difference between WHERE and HAVING?',
    shortAnswer: 'WHERE filters individual rows before grouping; HAVING filters groups after aggregation.',
    answer:
      'WHERE runs before GROUP BY and works on raw rows, so it cannot use aggregate functions. HAVING runs after GROUP BY and filters the groups, so it can use aggregates such as COUNT or SUM. Prefer WHERE for any condition that does not need an aggregate, because it reduces the rows before grouping and is faster and can use indexes. A query can use both: WHERE narrows the input and HAVING narrows the output groups.',
    example: `SELECT dept, AVG(salary) AS avg_salary
FROM employees
WHERE active = true            -- row filter
GROUP BY dept
HAVING AVG(salary) > 50000;    -- group filter`,
    useCase: 'Finding customers who placed more than 5 orders in 2024: WHERE restricts to 2024, HAVING keeps customers with COUNT(*) > 5.',
    followUp: 'Can you use HAVING without GROUP BY? What happens to performance if you put a non-aggregate condition in HAVING?',
    hints: ['Aggregates are not allowed in WHERE.'],
  }),

  basics({
    id: 'sql-joins',
    difficulty: 'easy',
    title: 'Types of joins',
    prompt: 'Explain INNER, LEFT, RIGHT, FULL OUTER, CROSS and SELF joins with an example.',
    shortAnswer: 'INNER keeps matching rows only; LEFT/RIGHT keep all rows from one side; FULL keeps all from both; CROSS is the cartesian product; SELF joins a table to itself.',
    answer:
      'Given customers and orders linked by customer_id: INNER JOIN returns only customers that have orders. LEFT JOIN returns all customers, with NULLs for order columns when there is no match. RIGHT JOIN is the mirror image (all orders). FULL OUTER JOIN returns all rows from both sides, filling NULLs where there is no match (not supported by MySQL directly, emulate with UNION of left and right joins). CROSS JOIN pairs every row of one table with every row of the other (m x n rows). A SELF JOIN joins a table to itself using aliases, for example employee to manager. A common trick: LEFT JOIN plus WHERE right.id IS NULL finds rows with no match (anti-join).',
    example: `-- customers: (1 Asha), (2 Ben), (3 Cy)    orders: (10, cust 1), (11, cust 1), (12, cust 2)
SELECT c.name, o.id FROM customers c INNER JOIN orders o ON o.customer_id = c.id;  -- Asha,Asha,Ben
SELECT c.name, o.id FROM customers c LEFT  JOIN orders o ON o.customer_id = c.id;  -- adds Cy with NULL
-- customers with no orders
SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;  -- Cy
-- self join: employee and manager
SELECT e.name, m.name AS manager FROM employees e LEFT JOIN employees m ON e.manager_id = m.id;`,
    useCase: 'Reports that must list every customer even with zero orders use LEFT JOIN; reports on only active relationships use INNER JOIN.',
    followUp: 'What happens to a LEFT JOIN if you add a WHERE filter on the right table column? How would you emulate FULL OUTER JOIN in MySQL?',
    hints: ['Draw two overlapping circles.', 'A WHERE on the right table can turn a LEFT JOIN into an INNER JOIN; put the condition in ON instead.'],
  }),

  basics({
    id: 'sql-group-by-aggregates',
    difficulty: 'easy',
    title: 'GROUP BY and aggregate functions',
    prompt: 'How do GROUP BY and aggregate functions work, and what are the rules for the SELECT list?',
    shortAnswer: 'GROUP BY collapses rows with the same key into one row per group; aggregates like COUNT, SUM, AVG, MIN, MAX compute a value over each group.',
    answer:
      'GROUP BY partitions rows by the listed columns and returns one row per group. Aggregate functions then summarize each group. Every non-aggregated column in the SELECT list must appear in GROUP BY (PostgreSQL enforces this; MySQL with ONLY_FULL_GROUP_BY, the default since 5.7, does too). Aggregates ignore NULLs except COUNT(*), which counts rows; COUNT(col) counts non-NULL values; COUNT(DISTINCT col) counts unique non-NULL values. Without GROUP BY, an aggregate treats the whole table as a single group.',
    example: `SELECT dept, COUNT(*) AS headcount, SUM(salary) AS payroll, MAX(salary) AS top
FROM employees
GROUP BY dept
ORDER BY payroll DESC;`,
    useCase: 'Dashboards such as revenue per month, orders per customer or signups per country.',
    followUp: 'What is the difference between COUNT(*) and COUNT(column)? What is GROUP BY ROLLUP or GROUPING SETS?',
    hints: ['One output row per distinct combination of the GROUP BY columns.'],
  }),

  basics({
    id: 'sql-subquery-vs-join',
    difficulty: 'medium',
    title: 'Subquery vs join',
    prompt: 'What is a subquery, how does it differ from a join, and what is a correlated subquery?',
    shortAnswer: 'A subquery is a query nested in another; a join combines tables side by side. Many subqueries can be rewritten as joins, and a correlated subquery references the outer row.',
    answer:
      'A subquery can appear in WHERE (IN, EXISTS, comparison), in FROM (derived table) or in SELECT (scalar). A join returns columns from both tables, while a subquery in WHERE only filters and returns nothing from the inner table. A correlated subquery refers to columns of the outer query and conceptually runs once per outer row, though modern optimizers often turn it into a semi-join. EXISTS is usually preferred over IN for large inner sets and handles NULLs safely; NOT IN with a NULL in the list returns no rows, a classic trap, so use NOT EXISTS. Modern planners generally produce the same plan for equivalent join and subquery forms, so choose by readability, and check with EXPLAIN.',
    example: `-- customers with at least one order
SELECT * FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
-- equivalent join (may need DISTINCT)
SELECT DISTINCT c.* FROM customers c JOIN orders o ON o.customer_id = c.id;
-- employees earning above their department average (correlated)
SELECT * FROM employees e WHERE salary > (SELECT AVG(salary) FROM employees WHERE dept = e.dept);`,
    useCase: 'Use EXISTS for "has at least one related row" checks and a join when you also need columns from the related table.',
    followUp: 'Why does NOT IN behave badly with NULLs? When is a CTE better than a nested subquery?',
    hints: ['Does the answer need columns from the second table, or only a yes/no check?'],
  }),

  basics({
    id: 'sql-union-vs-union-all',
    difficulty: 'easy',
    title: 'UNION vs UNION ALL',
    prompt: 'What is the difference between UNION and UNION ALL?',
    shortAnswer: 'UNION removes duplicate rows from the combined result; UNION ALL keeps everything and is faster.',
    answer:
      'Both stack the results of two or more SELECTs that have the same number of columns with compatible types. UNION deduplicates the final result, which requires a sort or hash and extra cost. UNION ALL simply appends rows and is much cheaper, so use it when you know the sets do not overlap or duplicates are acceptable. Column names come from the first query. INTERSECT and EXCEPT (MINUS in some databases) are the related set operators. ORDER BY applies to the whole combined result and goes at the end.',
    example: `SELECT email FROM customers
UNION
SELECT email FROM newsletter_subscribers;   -- each email once

SELECT 'web' AS src, id FROM web_orders
UNION ALL
SELECT 'app', id FROM app_orders;           -- no dedupe, cheaper`,
    useCase: 'Combining archived and current tables, or merging partitioned tables into one report.',
    followUp: 'How does UNION differ from a JOIN? What do INTERSECT and EXCEPT do?',
    hints: ['Deduplication is the extra work.'],
  }),

  basics({
    id: 'sql-null-handling',
    difficulty: 'medium',
    title: 'NULL handling and three-valued logic',
    prompt: 'How does NULL behave in comparisons, aggregates and sorting, and how do you handle it?',
    shortAnswer: 'NULL means unknown: comparisons with it yield UNKNOWN, so use IS NULL, and use COALESCE to supply defaults.',
    answer:
      'SQL uses three-valued logic: TRUE, FALSE and UNKNOWN. Any comparison with NULL (including NULL = NULL and NULL <> 1) is UNKNOWN, and WHERE keeps only TRUE rows, so you must use IS NULL or IS NOT NULL (or IS DISTINCT FROM in PostgreSQL, <=> in MySQL for null-safe equality). Arithmetic with NULL gives NULL. Aggregates skip NULLs except COUNT(*). UNIQUE constraints usually allow multiple NULLs. GROUP BY and DISTINCT treat NULLs as one group. Sorting puts NULLs last in PostgreSQL ascending and first in MySQL ascending (PostgreSQL has NULLS FIRST/LAST). COALESCE returns the first non-NULL argument and NULLIF(a, b) returns NULL when they are equal, useful to avoid divide by zero.',
    example: `SELECT * FROM users WHERE phone = NULL;       -- returns nothing
SELECT * FROM users WHERE phone IS NULL;       -- correct
SELECT COALESCE(nickname, name, 'guest') FROM users;
SELECT total / NULLIF(count, 0) FROM stats;    -- avoids division by zero`,
    useCase: 'Optional columns such as middle_name or deleted_at, and reports that must show 0 instead of blank.',
    followUp: 'Why does NOT IN fail when the subquery returns a NULL? How do NULLs affect unique indexes?',
    hints: ['NULL is not a value, it is the absence of one.'],
  }),

  basics({
    id: 'sql-delete-truncate-drop',
    difficulty: 'easy',
    title: 'DELETE vs TRUNCATE vs DROP',
    prompt: 'What is the difference between DELETE, TRUNCATE and DROP?',
    shortAnswer: 'DELETE removes chosen rows (DML, logged per row); TRUNCATE empties the whole table quickly; DROP removes the table itself.',
    answer:
      'DELETE is DML: it can use a WHERE clause, fires row triggers, logs each row and can be rolled back. TRUNCATE is DDL-like: it removes all rows at once, is much faster, resets identity or auto-increment counters (in MySQL; PostgreSQL needs RESTART IDENTITY), does not take a WHERE and does not fire row-level DELETE triggers. In PostgreSQL TRUNCATE is transactional and can be rolled back; in MySQL it causes an implicit commit. DROP TABLE removes the table definition, data, indexes and privileges entirely. Foreign keys can block TRUNCATE and DROP unless CASCADE is used.',
    example: `DELETE FROM sessions WHERE expires_at < now();   -- some rows
TRUNCATE TABLE sessions;                         -- all rows, fast
DROP TABLE sessions;                             -- table is gone`,
    useCase: 'Use DELETE for selective cleanup, TRUNCATE to reset a staging table before a bulk load, DROP when decommissioning a table.',
    followUp: 'Which of these can be rolled back? What is a soft delete and when would you prefer it?',
    hints: ['Rows only, all rows, or the whole object.'],
  }),

  basics({
    id: 'sql-keys',
    difficulty: 'easy',
    title: 'Primary key vs unique key vs foreign key',
    prompt: 'Explain primary key, unique key and foreign key.',
    shortAnswer: 'A primary key uniquely identifies each row and cannot be NULL; a unique key enforces uniqueness but allows NULLs; a foreign key links to a key in another table.',
    answer:
      'A table has at most one primary key, which is unique and NOT NULL and often backed by the clustered index (InnoDB). A table can have many UNIQUE constraints; they prevent duplicates and usually allow NULLs (multiple NULLs are permitted in PostgreSQL and MySQL). A foreign key is a column that must match an existing key in a parent table, enforcing referential integrity. You choose behavior with ON DELETE and ON UPDATE actions: RESTRICT, NO ACTION, CASCADE, SET NULL, SET DEFAULT. PostgreSQL does not auto-index foreign key columns, so you normally add an index yourself to speed up joins and cascading deletes.',
    example: `CREATE TABLE users (
  id    BIGINT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
);
CREATE TABLE orders (
  id      BIGINT PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE
);`,
    useCase: 'The primary key identifies a user, the unique key stops duplicate emails, and the foreign key prevents orders for non-existent users.',
    followUp: 'Natural key vs surrogate key? What is a composite key? What does ON DELETE CASCADE risk?',
    hints: ['Who is allowed to be NULL, and how many of each can a table have?'],
  }),

  basics({
    id: 'sql-distinct-limit-offset',
    difficulty: 'easy',
    title: 'DISTINCT, LIMIT and OFFSET',
    prompt: 'How do DISTINCT, LIMIT and OFFSET work, and what are the problems with large OFFSET pagination?',
    shortAnswer: 'DISTINCT removes duplicate rows, LIMIT caps the row count and OFFSET skips rows; large OFFSETs are slow, so use keyset pagination.',
    answer:
      'SELECT DISTINCT removes duplicate result rows based on all selected columns. LIMIT n returns at most n rows and OFFSET m skips the first m (standard SQL uses OFFSET ... FETCH FIRST ... ROWS ONLY). Without ORDER BY the order is undefined, so pagination must always sort by a deterministic key. OFFSET still has to read and throw away the skipped rows, so page 10,000 is slow. Keyset (seek) pagination uses a WHERE on the last seen key and stays fast with an index. DISTINCT often hides a bad join; fix the join rather than deduplicating when possible. PostgreSQL also has DISTINCT ON (col) to keep the first row per group.',
    example: `SELECT DISTINCT country FROM users;
SELECT * FROM posts ORDER BY id DESC LIMIT 20 OFFSET 40;     -- page 3
-- keyset pagination
SELECT * FROM posts WHERE id < 12345 ORDER BY id DESC LIMIT 20;`,
    useCase: 'Infinite scroll feeds and admin tables with paging.',
    followUp: 'Why is keyset pagination faster than OFFSET? What goes wrong when rows are inserted between page requests?',
    hints: ['Always pair LIMIT with ORDER BY.'],
  }),

  // ---------- sql-advanced ----------
  adv({
    id: 'sql-indexes-btree',
    difficulty: 'medium',
    title: 'Indexes and the B-tree',
    prompt: 'What is a database index, how does a B-tree index work and what are its costs?',
    shortAnswer: 'An index is a separate sorted structure (usually a B-tree) that lets the database find rows in O(log n) instead of scanning the table, at the cost of extra storage and slower writes.',
    answer:
      'A B-tree is a balanced, shallow tree whose leaf pages hold sorted keys with pointers to table rows. A lookup walks root to leaf in a few page reads, and because leaves are linked in order, range queries, ORDER BY and prefix matches are efficient too. Every INSERT, UPDATE of an indexed column and DELETE must also maintain each index, so indexes slow writes and use disk and memory. Composite indexes follow the leftmost-prefix rule: an index on (a, b, c) helps filters on a, a+b and a+b+c, but not b alone. Covering indexes include all columns a query needs so the table is not touched (index-only scan). Index columns used in WHERE, JOIN, ORDER BY, and prefer high selectivity.',
    example: `CREATE INDEX idx_orders_user_date ON orders (user_id, created_at);
-- uses the index (leftmost prefix + range)
SELECT * FROM orders WHERE user_id = 7 AND created_at >= '2025-01-01';`,
    useCase: 'Turning a login lookup by email from a full table scan over millions of rows into a few page reads.',
    followUp: 'Why does column order matter in a composite index? What is a covering index? Why not index every column?',
    hints: ['Sorted, balanced, linked leaves.', 'Faster reads, slower writes.'],
  }),

  adv({
    id: 'sql-index-not-used',
    difficulty: 'medium',
    title: 'Why the database may not use an index',
    prompt: 'List common reasons a query does not use an available index.',
    shortAnswer: 'Functions or casts on the indexed column, leading wildcards, low selectivity, type mismatches, wrong composite column order, OR conditions and stale statistics.',
    answer:
      'Wrapping the column in a function or expression (WHERE lower(email) = ... or WHERE created_at + 1 > ...) prevents a plain index from being used unless you create an expression index. LIKE with a leading wildcard (%abc) cannot use a B-tree. Implicit type conversion (comparing a varchar to a number) can disable the index. A composite index is ignored when the query skips its leftmost column. If the filter matches a large fraction of the table, the planner correctly prefers a sequential scan because it is cheaper than many random reads. Stale statistics (run ANALYZE) can lead to bad plans, and tiny tables are scanned anyway. OR across different columns and negations like <> may not use indexes well. Always confirm with EXPLAIN rather than guessing.',
    example: `SELECT * FROM users WHERE lower(email) = 'a@b.com';       -- no use of index on email
CREATE INDEX idx_users_lower_email ON users (lower(email)); -- fix (PostgreSQL / MySQL 8)
SELECT * FROM users WHERE name LIKE '%son';                 -- leading wildcard, scan`,
    useCase: 'Diagnosing a slow endpoint where a query suddenly stopped using an index after a code change added a cast.',
    followUp: 'What are planner statistics and how do they get stale? When is a sequential scan actually the better choice?',
    hints: ['Can the database search the sorted index with the exact expression you wrote?'],
  }),

  adv({
    id: 'sql-clustered-vs-nonclustered',
    difficulty: 'medium',
    title: 'Clustered vs non-clustered index',
    prompt: 'What is the difference between a clustered and a non-clustered index?',
    shortAnswer: 'A clustered index stores the table rows themselves in key order (one per table); a non-clustered index is a separate structure pointing to the rows.',
    answer:
      'In a clustered index the leaf level is the table data, so rows are physically ordered by the key. There can be only one. In InnoDB the primary key is the clustered index, and secondary indexes store the primary key value as their row pointer, so a secondary lookup needs a second hop into the clustered index, and a long primary key bloats every secondary index. A non-clustered (secondary) index keeps its own sorted keys and pointers. PostgreSQL tables are heaps: all indexes are non-clustered and point to a tuple location (ctid). The CLUSTER command reorders the table once by an index but does not maintain the order afterward. Range scans on the clustered key are very fast; random UUID primary keys cause page splits in a clustered index.',
    example: `-- InnoDB: PRIMARY KEY is the clustered index
CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT, KEY idx_user (user_id));
-- lookup by user_id: idx_user -> primary key -> row`,
    useCase: 'Choosing a compact, increasing primary key in MySQL to keep the clustered index and all secondary indexes small.',
    followUp: 'Why can random UUID primary keys hurt InnoDB insert performance? Does PostgreSQL have clustered indexes?',
    hints: ['Where do the leaf pages point: to the data or to another key?'],
  }),

  adv({
    id: 'sql-acid',
    difficulty: 'easy',
    title: 'ACID properties',
    prompt: 'What does ACID mean in databases?',
    shortAnswer: 'Atomicity, Consistency, Isolation, Durability: guarantees that make transactions reliable.',
    answer:
      'Atomicity means a transaction is all or nothing; if any step fails, everything rolls back. Consistency means a transaction moves the database from one valid state to another, respecting constraints such as keys, checks and foreign keys. Isolation means concurrent transactions do not see each other partial work; the strictness depends on the isolation level. Durability means once a commit is acknowledged the data survives a crash, typically via a write-ahead log (WAL in PostgreSQL, redo log in InnoDB) flushed to disk. Many NoSQL systems relax some of these for scale, trading to BASE semantics.',
    example: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;   -- both changes happen, or neither (ROLLBACK)`,
    useCase: 'A bank transfer, an order with stock decrement and payment record, anything where partial updates would corrupt data.',
    followUp: 'How does a write-ahead log provide durability? Which property is the most flexible in practice?',
    hints: ['Transfer money between two accounts and think about each letter.'],
  }),

  adv({
    id: 'sql-isolation-levels',
    difficulty: 'hard',
    title: 'Isolation levels and anomalies',
    prompt: 'Explain the SQL isolation levels and the anomalies (dirty read, non-repeatable read, phantom read) they prevent.',
    shortAnswer: 'Read Uncommitted, Read Committed, Repeatable Read and Serializable progressively prevent dirty reads, non-repeatable reads and phantoms.',
    answer:
      'A dirty read sees uncommitted data of another transaction. A non-repeatable read gets different values when the same row is read twice because someone committed an update in between. A phantom read gets different sets of rows when a range query is repeated because someone inserted or deleted matching rows. Per the standard: Read Uncommitted allows all three; Read Committed prevents dirty reads; Repeatable Read also prevents non-repeatable reads; Serializable prevents all, including phantoms, behaving as if transactions ran one at a time. Real engines differ: PostgreSQL defaults to Read Committed, never allows dirty reads (Read Uncommitted behaves as Read Committed), and its Repeatable Read is snapshot isolation that also prevents phantoms; Serializable uses SSI and may abort with a serialization failure that you must retry. MySQL InnoDB defaults to Repeatable Read and uses next-key locks to limit phantoms. Higher isolation means more blocking or retries.',
    example: `BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT balance FROM accounts WHERE id = 1;   -- 100
-- another session commits: UPDATE ... SET balance = 50
SELECT balance FROM accounts WHERE id = 1;   -- still 100 in this snapshot
COMMIT;`,
    useCase: 'Choosing Serializable (with retry logic) for financial invariants such as preventing double booking, and Read Committed for ordinary web requests.',
    followUp: 'What is write skew and which level prevents it? Why does PostgreSQL abort some Serializable transactions?',
    hints: ['Dirty, non-repeatable, phantom: row uncommitted, row changed, set changed.'],
  }),

  adv({
    id: 'sql-deadlocks',
    difficulty: 'medium',
    title: 'Deadlocks',
    prompt: 'What is a deadlock in a database, how is it detected and how do you prevent it?',
    shortAnswer: 'Two or more transactions each hold a lock the other needs, so none can proceed; the database detects it and aborts one.',
    answer:
      'Example: transaction A locks row 1 then wants row 2, while transaction B locked row 2 and wants row 1. Both wait forever. The engine detects the cycle in its wait-for graph (PostgreSQL after deadlock_timeout, default 1s; InnoDB immediately) and rolls back one victim with an error such as SQLSTATE 40P01 in PostgreSQL or error 1213 in MySQL. The application must catch it and retry the transaction. To prevent deadlocks: access rows and tables in a consistent order, keep transactions short, avoid user interaction inside a transaction, lock all rows you need up front (SELECT ... FOR UPDATE in a fixed order), use lower isolation where safe, and add proper indexes so fewer rows are locked.',
    example: `-- Session A                         -- Session B
BEGIN;                                BEGIN;
UPDATE t SET v=1 WHERE id=1;          UPDATE t SET v=1 WHERE id=2;
UPDATE t SET v=1 WHERE id=2;  -- waits
                                      UPDATE t SET v=1 WHERE id=1;  -- deadlock, one aborted`,
    useCase: 'Two workers updating the same pair of accounts in opposite order during transfers; fix by always updating the lower id first.',
    followUp: 'How is a deadlock different from a lock wait timeout? How would you find the cause in production logs?',
    hints: ['Circular wait. Consistent lock ordering breaks the cycle.'],
  }),

  adv({
    id: 'sql-normalization',
    difficulty: 'medium',
    title: 'Normalization (1NF to 3NF) vs denormalization',
    prompt: 'Explain 1NF, 2NF and 3NF, and when you would denormalize.',
    shortAnswer: '1NF: atomic values; 2NF: no partial dependency on part of a composite key; 3NF: no transitive dependency between non-key columns. Denormalize deliberately for read speed.',
    answer:
      '1NF requires each column to hold a single atomic value with no repeating groups (no comma separated lists). 2NF requires 1NF and that every non-key column depends on the whole composite key, not just part of it. 3NF requires 2NF and that non-key columns depend only on the key, not on other non-key columns (for example storing both zip and city, where zip determines city, should be split). A common phrase: every attribute depends on the key, the whole key, and nothing but the key. Normalization removes redundancy and update, insert and delete anomalies. Denormalization duplicates data on purpose, such as storing a counter, a precomputed total or copied fields, to avoid expensive joins in read-heavy systems and analytics, at the price of extra write logic and risk of inconsistency.',
    example: `-- violates 3NF: customer_city depends on customer_id, not the order
orders(order_id, customer_id, customer_city, total)
-- normalized
orders(order_id, customer_id, total)
customers(customer_id, city)`,
    useCase: 'OLTP schemas are normalized; reporting tables or a feed with a stored comment_count are denormalized for speed.',
    followUp: 'What is BCNF? How do you keep denormalized data consistent (triggers, materialized views, application code)?',
    hints: ['The key, the whole key, and nothing but the key.'],
  }),

  adv({
    id: 'sql-window-functions',
    difficulty: 'hard',
    title: 'Window functions: ROW_NUMBER, RANK, LAG',
    prompt: 'What are window functions? Explain ROW_NUMBER, RANK, DENSE_RANK and LAG with an example.',
    shortAnswer: 'Window functions compute a value across a set of related rows without collapsing them, using OVER (PARTITION BY ... ORDER BY ...).',
    answer:
      'Unlike GROUP BY, a window function keeps every row and adds a computed column. OVER defines the window: PARTITION BY splits rows into groups and ORDER BY orders within each. ROW_NUMBER gives unique sequential numbers (1,2,3). RANK gives ties the same number and leaves gaps (1,1,3). DENSE_RANK gives ties the same number without gaps (1,1,2). LAG(col, n) reads a value from n rows before, LEAD reads from after, and aggregates such as SUM can be running totals with a frame (ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW). Window functions run after WHERE and GROUP BY, so to filter on them wrap the query in a subquery or CTE. Available in PostgreSQL and MySQL 8+.',
    example: `-- top earner per department
SELECT * FROM (
  SELECT name, dept, salary,
         ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn
  FROM employees
) t WHERE rn = 1;

-- day over day change
SELECT day, revenue, revenue - LAG(revenue) OVER (ORDER BY day) AS delta FROM daily_sales;`,
    useCase: 'Top N per group, running totals, deduplication (keep latest row per key) and period over period comparisons.',
    followUp: 'What is the difference between ROW_NUMBER and RANK on ties? Why can you not use a window function in WHERE?',
    hints: ['PARTITION BY is like GROUP BY that does not collapse rows.'],
  }),

  adv({
    id: 'sql-cte-recursive',
    difficulty: 'medium',
    title: 'CTEs and recursive CTEs',
    prompt: 'What is a CTE, and how does a recursive CTE work?',
    shortAnswer: 'A CTE (WITH clause) is a named temporary result for one query; a recursive CTE repeatedly joins its own output to walk hierarchies.',
    answer:
      'A common table expression defined with WITH makes complex queries readable by naming sub-steps, and can be referenced multiple times. In PostgreSQL 12+ non-recursive CTEs are inlined when referenced once (use MATERIALIZED to force a barrier); MySQL 8 supports CTEs too. A recursive CTE has an anchor member (the starting rows), UNION ALL, and a recursive member that references the CTE itself; it iterates until no new rows appear. It is used for trees and graphs such as org charts, category trees and bill of materials. Guard against cycles in graph data (track the path or use a depth limit) to avoid infinite loops.',
    example: `WITH RECURSIVE reports AS (
  SELECT id, name, manager_id, 1 AS depth FROM employees WHERE id = 1   -- anchor
  UNION ALL
  SELECT e.id, e.name, e.manager_id, r.depth + 1
  FROM employees e JOIN reports r ON e.manager_id = r.id                -- recursive
)
SELECT * FROM reports;`,
    useCase: 'Listing all subordinates of a manager, expanding nested comment threads or category breadcrumbs.',
    followUp: 'How do you prevent infinite recursion in cyclic data? CTE vs temporary table vs view?',
    hints: ['Anchor + recursive step + stop when no new rows.'],
  }),

  adv({
    id: 'sql-n-plus-one-explain',
    difficulty: 'medium',
    title: 'N+1 query problem and query optimization with EXPLAIN',
    prompt: 'What is the N+1 query problem, and how do you use EXPLAIN to optimize a slow query?',
    shortAnswer: 'N+1 is running one query for a list plus one extra query per row; fix it with a join or batched IN query, and use EXPLAIN to see the plan and spot full scans.',
    answer:
      'N+1 happens when code loads 1 list of parents and then issues N separate queries for each parent children, typically hidden by an ORM with lazy loading. It multiplies network round trips. Fix with a JOIN, an IN (...) batch query, or ORM eager loading (include, join fetch, DataLoader). To tune a slow query, run EXPLAIN to view the chosen plan without executing it, or EXPLAIN ANALYZE to execute and show real timings and row counts. Look for sequential scans on large tables, estimated rows far from actual rows (stale statistics), expensive sorts, nested loops over big inputs and missing indexes. Then add or adjust an index, rewrite the query, select fewer columns, limit result size, and re-check the plan.',
    example: `-- N+1: 1 query + one per user
SELECT * FROM users LIMIT 50;
SELECT * FROM posts WHERE user_id = ?;   -- repeated 50 times

-- fix: one query
SELECT * FROM posts WHERE user_id IN (1,2,3 /* ... */);

EXPLAIN SELECT * FROM posts WHERE user_id = 7;   -- Seq Scan? add an index`,
    useCase: 'A list API endpoint that takes seconds because each row triggers its own query; found via query logs and fixed with eager loading.',
    followUp: 'How would you detect N+1 in an ORM? What does a large gap between estimated and actual rows tell you?',
    hints: ['Count the queries per request.', 'EXPLAIN shows the plan; EXPLAIN ANALYZE also runs it.'],
  }),

  // ---------- postgresql ----------
  pg({
    id: 'sql-pg-mvcc-vacuum',
    difficulty: 'hard',
    title: 'PostgreSQL MVCC and VACUUM',
    prompt: 'How does MVCC work in PostgreSQL and why is VACUUM needed?',
    shortAnswer: 'PostgreSQL keeps multiple row versions so readers never block writers; VACUUM reclaims the dead versions.',
    answer:
      'With Multi-Version Concurrency Control, an UPDATE does not overwrite a row; it writes a new tuple version and marks the old one as expired using transaction ids (xmin and xmax). Each transaction sees a snapshot of versions visible to it, so readers do not block writers and writers do not block readers. The old versions (dead tuples) stay until no transaction can see them, which causes table and index bloat. VACUUM scans tables, marks dead tuple space reusable, updates the visibility map and freezes old transaction ids to prevent transaction id wraparound. Autovacuum runs it automatically; VACUUM FULL rewrites the table and takes an exclusive lock. Long-running transactions and abandoned replication slots prevent cleanup and cause bloat. HOT updates can avoid index changes when no indexed column changes.',
    example: `SELECT n_live_tup, n_dead_tup, last_autovacuum FROM pg_stat_user_tables WHERE relname = 'orders';
VACUUM (ANALYZE, VERBOSE) orders;`,
    useCase: 'A heavily updated table grows to 10x its real size because a long open transaction blocks autovacuum; fix by ending the transaction and tuning autovacuum.',
    followUp: 'What is transaction id wraparound? What is the difference between VACUUM and VACUUM FULL?',
    hints: ['Updates create new versions; nothing is overwritten in place.'],
  }),

  pg({
    id: 'sql-pg-jsonb',
    difficulty: 'medium',
    title: 'JSON vs JSONB in PostgreSQL',
    prompt: 'What is JSONB in PostgreSQL, how does it differ from JSON and how do you query and index it?',
    shortAnswer: 'JSONB stores JSON in a decomposed binary format that is indexable and faster to query; JSON keeps the raw text.',
    answer:
      'The json type stores an exact text copy and reparses it on each use. jsonb stores a binary representation: it removes whitespace, does not keep key order or duplicate keys, supports indexing and is faster for queries, at a small cost on insert. Operators include -> (get as json), ->> (get as text), #> for paths, @> (contains), ? (key exists). A GIN index on a jsonb column speeds up @>, ? and similar operators, and a B-tree expression index works for a single extracted field. Use jsonb for semi-structured or sparse attributes, but keep core, frequently filtered, relational data in proper columns with constraints.',
    example: `CREATE TABLE events (id bigserial PRIMARY KEY, payload jsonb NOT NULL);
CREATE INDEX idx_events_payload ON events USING GIN (payload);
SELECT payload->>'user' FROM events WHERE payload @> '{"type":"click"}';
CREATE INDEX idx_events_user ON events ((payload->>'user'));`,
    useCase: 'Storing flexible event metadata or user preferences without schema changes.',
    followUp: 'When is a normal column better than jsonb? What is jsonb_path_query?',
    hints: ['Binary and indexable versus raw text.'],
  }),

  pg({
    id: 'sql-pg-explain-analyze',
    difficulty: 'medium',
    title: 'Reading EXPLAIN ANALYZE in PostgreSQL',
    prompt: 'How do you read an EXPLAIN ANALYZE output in PostgreSQL?',
    shortAnswer: 'It shows the executed plan tree with estimated vs actual rows, timings, loops and node types such as Seq Scan, Index Scan and Hash Join.',
    answer:
      'EXPLAIN shows the planner chosen plan and cost estimates; EXPLAIN ANALYZE actually runs the statement and adds real time, actual rows and loops per node (so wrap writes in a transaction and roll back). Read from the innermost, most indented node outward. Key things to check: the scan type (Seq Scan vs Index Scan vs Index Only Scan vs Bitmap Heap Scan), join type (Nested Loop, Hash Join, Merge Join), a big gap between estimated and actual rows (stale stats, run ANALYZE or raise statistics), Sort nodes spilling to disk, and Rows Removed by Filter being large. The BUFFERS option shows cache hits versus disk reads. Cost units are arbitrary; compare plans rather than reading absolute numbers.',
    example: `EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE user_id = 42;
-- Index Scan using idx_orders_user on orders (cost=0.43..8.45 rows=1) (actual time=0.02..0.03 rows=1 loops=1)
-- Planning Time: 0.1 ms  Execution Time: 0.05 ms`,
    useCase: 'Proving that a new index is used and measuring the speedup before and after.',
    followUp: 'Why might the planner ignore an index? What does loops mean for actual time?',
    hints: ['Compare estimated rows to actual rows first.'],
  }),

  pg({
    id: 'sql-pg-partial-gin-indexes',
    difficulty: 'medium',
    title: 'Partial and GIN indexes',
    prompt: 'What are partial indexes and GIN indexes in PostgreSQL, and when would you use them?',
    shortAnswer: 'A partial index covers only rows matching a WHERE condition; a GIN index maps many values per row (arrays, jsonb, full text) to rows.',
    answer:
      'A partial index includes only the subset of rows satisfying a predicate, so it is smaller, cheaper to maintain and can enforce uniqueness on a subset. The query must include a condition that implies the index predicate for it to be used. GIN (Generalized Inverted Index) stores each element or token and the rows containing it, which suits arrays, jsonb containment, trigram search (pg_trgm) and full-text search (tsvector). GIN reads are fast but writes are slower; fastupdate helps batching. Other types: GiST (geometry, ranges), BRIN (huge naturally ordered tables, tiny size), and hash. Expression indexes, such as on lower(email), are also available.',
    example: `-- only active rows indexed, and unique among them
CREATE UNIQUE INDEX uniq_active_email ON users (email) WHERE deleted_at IS NULL;
-- full text search
CREATE INDEX idx_docs_fts ON docs USING GIN (to_tsvector('english', body));
SELECT * FROM docs WHERE to_tsvector('english', body) @@ to_tsquery('database & index');`,
    useCase: 'Soft-deleted tables needing unique emails among live rows, and search boxes over documents or tags.',
    followUp: 'When does BRIN beat B-tree? Why is GIN slower to update?',
    hints: ['Partial: fewer rows. GIN: many keys per row.'],
  }),

  pg({
    id: 'sql-pg-serial-identity-uuid',
    difficulty: 'medium',
    title: 'SERIAL vs identity vs UUID primary keys',
    prompt: 'Compare SERIAL, GENERATED AS IDENTITY and UUID for primary keys in PostgreSQL.',
    shortAnswer: 'SERIAL is the legacy sequence shortcut, identity columns are the SQL-standard replacement, and UUIDs are globally unique but larger.',
    answer:
      'SERIAL/BIGSERIAL creates a sequence and sets a default, but the sequence is only loosely tied to the column and permissions can be awkward. GENERATED ALWAYS (or BY DEFAULT) AS IDENTITY is the standard, better-integrated form and is recommended for new schemas. Both are compact, ordered and index friendly but guessable and awkward to generate across multiple databases; sequences can leave gaps after rollbacks. UUIDs are generated anywhere without coordination, hard to guess and good for merging data, but take 16 bytes and random UUIDv4 values scatter inserts across the B-tree, hurting cache locality. Time-ordered UUIDs (v7, native in PostgreSQL 18, or via extensions) combine uniqueness with insert locality. gen_random_uuid() is built in since PostgreSQL 13.',
    example: `CREATE TABLE a (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY);
CREATE TABLE b (id uuid PRIMARY KEY DEFAULT gen_random_uuid());`,
    useCase: 'Identity bigint for internal tables; UUID for public IDs exposed in URLs or for data created on multiple clients or shards.',
    followUp: 'Why do random UUIDs hurt index performance? Are sequence values gapless?',
    hints: ['Compactness and ordering versus global uniqueness.'],
  }),

  pg({
    id: 'sql-pg-extensions',
    difficulty: 'medium',
    title: 'PostgreSQL extensions: pgvector and PostGIS',
    prompt: 'What are PostgreSQL extensions? Explain pgvector and PostGIS.',
    shortAnswer: 'Extensions add types, functions and index methods to PostgreSQL; pgvector adds vector similarity search and PostGIS adds geospatial types and queries.',
    answer:
      'PostgreSQL is extensible: CREATE EXTENSION loads packaged functionality into a database. pgvector adds a vector column type and distance operators (<-> L2, <=> cosine, <#> inner product) with HNSW and IVFFlat indexes for approximate nearest neighbor search, used for embeddings in semantic search and RAG. PostGIS adds geometry and geography types, spatial functions (ST_Distance, ST_DWithin, ST_Contains) and GiST indexes for location queries. Other common extensions: pg_trgm (fuzzy text search), uuid-ossp, pg_stat_statements (query statistics), TimescaleDB. On managed services only an allowed list of extensions is available.',
    example: `CREATE EXTENSION vector;
CREATE TABLE items (id bigserial PRIMARY KEY, embedding vector(3));
CREATE INDEX ON items USING hnsw (embedding vector_cosine_ops);
SELECT id FROM items ORDER BY embedding <=> '[0.1,0.2,0.3]' LIMIT 5;

CREATE EXTENSION postgis;
SELECT name FROM shops WHERE ST_DWithin(location, ST_MakePoint(77.59, 12.97)::geography, 2000);`,
    useCase: 'Semantic search over documents with embeddings, and finding stores within 2 km of a user.',
    followUp: 'HNSW vs IVFFlat trade-offs? Why is approximate search used for vectors?',
    hints: ['CREATE EXTENSION name;'],
  }),

  pg({
    id: 'sql-pg-pgbouncer-pooling',
    difficulty: 'medium',
    title: 'Connection pooling with pgBouncer',
    prompt: 'Why does PostgreSQL need connection pooling and how does pgBouncer help?',
    shortAnswer: 'Each PostgreSQL connection is a heavy backend process, so a pooler multiplexes many clients over a small number of real connections.',
    answer:
      'PostgreSQL forks a process per connection, using memory and causing contention, so thousands of direct connections (for example from many serverless functions) degrade performance and hit max_connections. pgBouncer is a lightweight proxy that keeps a small pool of server connections and shares them. Pool modes: session (connection held for the whole client session), transaction (held only during a transaction, the most common and efficient) and statement. Transaction mode breaks session-level features such as session-level advisory locks, SET without LOCAL, LISTEN/NOTIFY and traditionally prepared statements (supported in recent pgBouncer versions via protocol-level support). Application-side pools (HikariCP, node-postgres Pool) are still useful but do not reduce total connections across many app instances.',
    example: `# pgbouncer.ini
[databases]
app = host=127.0.0.1 port=5432 dbname=app
[pgbouncer]
pool_mode = transaction
default_pool_size = 20
max_client_conn = 2000`,
    useCase: 'A serverless API with hundreds of concurrent invocations connects through pgBouncer so PostgreSQL only sees about 20 connections.',
    followUp: 'Which pool mode would you use and what features break? How do you size a pool?',
    hints: ['Process-per-connection is the cost being avoided.'],
  }),

  pg({
    id: 'sql-pg-listen-notify',
    difficulty: 'medium',
    title: 'LISTEN and NOTIFY',
    prompt: 'What are LISTEN and NOTIFY in PostgreSQL and when would you use them?',
    shortAnswer: 'A built-in lightweight pub/sub: sessions LISTEN on a channel and receive messages sent with NOTIFY or pg_notify.',
    answer:
      'A session runs LISTEN channel and then receives asynchronous notifications when any session runs NOTIFY channel, payload (payload up to about 8000 bytes). Notifications are delivered on commit, so a notify inside a transaction only fires if it commits, which makes it safe to combine with triggers that announce row changes. It is not durable: if the listener is disconnected it misses messages, and there is no replay or consumer groups. Because it needs a persistent dedicated connection, it does not work through transaction-mode pgBouncer. Use it for cache invalidation, waking workers or live dashboards; use a real queue (Kafka, RabbitMQ, or a table with FOR UPDATE SKIP LOCKED) when you need guaranteed delivery.',
    example: `-- listener
LISTEN order_created;
-- publisher (e.g. from a trigger)
SELECT pg_notify('order_created', '{"id": 42}');`,
    useCase: 'Notifying a websocket server to push an update as soon as a row is inserted, without polling.',
    followUp: 'What happens to notifications if the listener is offline? Why does it not work with transaction pooling?',
    hints: ['Fire and forget pub/sub inside the database.'],
  }),

  // ---------- mysql ----------
  my({
    id: 'sql-mysql-innodb-vs-myisam',
    difficulty: 'easy',
    title: 'InnoDB vs MyISAM',
    prompt: 'What is the difference between the InnoDB and MyISAM storage engines?',
    shortAnswer: 'InnoDB is transactional with row-level locking and foreign keys and is the default; MyISAM has table-level locks, no transactions and no crash safety.',
    answer:
      'InnoDB supports ACID transactions, row-level locking, MVCC, foreign keys and crash recovery through a redo log and doublewrite buffer, and stores data in a clustered index on the primary key. MyISAM has no transactions or foreign keys, uses table-level locks (writes block readers), and can corrupt tables after a crash. MyISAM once had faster simple reads and built-in full text search, but InnoDB now supports full text indexes too and is faster for mixed workloads. InnoDB has been the default since MySQL 5.5, and MyISAM is effectively obsolete (MySQL system tables moved to InnoDB in 8.0). Other engines include MEMORY and ARCHIVE.',
    example: `CREATE TABLE t (id INT PRIMARY KEY) ENGINE=InnoDB;
SHOW TABLE STATUS WHERE Name = 't';   -- check Engine column
ALTER TABLE old_table ENGINE=InnoDB;  -- convert`,
    useCase: 'Any application with concurrent writes or financial data uses InnoDB for transactions and crash safety.',
    followUp: 'What is the InnoDB buffer pool? Why does table-level locking hurt concurrency?',
    hints: ['Transactions, locking granularity and crash safety.'],
  }),

  my({
    id: 'sql-mysql-replication',
    difficulty: 'medium',
    title: 'MySQL primary-replica replication',
    prompt: 'How does primary-replica replication work in MySQL and what are its limitations?',
    shortAnswer: 'The primary writes changes to its binary log, replicas fetch it into a relay log and replay it; replication is asynchronous by default so replicas can lag.',
    answer:
      'The primary records every data change in the binary log (binlog). A replica I/O thread connects, copies binlog events into a relay log, and a SQL (applier) thread replays them. Formats are statement, row (the safest and common default) and mixed. Positions are tracked by file and offset or, better, by GTIDs (global transaction ids), which make failover and re-pointing replicas simpler. Replication is asynchronous by default, so a replica can lag and a primary crash can lose recent transactions; semi-synchronous replication waits for at least one replica to acknowledge, and Group Replication or InnoDB Cluster provide stronger consistency. Replicas scale reads and serve backups, but the application must tolerate stale reads (read-your-writes issue) and all writes still go to the primary.',
    example: `-- on replica (MySQL 8.0.23+)
CHANGE REPLICATION SOURCE TO SOURCE_HOST='primary', SOURCE_USER='repl', SOURCE_PASSWORD='***', SOURCE_AUTO_POSITION=1;
START REPLICA;
SHOW REPLICA STATUS\\G   -- check Seconds_Behind_Source`,
    useCase: 'Sending reporting and read-heavy traffic to replicas and keeping a hot standby for failover.',
    followUp: 'How do you handle replication lag in the application? What does GTID solve?',
    hints: ['Binlog on the source, relay log on the replica.'],
  }),

  my({
    id: 'sql-mysql-vs-postgresql',
    difficulty: 'medium',
    title: 'MySQL vs PostgreSQL',
    prompt: 'What are the main differences between MySQL and PostgreSQL, and how would you choose?',
    shortAnswer: 'PostgreSQL is richer in features and standards compliance; MySQL is simpler and very widely deployed, strong for straightforward web workloads.',
    answer:
      'PostgreSQL offers richer types (arrays, jsonb, ranges, custom types), more index types (GIN, GiST, BRIN, partial and expression indexes), strong extensions, full window and CTE support historically, transactional DDL, CHECK constraints and strict standards behavior. MySQL (InnoDB) uses a clustered primary key, has simpler operations and a pluggable storage engine model, and a large ecosystem and replication tooling. Architecture differs: PostgreSQL uses a heap with MVCC that stores old versions in the table and needs VACUUM, while InnoDB keeps old versions in undo logs. Defaults differ: PostgreSQL uses Read Committed and MySQL uses Repeatable Read. MySQL has AUTO_INCREMENT and backtick quoting, PostgreSQL has sequences, identity and double quotes. Choose PostgreSQL for complex queries, analytics, geospatial or JSON heavy work, and MySQL when the team and hosting ecosystem already favors it for simple OLTP.',
    example: `-- MySQL                       -- PostgreSQL
SELECT \`order\` FROM t;         SELECT "order" FROM t;
id INT AUTO_INCREMENT          id INT GENERATED ALWAYS AS IDENTITY
INSERT IGNORE ...              INSERT ... ON CONFLICT DO NOTHING`,
    useCase: 'A product with complex reporting and geospatial queries leans toward PostgreSQL, a classic CMS hosted on shared infrastructure often uses MySQL.',
    followUp: 'How do their MVCC implementations differ? Which has transactional DDL?',
    hints: ['Think features and extensibility versus simplicity and ecosystem.'],
  }),

  my({
    id: 'sql-mysql-auto-increment',
    difficulty: 'easy',
    title: 'AUTO_INCREMENT in MySQL',
    prompt: 'How does AUTO_INCREMENT work in MySQL and what pitfalls does it have?',
    shortAnswer: 'AUTO_INCREMENT generates increasing integer ids automatically for a column that must be indexed, usually the primary key.',
    answer:
      'A table can have one AUTO_INCREMENT column and it must be indexed. If you insert NULL or omit the column, MySQL assigns the next value. LAST_INSERT_ID() returns the value generated in the current session. The counter is not rolled back with the transaction, so rolled back or failed inserts (including INSERT ... ON DUPLICATE KEY UPDATE) leave gaps; ids are unique and increasing, not gapless. In InnoDB the counter was held only in memory before MySQL 8.0 and was reset to MAX+1 on restart; since 8.0 it is persisted. Choose BIGINT UNSIGNED for large tables to avoid running out of INT range. In multi-primary setups use auto_increment_increment and auto_increment_offset to avoid collisions. TRUNCATE resets the counter.',
    example: `CREATE TABLE users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);
INSERT INTO users (name) VALUES ('Asha');
SELECT LAST_INSERT_ID();`,
    useCase: 'Simple surrogate primary keys for most OLTP tables.',
    followUp: 'Why can gaps appear? What happens when an INT auto-increment column reaches its maximum?',
    hints: ['Not gapless and not transactional.'],
  }),

  my({
    id: 'sql-mysql-utf8mb4',
    difficulty: 'medium',
    title: 'Character sets: utf8 vs utf8mb4',
    prompt: 'What is the difference between utf8 and utf8mb4 in MySQL, and what is a collation?',
    shortAnswer: 'MySQL utf8 is an alias for utf8mb3 and holds only 3-byte characters; utf8mb4 is real UTF-8 and supports all Unicode including emoji.',
    answer:
      'The character set defines how text is encoded; the collation defines comparison and sorting rules (case sensitivity, accents). MySQL legacy utf8 (utf8mb3) stores a maximum of 3 bytes per character, so emoji and some CJK characters fail or get truncated. utf8mb4 uses up to 4 bytes and is the default since MySQL 8.0 (with collation utf8mb4_0900_ai_ci). Collations ending in _ci are case-insensitive, _cs case-sensitive and _bin compare bytes, so a UNIQUE index on a _ci column treats Abc and abc as equal. Set the charset at the server, database, table and column level and in the connection (SET NAMES utf8mb4) to avoid mojibake. Index key length limits are affected because each character may need 4 bytes.',
    example: `CREATE DATABASE app CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
ALTER TABLE comments CONVERT TO CHARACTER SET utf8mb4;
SHOW VARIABLES LIKE 'character_set%';`,
    useCase: 'A chat or comments feature that must store emoji without errors like "Incorrect string value".',
    followUp: 'What does a case-insensitive collation mean for unique indexes? Why might converting an existing table be risky?',
    hints: ['utf8 in MySQL is not full UTF-8.'],
  }),

  my({
    id: 'sql-mysql-slow-query-log',
    difficulty: 'medium',
    title: 'Slow query log',
    prompt: 'How do you find and fix slow queries in MySQL using the slow query log?',
    shortAnswer: 'Enable slow_query_log with a long_query_time threshold, analyze the log (mysqldumpslow or pt-query-digest), then use EXPLAIN and indexes to fix the worst queries.',
    answer:
      'The slow query log records statements that exceed long_query_time seconds (default 10, usually lowered to about 0.5 to 1). Enable it with slow_query_log=ON and set slow_query_log_file; log_queries_not_using_indexes captures scans (can be noisy). The log shows query time, lock time, rows sent and rows examined; a large rows examined to rows sent ratio signals a missing index. Aggregate with mysqldumpslow or Percona pt-query-digest to rank queries by total time, not just single slow ones, since frequent medium-slow queries often cost more. Then run EXPLAIN (or EXPLAIN ANALYZE in 8.0.18+) on the worst, add or fix indexes, rewrite the query and re-measure. The Performance Schema and sys schema give similar statistics without logs.',
    example: `SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 1;
-- shell
pt-query-digest /var/log/mysql/slow.log | head -50`,
    useCase: 'Finding the top five queries responsible for most database load in production.',
    followUp: 'What does a high rows_examined to rows_sent ratio mean? Why rank by total time?',
    hints: ['Threshold, log, aggregate, EXPLAIN, fix.'],
  }),

  my({
    id: 'sql-mysql-partitioning',
    difficulty: 'hard',
    title: 'Table partitioning in MySQL',
    prompt: 'What is table partitioning in MySQL, what types exist and what are the trade-offs?',
    shortAnswer: 'Partitioning splits one logical table into physical pieces by a rule (RANGE, LIST, HASH, KEY) so queries can prune partitions and old data can be dropped quickly.',
    answer:
      'With partitioning the table is still one logical table, but rows are stored in separate partitions according to a partition expression: RANGE (for example by date), LIST (by discrete values), HASH and KEY (even spread). The optimizer can skip irrelevant partitions (partition pruning) when the WHERE clause uses the partition key, and maintenance such as dropping a month of old data becomes a fast ALTER TABLE ... DROP PARTITION instead of a huge DELETE. Restrictions: in InnoDB every unique key, including the primary key, must include all partition key columns, foreign keys are not supported on partitioned tables, and queries that do not filter on the partition key touch all partitions and can be slower. It is not a substitute for indexing or sharding across servers.',
    example: `CREATE TABLE logs (
  id BIGINT NOT NULL, created_at DATE NOT NULL, msg TEXT,
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE COLUMNS (created_at) (
  PARTITION p2025 VALUES LESS THAN ('2026-01-01'),
  PARTITION p2026 VALUES LESS THAN ('2027-01-01')
);
ALTER TABLE logs DROP PARTITION p2025;`,
    useCase: 'Time-series and log tables where retention means dropping the oldest partition.',
    followUp: 'Why must the primary key include the partition column? Partitioning vs sharding?',
    hints: ['Pruning needs the partition key in the WHERE clause.'],
  }),

  my({
    id: 'sql-mysql-locking-gap-locks',
    difficulty: 'hard',
    title: 'InnoDB locking and gap locks',
    prompt: 'Explain InnoDB row locks, gap locks and next-key locks, and how they cause blocking or deadlocks.',
    shortAnswer: 'InnoDB locks index records; gap locks lock the space between records and next-key locks combine both to prevent phantoms under Repeatable Read.',
    answer:
      'InnoDB takes shared (S) and exclusive (X) locks on index records, not on rows directly. A record lock locks one index entry, a gap lock locks the interval between index entries (blocking inserts into it) and a next-key lock is a record lock plus the gap before it. Under the default Repeatable Read level, locking reads (SELECT ... FOR UPDATE) and UPDATE/DELETE on a range lock next-keys, which prevents phantoms but can block unrelated inserts and cause surprising deadlocks. Without a usable index, a statement may lock many or all rows. Gap locking is disabled under Read Committed (except for foreign key and duplicate checks), which many teams use to reduce contention. Keep transactions short, use indexed predicates, and inspect with SHOW ENGINE INNODB STATUS or performance_schema.data_locks.',
    example: `-- session A (Repeatable Read), ids 10 and 20 exist
BEGIN;
SELECT * FROM t WHERE id BETWEEN 11 AND 19 FOR UPDATE;   -- gap lock on (10,20)
-- session B
INSERT INTO t (id) VALUES (15);                          -- blocks until A finishes`,
    useCase: 'Diagnosing unexpected insert blocking or deadlocks in a high-concurrency queue table and deciding to switch to Read Committed.',
    followUp: 'Why does lack of an index make locking worse? How does Read Committed change gap locking?',
    hints: ['Locks are on index entries and the gaps between them.'],
  }),
];

module.exports = { questions };
