// Concept questions for the MongoDB track.

const basics = (q) => ({ type: 'concept', topic: 'mongodb/mongo-basics', tags: ['mongodb', 'basics'], ...q });
const advanced = (q) => ({ type: 'concept', topic: 'mongodb/mongo-advanced', tags: ['mongodb', 'advanced'], ...q });

const questions = [
  basics({
    id: 'mongo-document-vs-relational',
    difficulty: 'easy',
    title: 'Document model vs relational model',
    prompt: 'How does the MongoDB document model differ from a relational database?',
    shortAnswer: 'MongoDB stores flexible JSON-like documents in collections, often with related data nested inside, instead of rows in fixed-schema tables joined by keys.',
    answer:
      'A relational database stores data in tables with a fixed schema, normalizes it across tables and combines it at query time with joins. MongoDB stores documents (BSON, similar to JSON) in collections. A document can contain nested objects and arrays, so data that is read together can be stored together, avoiding joins for common reads. Documents in a collection do not need the same fields, which makes evolving the schema easier, although you can still enforce rules with schema validation. The trade-offs: modeling is driven by access patterns instead of normal forms, data may be duplicated, and multi-document relationships and transactions need more thought. Terms map roughly as table to collection, row to document, column to field.',
    example: '{\n  _id: ObjectId("..."),\n  name: "Asha",\n  address: { city: "Pune", pin: "411001" },\n  orders: [ { sku: "A1", qty: 2 }, { sku: "B7", qty: 1 } ]\n}',
    useCase: 'A product catalog where each product has different attributes (a shirt has size, a laptop has RAM) fits one collection without sparse columns.',
    followUp: 'Does schemaless mean no schema? How would you enforce structure in MongoDB?',
    hints: ['Data accessed together is stored together.'],
  }),

  basics({
    id: 'mongo-bson-objectid',
    difficulty: 'easy',
    title: 'BSON and the _id / ObjectId',
    prompt: 'What is BSON, and what is the _id field and ObjectId in MongoDB?',
    shortAnswer: 'BSON is the binary JSON-like format MongoDB uses with extra types. Every document has a unique _id, which defaults to a 12-byte ObjectId.',
    answer:
      'BSON (Binary JSON) is the storage and wire format. It adds types JSON lacks, such as Date, ObjectId, Decimal128, Int32, Int64 and binary data, and is efficient to traverse. Every document must have a unique _id field, which is the primary key and is automatically indexed. If you do not provide one, the driver generates an ObjectId: 12 bytes made of a 4-byte timestamp, a 5-byte random value per process and a 3-byte incrementing counter. This makes ids roughly time-ordered and generatable on the client without coordination. ObjectId is not a string: when comparing or querying you must convert a string id to an ObjectId. You may also use your own _id values such as a UUID or a natural key.',
    example: 'const id = new ObjectId();\nid.getTimestamp();                      // creation time\ndb.users.findOne({ _id: new ObjectId("65f1c0a2e4b0a1b2c3d4e5f6") });',
    useCase: 'Sorting by _id gives an approximate creation order without a separate createdAt index.',
    followUp: 'Why does finding by a string id sometimes return nothing? Can _id be changed after insert?',
    hints: ['Timestamp, random value, counter.'],
  }),

  basics({
    id: 'mongo-crud-update-operators',
    difficulty: 'easy',
    title: 'CRUD and update operators',
    prompt: 'Explain the MongoDB CRUD methods and the update operators $set, $inc and $push.',
    shortAnswer: 'insertOne/Many, find, updateOne/Many, deleteOne/Many. Update operators change fields atomically: $set sets values, $inc increments, $push appends to arrays.',
    answer:
      'Create uses insertOne and insertMany. Read uses find and findOne. Update uses updateOne, updateMany, replaceOne and findOneAndUpdate. Delete uses deleteOne and deleteMany. Updates take a filter and an update document made of operators. $set sets or adds fields without touching others, $unset removes them, $inc adds a number (negative to subtract), $push appends to an array ($addToSet appends only if missing, $pull removes matching items), and $setOnInsert applies only on an upsert. Single-document updates are atomic, so $inc is safe under concurrency, unlike reading, adding in code and saving. Passing a plain document without operators to updateOne is an error; replaceOne replaces the whole document. The option upsert: true inserts if nothing matches.',
    example: 'db.users.updateOne(\n  { _id: userId },\n  { $set: { name: "Asha" }, $inc: { logins: 1 }, $push: { tags: "pro" } }\n);',
    useCase: 'Incrementing a like counter with $inc stays correct even when many users click at once.',
    followUp: 'Why is $inc better than read-modify-write? What does upsert do?',
    hints: ['Operators start with a dollar sign and modify only the named fields.'],
  }),

  basics({
    id: 'mongo-query-operators',
    difficulty: 'easy',
    title: 'Query operators',
    prompt: 'What are common MongoDB query operators such as $in, $gt and $or?',
    shortAnswer: 'Comparison ($eq, $gt, $gte, $lt, $lte, $ne, $in, $nin), logical ($and, $or, $not, $nor) and element or array operators ($exists, $elemMatch).',
    answer:
      'A filter document lists conditions, and several fields are combined with an implicit AND. Comparison operators include $eq, $ne, $gt, $gte, $lt, $lte, $in (value is in a list) and $nin. Logical operators are $and, $or, $nor and $not. $exists tests whether a field is present. For arrays, a plain value matches if any element equals it, $all requires all listed values, $size matches the length, and $elemMatch requires one array element to satisfy several conditions together. $regex does pattern matching, but unanchored regex cannot use an index efficiently. Dot notation reaches into nested fields, for example "address.city". Always use the same field type as stored, because 5 and "5" do not match.',
    example: 'db.products.find({\n  category: { $in: ["book", "toy"] },\n  price: { $gt: 100, $lte: 500 },\n  $or: [ { stock: { $gt: 0 } }, { preorder: true } ]\n});',
    useCase: 'A shop filter screen translates selected categories and a price range directly into one query.',
    followUp: 'What is the difference between $elemMatch and separate array conditions? Why can regex queries be slow?',
    hints: ['Multiple fields in one filter are ANDed.'],
  }),

  basics({
    id: 'mongo-find-vs-aggregate',
    difficulty: 'medium',
    title: 'find vs aggregate',
    prompt: 'When do you use find and when do you use aggregate?',
    shortAnswer: 'find retrieves documents matching a filter with simple projection, sort and limit. aggregate runs a multi-stage pipeline for grouping, joins and computed results.',
    answer:
      'find is for retrieving documents that match a filter, optionally with projection, sort, skip and limit. It returns the stored documents or subsets of fields. aggregate processes documents through pipeline stages, where each stage transforms the stream: $match filters, $group computes totals and averages, $project and $addFields reshape, $lookup joins, $unwind flattens arrays, $sort and $limit order and cut. Use aggregate whenever you need counts per group, sums, reports, joins, or derived fields. Use find for plain lookups because it is simpler. Both can use indexes, notably a leading $match or $sort in a pipeline. Put $match early to reduce the documents later stages must process.',
    example: 'db.orders.find({ status: "paid" });\n\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: "$userId", total: { $sum: "$amount" } } },\n  { $sort: { total: -1 } }\n]);',
    useCase: 'A dashboard shows revenue per customer, which needs $group, while the order list page uses a simple find.',
    followUp: 'Why place $match first in a pipeline? Can aggregate do everything find does?',
    hints: ['find returns documents, aggregate returns computed results.'],
  }),

  basics({
    id: 'mongo-projection-sort-limit',
    difficulty: 'easy',
    title: 'Projection, sort, limit and skip',
    prompt: 'How do projection, sort, limit and skip work in a MongoDB query, and what are the pagination concerns?',
    shortAnswer: 'Projection chooses returned fields, sort orders results, limit caps the count and skip offsets. Skip gets slow for deep pages, so range-based pagination is preferred.',
    answer:
      'Projection is the second argument of find and decides which fields come back: 1 includes, 0 excludes, and you cannot mix inclusion and exclusion except for _id. Returning fewer fields saves bandwidth and can allow a covered query served entirely from an index. sort takes fields with 1 ascending or -1 descending. limit caps the number of documents and skip skips a number first. Sorting without a supporting index happens in memory and is limited to 100 MB per sort unless allowDiskUse is set. skip(n) still walks over n entries, so deep offset pagination gets slower. Keyset pagination is better: sort by an indexed field and ask for documents after the last seen value, with _id as a tiebreaker for uniqueness.',
    example: 'db.posts.find({ published: true }, { title: 1, createdAt: 1 })\n  .sort({ createdAt: -1, _id: -1 })\n  .limit(20);\n\n// next page\ndb.posts.find({ createdAt: { $lt: lastCreatedAt } }).sort({ createdAt: -1 }).limit(20);',
    useCase: 'An infinite scroll feed uses keyset pagination so page 500 is as fast as page 1.',
    followUp: 'Why is skip slow with large offsets? What is a covered query?',
    hints: ['Sort fields should be indexed.'],
  }),

  basics({
    id: 'mongo-mongoose-basics',
    difficulty: 'easy',
    title: 'Mongoose basics and schemas',
    prompt: 'What is Mongoose and what does a schema give you?',
    shortAnswer: 'Mongoose is a Node.js ODM that adds schemas, validation, models, middleware and a query builder on top of the MongoDB driver.',
    answer:
      'MongoDB itself does not require a schema, but applications usually want structure. Mongoose lets you define a Schema with field types, defaults, required flags, min and max, enums, custom validators and indexes, then compile it into a Model that has methods like create, find, findById and updateOne. It also provides middleware (pre and post hooks such as hashing a password before save), virtuals, instance and static methods, population (a client-side style of join using ref) and timestamps option for createdAt and updatedAt. Validation runs on save and create, but not by default on update queries unless runValidators is set. Use lean() to return plain objects for faster read-only queries, and remember Mongoose queries are lazy until awaited or executed.',
    example: 'const userSchema = new mongoose.Schema({\n  email: { type: String, required: true, unique: true, lowercase: true },\n  age: { type: Number, min: 13 },\n  role: { type: String, enum: ["user", "admin"], default: "user" },\n}, { timestamps: true });\nconst User = mongoose.model("User", userSchema);\nawait User.create({ email: "A@x.com" });',
    useCase: 'A REST API validates and normalizes user data at the model level so every code path gets the same rules.',
    followUp: 'Does the unique option validate? What does lean() do? How does populate differ from $lookup?',
    hints: ['The schema lives in your application, not in the database.'],
  }),

  basics({
    id: 'mongo-when-to-choose',
    difficulty: 'medium',
    title: 'When to choose MongoDB',
    prompt: 'When is MongoDB a good choice, and when would you choose a relational database instead?',
    shortAnswer: 'Choose MongoDB for flexible or evolving data, nested documents and horizontal scale. Choose SQL for heavily relational data and complex multi-table transactions.',
    answer:
      'MongoDB fits when the data is naturally document-shaped (profiles, catalogs, content, events), when the schema changes often, when reads fetch an entity with its nested data in one call, and when you expect to scale horizontally with sharding. It has rich indexing, aggregation, geospatial and text features, and replica sets for high availability. A relational database fits better when data has many relationships queried in ad hoc ways with joins, when strict integrity such as foreign keys and constraints is central, when you rely on complex multi-row transactions (finance, inventory), or when the team needs mature SQL reporting tools. MongoDB does support multi-document ACID transactions, but they cost performance and are best used sparingly. The choice should come from access patterns and consistency needs, not fashion.',
    example: 'Good fit: product catalog, CMS, user profiles, IoT events, activity feeds.\nWeaker fit: double-entry accounting with many cross-table constraints and joins.',
    useCase: 'A startup building a content app with changing fields picks MongoDB for speed of iteration, while a bank ledger stays on PostgreSQL.',
    followUp: 'Can MongoDB do transactions and joins? What would make you migrate away from it?',
    hints: ['Start from access patterns and consistency needs.'],
  }),

  advanced({
    id: 'mongo-aggregation-stages',
    difficulty: 'medium',
    title: 'Aggregation pipeline stages',
    prompt: 'Explain the aggregation pipeline and its most important stages.',
    shortAnswer: 'A pipeline passes documents through ordered stages like $match, $group, $project, $sort, $limit, $unwind, $lookup and $facet, each transforming the output of the previous one.',
    answer:
      'The aggregation pipeline is an array of stages. $match filters documents, $group buckets them by a key and applies accumulators such as $sum, $avg, $min, $max, $push and $addToSet. $project and $addFields choose or compute fields, $set and $unset are aliases for common cases. $unwind turns each array element into its own document. $lookup joins another collection. $sort, $limit and $skip order and slice. $facet runs several sub-pipelines on the same input, $bucket groups into ranges, and $merge or $out write results to a collection. For performance, put $match and $sort first so they can use indexes, filter and project early to shrink documents, and remember each stage has a 100 MB memory limit unless allowDiskUse is enabled. The optimizer may reorder some stages.',
    example: 'db.orders.aggregate([\n  { $match: { status: "paid", createdAt: { $gte: ISODate("2026-01-01") } } },\n  { $unwind: "$items" },\n  { $group: { _id: "$items.sku", qty: { $sum: "$items.qty" } } },\n  { $sort: { qty: -1 } },\n  { $limit: 5 }\n]);',
    useCase: 'A report that lists the five best-selling products of the year.',
    followUp: 'Why should $match come first? What does $unwind do to documents with empty arrays?',
    hints: ['Each stage receives the output of the previous stage.'],
  }),

  advanced({
    id: 'mongo-indexes-esr',
    difficulty: 'hard',
    title: 'Indexes and the compound index ESR rule',
    prompt: 'How do indexes work in MongoDB and what is the ESR rule for compound indexes?',
    shortAnswer: 'Indexes are B-tree structures that avoid collection scans. For compound indexes order fields as Equality, Sort, then Range.',
    answer:
      'Without an index MongoDB performs a collection scan, reading every document. An index stores sorted key values with pointers to documents, making filters and sorts fast at the cost of extra storage and slower writes, so index only what queries need. Types include single field, compound, multikey (arrays), text, geospatial, hashed, TTL, partial, sparse and unique. A compound index supports queries on a left prefix of its fields. The ESR guideline orders keys as Equality fields first, then the Sort fields, then Range fields. Equality narrows to an exact portion, sort keys following it allow the index to return results already ordered without an in-memory sort, and range fields last avoid breaking sort order. Also consider covered queries, where projected fields are all in the index.',
    example: '// query: status = "paid", sort by createdAt desc, amount > 100\ndb.orders.createIndex({ status: 1, createdAt: -1, amount: 1 });\ndb.orders.find({ status: "paid", amount: { $gt: 100 } }).sort({ createdAt: -1 });',
    useCase: 'A slow orders list that scans a million documents becomes instant after adding the right compound index.',
    followUp: 'What is a left-prefix of a compound index? Why do too many indexes hurt writes?',
    hints: ['Equality, Sort, Range.'],
  }),

  advanced({
    id: 'mongo-explain',
    difficulty: 'medium',
    title: 'Using explain to analyze queries',
    prompt: 'How do you use explain to diagnose a slow query in MongoDB?',
    shortAnswer: 'Run explain("executionStats") and compare docsExamined and keysExamined with nReturned; look for COLLSCAN versus IXSCAN and an in-memory SORT.',
    answer:
      'explain shows how the query planner executes a query. Use cursor.explain("executionStats") to also run it and get real numbers. In winningPlan, a COLLSCAN stage means no usable index was found, while IXSCAN followed by FETCH means an index was used. A separate SORT stage means an in-memory sort that an index could avoid. Key metrics are totalKeysExamined, totalDocsExamined, nReturned and executionTimeMillis. A healthy query has examined counts close to nReturned; a very large ratio means the index is not selective or the query is not well supported. A covered query shows a zero docs examined with a projection-only IXSCAN. Based on this you add or reorder an index, then explain again. The profiler and slow query log help find which queries to explain.',
    example: 'db.orders.find({ status: "paid" }).sort({ createdAt: -1 }).explain("executionStats");\n// check: stage IXSCAN, totalDocsExamined close to nReturned, no SORT stage',
    useCase: 'After a release the order list slows down; explain shows COLLSCAN because a new filter field has no index.',
    followUp: 'What does a high docsExamined to nReturned ratio tell you? How do you find slow queries in production?',
    hints: ['COLLSCAN is usually the red flag.'],
  }),

  advanced({
    id: 'mongo-embed-vs-reference',
    difficulty: 'medium',
    title: 'Embedding vs referencing',
    prompt: 'How do you decide between embedding documents and referencing them in MongoDB?',
    shortAnswer: 'Embed data that is read together, owned by the parent and bounded in size. Reference data that is shared, large, unbounded or updated independently.',
    answer:
      'Embedding stores related data inside the parent document, giving one read, atomic updates of the whole thing and no join. It suits one-to-few relationships, such as an address or order line items, where the child has no life outside the parent. Referencing stores the _id of another document and requires a second query or $lookup, but suits one-to-many with large or unbounded children (comments on a viral post), many-to-many relationships, and data that is accessed or updated on its own or shared by many parents. Constraints: a document is limited to 16 MB, and unbounded arrays that keep growing hurt performance. Embedding duplicates data, so decide what can be stale; for example copy the product name and price into an order as a snapshot on purpose. Let access patterns decide.',
    example: '// embed: order items belong to the order\n{ _id: 1, userId: 7, items: [ { sku: "A1", qty: 2, price: 499 } ] }\n// reference: posts and comments (unbounded)\n{ _id: 10, postId: 1, text: "Nice", author: 7 }',
    useCase: 'A blog stores post tags embedded, but keeps comments in their own collection with a postId reference and an index on it.',
    followUp: 'Why is an unbounded array a design smell? What is the 16 MB limit?',
    hints: ['Is the child read with the parent, and is it bounded?'],
  }),

  advanced({
    id: 'mongo-lookup',
    difficulty: 'medium',
    title: '$lookup joins',
    prompt: 'How does $lookup work and what are its limitations?',
    shortAnswer: '$lookup is an aggregation stage that does a left outer join with another collection and adds the matches as an array field.',
    answer:
      'The basic form specifies from (the other collection), localField, foreignField and as (output array). For each input document it finds the matching foreign documents and attaches them as an array, which is empty if nothing matches. A pipeline form with let and pipeline allows complex conditions and filtering inside the joined collection. Typically followed by $unwind to flatten a one-to-one match. Limitations: it is not as optimized as relational joins, performance depends on an index on the foreign field, and sharded collections as the from side have restrictions in older versions. If a query needs many lookups on a hot path, that suggests the data should be embedded or denormalized instead. Mongoose populate does similar work in application code with extra queries.',
    example: 'db.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },\n  { $unwind: "$user" },\n  { $project: { amount: 1, "user.name": 1 } }\n]);',
    useCase: 'An admin report lists orders together with customer names without storing the name in every order.',
    followUp: 'What index makes $lookup fast? When should you denormalize instead?',
    hints: ['Left outer join, result is always an array.'],
  }),

  advanced({
    id: 'mongo-transactions-replica-sets',
    difficulty: 'hard',
    title: 'Transactions and replica sets',
    prompt: 'What is a replica set and how do multi-document transactions work in MongoDB?',
    shortAnswer: 'A replica set is a group of nodes with one primary and secondaries holding copies for high availability. Transactions give ACID across multiple documents and require a replica set.',
    answer:
      'A replica set has one primary that takes writes and secondaries that replicate its oplog. If the primary fails, the members hold an election and a secondary becomes primary, giving automatic failover. Read preference controls whether reads may go to secondaries (which may be slightly stale), and write concern such as w: "majority" decides how many nodes must acknowledge a write, trading latency for durability. Single-document operations are always atomic, which is why good modeling often avoids transactions. Multi-document ACID transactions (since 4.0 on replica sets, 4.2 on sharded clusters) let you update several documents or collections all-or-nothing using a session. They need a replica set even locally, have time and size limits, hold locks and reduce throughput, and should be short with retry logic for transient errors.',
    example: 'const session = client.startSession();\nawait session.withTransaction(async () => {\n  await accounts.updateOne({ _id: a }, { $inc: { bal: -100 } }, { session });\n  await accounts.updateOne({ _id: b }, { $inc: { bal: 100 } }, { session });\n});',
    useCase: 'Transferring money between two accounts must either update both balances or neither.',
    followUp: 'Why do transactions need a replica set? What does write concern majority guarantee?',
    hints: ['Single-document writes are already atomic.'],
  }),

  advanced({
    id: 'mongo-sharding',
    difficulty: 'hard',
    title: 'Sharding',
    prompt: 'What is sharding in MongoDB and how do you choose a shard key?',
    shortAnswer: 'Sharding splits a collection across multiple shards by a shard key to scale storage and throughput horizontally. A good key has high cardinality and spreads writes evenly.',
    answer:
      'When one server cannot hold the data or handle the load, a sharded cluster distributes a collection across shards (each is itself a replica set). A mongos router sends queries to the right shard, config servers hold metadata, and a balancer moves chunks between shards. The shard key decides placement. A good key has high cardinality, even distribution and matches common query filters so most queries target one shard instead of scatter-gather across all. A monotonically increasing key such as a timestamp or ObjectId sends all inserts to one shard (a hot shard), so use a hashed key or a compound key. Ranged sharding supports range queries, hashed sharding spreads evenly. Resharding is possible in newer versions, but choosing well up front matters. Do not shard before it is needed, since it adds operational complexity.',
    example: 'sh.shardCollection("shop.orders", { userId: "hashed" });\n// queries that include userId go to a single shard',
    useCase: 'A multi-tenant application with billions of events shards by tenantId and a hashed suffix to avoid one huge tenant overloading a shard.',
    followUp: 'Why is a timestamp a poor shard key? What is a scatter-gather query?',
    hints: ['Cardinality, frequency, and monotonic change.'],
  }),

  advanced({
    id: 'mongo-schema-design-patterns',
    difficulty: 'hard',
    title: 'Schema design patterns',
    prompt: 'Name some common MongoDB schema design patterns and the problems they solve.',
    shortAnswer: 'Examples: subset, bucket, computed, extended reference, outlier and schema versioning. They optimize for read patterns, document size and write cost.',
    answer:
      'The subset pattern keeps only the most used part of a large related set in the main document, such as the 10 latest reviews, with the rest in another collection, so the working set stays small. The bucket pattern groups many small time-series or event records into one document per time window, reducing document count and index size (native time series collections now handle much of this). The computed pattern precomputes values such as totals or counters at write time or in a scheduled job instead of aggregating on every read. The extended reference pattern copies a few frequently needed fields from a referenced document (for example the author name) to avoid lookups. The outlier pattern handles the rare huge document separately. The schema versioning pattern adds a schemaVersion field so old and new document shapes can coexist during a migration. Use them where access patterns justify the added duplication.',
    example: '// extended reference: the order stores a snapshot of the customer fields it needs\n{ _id: 1, customer: { _id: 7, name: "Asha" }, total: 998 }\n// computed: keep a running total\ndb.posts.updateOne({ _id }, { $inc: { commentCount: 1 } });',
    useCase: 'A product page shows the average rating from a stored computed field instead of aggregating thousands of reviews on each view.',
    followUp: 'What is the cost of duplicating data in the extended reference pattern? When would you use native time series collections?',
    hints: ['Model for the read pattern that matters most.'],
  }),
];

module.exports = { questions };
