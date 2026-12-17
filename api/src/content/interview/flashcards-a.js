// Interview answers for flashcards (web and APIs, databases, JavaScript and frontend), part A.
exports.interview = {
  'fc-rest': {
    say: 'REST stands for Representational State Transfer. It is a style for building APIs where each thing is a resource with a URL, you act on it with HTTP methods like GET and POST, and the server stays stateless.',
    hinglish: 'REST ka full form Representational State Transfer hai. Simple bhasha mein: API banane ka ek tarika jahan har cheez ka apna URL hota hai aur hum GET, POST, PUT, DELETE jaise standard actions se usse chalate hain. Server har request ko alag se dekhta hai, pichli request yaad nahi rakhta.',
  },
  'fc-api': {
    say: 'API stands for Application Programming Interface. It is a set of rules that lets one piece of software talk to another without knowing how the other works inside. For example, my React app calls a backend API to fetch transactions.',
    hinglish: 'API ka full form Application Programming Interface hai. Socho restaurant mein waiter ho: tum kitchen ke andar nahi jaate, bas waiter ko order dete ho aur khana mil jata hai. API wahi waiter hai. Ek software dusre software se baat karta hai, bina uske andar ka code jaane. Frontend backend se data isi tarah mangta hai.',
  },
  'fc-http': {
    say: 'HTTP stands for HyperText Transfer Protocol. It is the request and response protocol browsers and servers use: the client sends a method, URL, headers and maybe a body, and the server replies with a status code and a body.',
    hinglish: 'HTTP ka full form HyperText Transfer Protocol hai. Ye ek baatcheet ka rule hai browser aur server ke beech. Jaise tum dukaan par jaake saaman maangte ho (request) aur dukaandaar jawab deta hai (response). Request mein method, URL aur headers hote hain, aur response mein status code jaise 200 ya 404 aata hai.',
  },
  'fc-https': {
    say: 'HTTPS stands for HyperText Transfer Protocol Secure. It is simply HTTP running over TLS, so the data between browser and server is encrypted and the server is verified by a certificate.',
    hinglish: 'HTTPS ka full form HyperText Transfer Protocol Secure hai. HTTP ek khula postcard jaisa hai jise raste mein koi bhi padh sakta hai. HTTPS usse sealed lifafe mein daal deta hai, TLS encryption ke saath. Saath mein certificate se pata chalta hai ki server asli hai. Isliye login aur payment hamesha HTTPS par hone chahiye.',
  },
  'fc-url': {
    say: 'URL stands for Uniform Resource Locator. It is the address of a resource that also tells you how to reach it: the protocol, host, path and query. For example, https://example.com/api/users?page=2.',
    hinglish: 'URL ka full form Uniform Resource Locator hai. Ye ek ghar ke pate jaisa hai: kaise pahunchna hai (https), kis shehar mein (example.com), kis gali mein (/api/users), aur kya chahiye (?page=2). Browser is address ko padh kar sahi server tak pahunchta hai aur sahi cheez maangta hai.',
  },
  'fc-uri': {
    say: 'URI stands for Uniform Resource Identifier. It is a string that identifies a resource. Every URL is a URI, but a URI does not have to say where to find the resource, for example a URN like urn:isbn:9780141036144.',
    hinglish: 'URI ka full form Uniform Resource Identifier hai. URI ek naam ya pehchaan hai, jaise tumhara Aadhaar number. URL us pehchaan ke saath pata bhi batata hai ki kahan milega. Yaani har URL ek URI hai, par har URI URL nahi hota. Jaise kitab ka ISBN pehchaan hai, par kahan rakhi hai ye nahi batata.',
  },
  'fc-json': {
    say: 'JSON stands for JavaScript Object Notation. It is a lightweight text format for data made of objects, arrays, strings, numbers, booleans and null. It is the most common format for API requests and responses.',
    hinglish: 'JSON ka full form JavaScript Object Notation hai. Ye data ko text mein likhne ka simple tarika hai, key aur value ke jodon mein, jaise {"id": 1, "name": "Omkar"}. Isse insaan bhi padh leta hai aur machine bhi. Isliye frontend aur backend ke beech data bhejne ke liye sabse zyada yahi use hota hai.',
  },
  'fc-xml': {
    say: 'XML stands for eXtensible Markup Language. It is a tag-based text format for structured data. It is older and more verbose than JSON, but it is still used in SOAP, RSS and some enterprise systems.',
    hinglish: 'XML ka full form eXtensible Markup Language hai. Isme data ko tags ke andar likhte hain, jaise <user><id>1</id></user>, bilkul HTML jaisa. JSON se lamba aur bhaari hota hai, isliye aajkal kam use hota hai. Par purane enterprise systems, SOAP aur RSS feeds mein abhi bhi milta hai.',
  },
  'fc-crud': {
    say: 'CRUD stands for Create, Read, Update, Delete. These are the four basic operations on stored data. They map to HTTP POST, GET, PUT or PATCH and DELETE, and to SQL INSERT, SELECT, UPDATE and DELETE.',
    hinglish: 'CRUD ka matlab Create, Read, Update, Delete hai. Socho ek notes app: naya note banana, purane note padhna, usse edit karna aur hata dena. Ye chaar kaam har app mein hote hain. HTTP mein ye POST, GET, PUT/PATCH, DELETE se hote hain aur SQL mein INSERT, SELECT, UPDATE, DELETE se.',
  },
  'fc-cdn': {
    say: 'CDN stands for Content Delivery Network. It is a network of servers around the world that keeps copies of your static files, like images, JS and CSS, close to users, so pages load faster.',
    hinglish: 'CDN ka full form Content Delivery Network hai. Socho ek company ka godown sirf Mumbai mein ho, to Delhi wale ko saaman der se milega. Agar har shehar mein chhota godown ho, to jaldi milega. CDN yahi karta hai: tumhari images, JS aur CSS ki copies duniya bhar ke servers par rakhta hai, user ke paas wale se serve karta hai.',
  },
  'fc-dns': {
    say: 'DNS stands for Domain Name System. It is the internet phone book that turns a domain name into an IP address, so for example google.com becomes an IP and the browser knows where to connect.',
    hinglish: 'DNS ka full form Domain Name System hai. Tum phone mein naam se contact dhundhte ho, number apne aap mil jata hai. DNS bhi aisa hi hai: tum google.com likhte ho, aur DNS uska IP address bata deta hai. Computers ko IP chahiye hota hai, humein naam yaad rakhna aasan lagta hai, isliye ye zaroori hai.',
  },
  'fc-tcp': {
    say: 'TCP stands for Transmission Control Protocol. It is a reliable transport protocol that sets up a connection, delivers data in order and resends lost pieces. HTTP normally runs on top of it.',
    hinglish: 'TCP ka full form Transmission Control Protocol hai. Ye registered post jaisa hai: pehle receiver se confirm karta hai, phir packets order mein bhejta hai, aur koi packet kho jaye to dobara bhejta hai. Isliye file download ya webpage mein data corrupt nahi hota. Thoda slow hota hai, par bharosemand hai.',
  },
  'fc-udp': {
    say: 'UDP stands for User Datagram Protocol. It is a fast, connectionless transport protocol with no delivery guarantee, so it is good when speed matters more than perfection, like live video calls and online games.',
    hinglish: 'UDP ka full form User Datagram Protocol hai. Ye aise hai jaise tum chhat se pamphlet fenko: koi confirmation nahi, koi order nahi, bas tez. Kuch packets kho jayein to koi dobara nahi bhejta. Video call ya game mein ek frame ka chhoot jana chalta hai, par delay nahi chalta, isliye wahan UDP use hota hai.',
  },
  'fc-ip': {
    say: 'IP stands for Internet Protocol. It is the system of addresses and routing that moves packets between machines on a network. For example, 192.168.1.10 is an IPv4 address.',
    hinglish: 'IP ka full form Internet Protocol hai. Har device ko network par ek address milta hai, ghar ke pate jaisa, jaise 192.168.1.10. IP ka kaam hai packets ko is address ke hisaab se sahi machine tak pahunchana. Raaste ko routing kehte hain. Safe aur ordered delivery ka kaam upar TCP karta hai.',
  },
  'fc-tls': {
    say: 'TLS stands for Transport Layer Security. It is the protocol that encrypts traffic between client and server. It replaced SSL and is what makes HTTPS secure, and a TLS handshake happens before the first request.',
    hinglish: 'TLS ka full form Transport Layer Security hai. Ye client aur server ke beech ke data ko lock kar deta hai, taaki beech mein koi padh na sake. Pehle handshake hota hai jisme dono encryption ki chaabi par agree karte hain. Ye purane SSL ki jagah aaya aur HTTPS ko secure banata hai.',
  },
  'fc-sse': {
    say: 'SSE stands for Server-Sent Events. It is a one-way channel where the server keeps an HTTP connection open and pushes updates to the browser as they happen, for example streaming an AI answer token by token.',
    hinglish: 'SSE ka full form Server-Sent Events hai. Ye radio jaisa hai: browser ek baar connection khol deta hai, aur server jab chahe updates bhejta rehta hai. Browser sirf sunta hai, wapas nahi bhejta, yaani one-way. ChatGPT jaisa jawab token by token screen par aata hai, wahan ye kaam aata hai.',
  },
  'fc-rpc': {
    say: 'RPC stands for Remote Procedure Call. It means calling a function that actually runs on another machine as if it were a local function, for example client.getUser(42) which sends a network request underneath.',
    hinglish: 'RPC ka full form Remote Procedure Call hai. Matlab function tumhare code mein local jaisa dikhta hai, par chalta dusri machine par hai. Jaise tum client.getUser(42) likhte ho, aur andar se network request jaati hai aur result wapas aata hai. Phone par kisi se kaam karwane jaisa: tum bas bolte ho, kaam wahan hota hai.',
  },
  'fc-grpc': {
    say: 'gRPC stands for gRPC Remote Procedure Calls, a recursive name. It is a high-performance RPC framework from Google that uses HTTP/2 and Protocol Buffers instead of JSON, and it is popular for service-to-service calls.',
    hinglish: 'gRPC ka matlab gRPC Remote Procedure Calls hai, naam khud mein recursive hai. Ye Google ka RPC framework hai jo HTTP/2 aur Protocol Buffers use karta hai, JSON nahi. Data chhota aur binary hota hai, isliye tez chalta hai. Microservices ek dusre ko call karte hain to aksar gRPC use karte hain.',
  },
  'fc-soap': {
    say: 'SOAP is commonly expanded as Simple Object Access Protocol. It is an older XML-based protocol for web services with strict contracts, and it is heavier than REST. Some banking and government systems still expose SOAP APIs.',
    hinglish: 'SOAP ko aam taur par Simple Object Access Protocol kehte hain. Ye purana protocol hai jisme har message XML mein hota hai aur rules bahut strict hote hain, ek sarkari form jaisa. Isliye REST se bhaari hai. Naye projects mein kam dikhta hai, par kuch bank aur government systems mein abhi bhi chalta hai.',
  },
  'fc-hateoas': {
    say: 'HATEOAS stands for Hypermedia As The Engine Of Application State. It is a REST idea where each response includes links telling the client what it can do next, for example a cancel link on an order that can still be cancelled.',
    hinglish: 'HATEOAS ka full form Hypermedia As The Engine Of Application State hai. Ye website jaisa hai: page par links hote hain jo batate hain ki aage kahan ja sakte ho. API response mein bhi aise links aate hain. Jaise order abhi cancel ho sakta hai to response mein "cancel" ka link hoga. Client ko URLs hard-code nahi karne padte.',
  },
  'fc-mime': {
    say: 'MIME stands for Multipurpose Internet Mail Extensions. These are labels like application/json or image/png that say what kind of data a body contains, and they go in the Content-Type header.',
    hinglish: 'MIME ka full form Multipurpose Internet Mail Extensions hai. Ye ek label hai jo batata hai ki andar kis type ka data hai, jaise parcel par "fragile" ya "documents" likha hota hai. application/json ya image/png jaise labels Content-Type header mein jaate hain, taaki browser ya server samjhe ki data ko kaise padhna hai.',
  },
  'fc-sql': {
    say: 'SQL stands for Structured Query Language. It is the standard language for reading and changing data in relational databases, for example SELECT name FROM users WHERE id = 1.',
    hinglish: 'SQL ka full form Structured Query Language hai. Ye database se baat karne ki bhasha hai. Jaise Excel mein filter lagake rows dekhte ho, wahi kaam SQL likh ke karte ho: SELECT name FROM users WHERE id = 1. Isse data padh sakte ho, daal sakte ho, badal sakte ho aur hata sakte ho.',
  },
  'fc-nosql': {
    say: 'NoSQL stands for Not Only SQL. It is a family of databases that are not tables and rows, such as document, key-value, graph or wide-column stores. They are often chosen for flexible data shapes and easy horizontal scaling, like MongoDB and Redis.',
    hinglish: 'NoSQL ka matlab Not Only SQL hai. SQL database ek fixed Excel sheet jaisa hai, NoSQL mein data alag shape mein rakh sakte ho: documents (MongoDB), key-value (Redis), graph. Schema flexible hota hai aur zyada machines par phailana aasan hota hai. Jab data ka shape badalta rehta ho, tab ye kaam aata hai.',
  },
  'fc-dbms': {
    say: 'DBMS stands for Database Management System. It is software that stores, organises and gives access to data, and it also handles users, security and crash recovery. PostgreSQL, MySQL and MongoDB are examples.',
    hinglish: 'DBMS ka full form Database Management System hai. Ye library ke librarian jaisa hai: kitabein (data) rakhta hai, dhundh ke deta hai, kaun kya le sakta hai ye control karta hai, aur kuch kharab ho jaye to sambhal leta hai. PostgreSQL, MySQL aur MongoDB sab DBMS hain.',
  },
  'fc-rdbms': {
    say: 'RDBMS stands for Relational Database Management System. It is a DBMS that stores data in related tables and uses SQL to query it, for example PostgreSQL and MySQL.',
    hinglish: 'RDBMS ka full form Relational Database Management System hai. Isme data tables mein hota hai, rows aur columns ke saath, aur tables ek dusre se keys ke zariye jude hote hain. Jaise users table aur orders table. Isse query karne ke liye SQL use hoti hai. PostgreSQL aur MySQL iske examples hain.',
  },
  'fc-acid': {
    say: 'ACID stands for Atomicity, Consistency, Isolation, Durability. These are the four guarantees of a reliable transaction: all or nothing, data rules always hold, parallel transactions do not disturb each other, and committed data survives a crash. A money transfer is the classic example.',
    hinglish: 'ACID ka matlab Atomicity, Consistency, Isolation, Durability hai. Bank transfer socho: paise ek account se kate to dusre mein jud kar hi rahenge, ya dono nahi honge (Atomicity). Rules nahi tootenge (Consistency). Do transfers ek dusre ko disturb nahi karenge (Isolation). Commit ke baad crash ho jaye tab bhi data bachega (Durability).',
  },
  'fc-orm': {
    say: 'ORM stands for Object-Relational Mapping. It is a tool that lets you work with database rows as objects in your code instead of writing raw SQL. Prisma, Sequelize and TypeORM are common examples.',
    hinglish: 'ORM ka full form Object-Relational Mapping hai. Ye translator jaisa hai: tum code mein objects ke saath kaam karte ho, aur ORM unhe SQL mein badal ke database ko bhej deta hai. Isse har baar raw SQL nahi likhni padti. Prisma, Sequelize aur TypeORM iske examples hain.',
  },
  'fc-odm': {
    say: 'ODM stands for Object Document Mapper. It is like an ORM but for document databases such as MongoDB. For example, Mongoose maps MongoDB documents to JavaScript objects.',
    hinglish: 'ODM ka full form Object Document Mapper hai. ORM SQL tables ke liye hota hai, ODM document databases jaise MongoDB ke liye. Ye database ke documents ko tumhare code ke objects se jodta hai, aur saath mein schema aur validation bhi deta hai. Mongoose iska sabse famous example hai.',
  },
  'fc-ddl': {
    say: 'DDL stands for Data Definition Language. It is the group of SQL commands that define the structure of the database, such as CREATE TABLE, ALTER TABLE and DROP TABLE.',
    hinglish: 'DDL ka full form Data Definition Language hai. Ye wo SQL commands hain jo database ka dhaancha banate hain, data nahi. Ghar banane jaisa: kitne kamre, kaisi deewarein. CREATE TABLE, ALTER TABLE aur DROP TABLE iske examples hain. Table ka structure badalna ho to DDL use hota hai.',
  },
  'fc-dml': {
    say: 'DML stands for Data Manipulation Language. It is the group of SQL commands that change the data inside tables, namely INSERT, UPDATE and DELETE.',
    hinglish: 'DML ka full form Data Manipulation Language hai. Ghar (table) ban chuka hai, ab uske andar saaman rakhna, badalna ya hatana DML hai. INSERT naya data daalta hai, UPDATE badalta hai, DELETE hata deta hai. Structure nahi badalta, sirf andar ka data badalta hai.',
  },
  'fc-pk': {
    say: 'PK stands for Primary Key. It is a column or set of columns that uniquely identifies each row, and it cannot be NULL or repeated. A typical example is users.id.',
    hinglish: 'PK ka matlab Primary Key hai. Ye roll number jaisa hai: class mein har bachche ka alag, kabhi khaali nahi, kabhi repeat nahi. Table mein har row ko pehchanne ka ek hi pakka tarika. Jaise users.id. Isse hum kisi bhi row ko seedha dhundh sakte hain.',
  },
  'fc-fk': {
    say: 'FK stands for Foreign Key. It is a column that points to the primary key of another table, which links the two tables and keeps the data consistent. For example, orders.user_id references users.id.',
    hinglish: 'FK ka matlab Foreign Key hai. Ye ek reference jaisa hai: orders table mein user_id likha hai, jo users table ke id ki taraf point karta hai. Isse pata chalta hai ki order kis user ka hai. Database ye bhi check karta hai ki aisa user exist karta ho, isliye data galat nahi hota.',
  },
  'fc-cte': {
    say: 'CTE stands for Common Table Expression. It is a named temporary result you define with WITH and then use inside one query, which makes long queries easier to read.',
    hinglish: 'CTE ka full form Common Table Expression hai. Lamba SQL query ek lambi ginti jaisa hota hai. CTE mein tum beech ke result ko ek naam de dete ho, WITH recent AS (...), phir aage usi naam se use karte ho. Ye sirf us ek query ke liye hota hai. Isse query padhna aur samajhna bahut aasan ho jata hai.',
  },
  'fc-cap': {
    say: 'CAP stands for Consistency, Availability, Partition tolerance. The CAP theorem says a distributed system can fully guarantee only two of the three. Since network partitions will happen, the real choice during a partition is consistency or availability.',
    hinglish: 'CAP ka matlab Consistency, Availability, Partition tolerance hai. Distributed system mein teeno ek saath poore nahi mil sakte. Network toot sakta hai, ye maan ke chalna padta hai. To tab choice hoti hai: sab ko sahi data dikhao (consistency) ya system chalta rakho (availability). Bank consistency chunta hai, social feed availability.',
  },
  'fc-uuid': {
    say: 'UUID stands for Universally Unique Identifier. It is a 128-bit value that is practically unique without any central counter, so it is often used as a database id.',
    hinglish: 'UUID ka full form Universally Unique Identifier hai. Ye ek lamba random jaisa ID hai, 128 bits ka, jaise 3f2b8c1e-9a4d-.... Iski khaas baat ye hai ki alag-alag machines bina ek dusre se poochhe ID bana sakti hain aur takrane ka chance na ke barabar hai. Isliye database ids ke liye use hota hai.',
  },
  'fc-oltp': {
    say: 'OLTP stands for Online Transaction Processing. It describes systems that handle many small, fast reads and writes, such as orders and payments, like the database behind a shopping app.',
    hinglish: 'OLTP ka full form Online Transaction Processing hai. Ye dukaan ke counter jaisa hai: har second chhote chhote kaam, jaise order lena, payment karna, stock kam karna. Har kaam tez aur sahi hona chahiye. Shopping app ka database isi type ka hota hai.',
  },
  'fc-olap': {
    say: 'OLAP stands for Online Analytical Processing. It describes systems built for heavy analysis of large amounts of data, such as reports and dashboards, for example a data warehouse answering sales by region by month.',
    hinglish: 'OLAP ka full form Online Analytical Processing hai. OLTP counter hai to OLAP manager ka office hai jahan saal bhar ke data ka analysis hota hai. Query bhaari hoti hai, jaise region ke hisaab se mahine ki sales. Data warehouse aur dashboards isi par chalte hain. Yahan tez chhote kaam nahi, badi ginti zaroori hoti hai.',
  },
  'fc-erd': {
    say: 'ERD stands for Entity Relationship Diagram. It is a diagram of tables, called entities, and how they relate, and it is used to design a database before building it. For example, one user has many orders.',
    hinglish: 'ERD ka full form Entity Relationship Diagram hai. Ghar banane se pehle naksha banate hain, waise hi database banane se pehle ERD banate hain. Isme tables (entities) aur unke rishte dikhte hain, jaise ek User ke bahut saare Orders. Isse design pehle hi saaf ho jata hai aur galtiyan kam hoti hain.',
  },
  'fc-ttl': {
    say: 'TTL stands for Time To Live. It is how long a piece of data is allowed to live before it expires or is deleted automatically. For example, a Redis key with a 60 second TTL disappears after a minute.',
    hinglish: 'TTL ka full form Time To Live hai. Ye doodh ki expiry date jaisa hai: itne time baad data apne aap khatam. Jaise Redis mein key par 60 second ka TTL lagao to ek minute baad wo gayab ho jati hai. Cache, OTP aur sessions ke liye bahut kaam aata hai, kyunki purana data khud saaf ho jata hai.',
  },
  'fc-bson': {
    say: 'BSON stands for Binary JSON. It is the binary format MongoDB uses to store documents, and it supports extra types such as dates and ObjectId that plain JSON does not have.',
    hinglish: 'BSON ka matlab Binary JSON hai. JSON text hota hai, BSON uska binary roop hai jo MongoDB andar store karne ke liye use karta hai. Isme JSON se zyada types hote hain, jaise Date aur ObjectId. Tum JSON jaisa document likhte ho, MongoDB use BSON bana ke rakhta hai, jisse scan karna tez hota hai.',
  },
  'fc-mvcc': {
    say: 'MVCC stands for Multi-Version Concurrency Control. The database keeps multiple versions of a row so readers do not block writers. PostgreSQL uses it, so you can read a table while another transaction is updating it.',
    hinglish: 'MVCC ka full form Multi-Version Concurrency Control hai. Google Docs jaisa socho: tum purana version padh rahe ho aur koi dusra edit kar raha hai, dono ek dusre ko rokte nahi. Database row ke kai versions rakhta hai, isliye readers writers ko block nahi karte. PostgreSQL ye use karta hai.',
  },
  'fc-wal': {
    say: 'WAL stands for Write-Ahead Logging. Changes are written to a log first and only then to the data files, so the database can recover after a crash. PostgreSQL replays the WAL after an unexpected shutdown.',
    hinglish: 'WAL ka full form Write-Ahead Logging hai. Dukaandaar pehle rough diary mein likhta hai, phir register mein entry karta hai. Agar beech mein bijli chali jaye, diary dekh ke kaam poora kar leta hai. Database bhi pehle log mein change likhta hai, phir data files mein. Crash ke baad log dobara chala ke data recover ho jata hai.',
  },
  'fc-dom': {
    say: 'DOM stands for Document Object Model. It is the browser\'s tree of objects that represents the page, and JavaScript uses it to read and change what you see, for example document.getElementById("title").textContent = "Hi".',
    hinglish: 'DOM ka full form Document Object Model hai. Browser HTML ko ek tree ke roop mein banata hai, jisme har tag ek object hota hai, family tree jaisa. JavaScript is tree ko chhoo kar page badal sakta hai, jaise kisi element ka text ya colour. Jo screen par dikhta hai wo DOM ka hi result hai.',
  },
  'fc-bom': {
    say: 'BOM stands for Browser Object Model. It is the set of browser objects outside the page content, such as window, location, history and navigator. For example, window.location.href gives the current URL.',
    hinglish: 'BOM ka full form Browser Object Model hai. DOM page ke andar ki cheezein deta hai, BOM browser ki khud ki cheezein: window, location, history aur navigator. Jaise window.location.href se current URL milta hai, history se back ja sakte ho. Page nahi, browser ko control karna ho to BOM use hota hai.',
  },
  'fc-ajax': {
    say: 'AJAX stands for Asynchronous JavaScript And XML. It means fetching data from the server in the background without reloading the page, and today it is usually done with fetch and JSON. Clicking "load more" and seeing new items is an example.',
    hinglish: 'AJAX ka full form Asynchronous JavaScript And XML hai. Pehle har baar naya data chahiye to poora page reload hota tha. AJAX mein page wahi rehta hai aur peeche se data aa kar sirf zaroori hissa badal jata hai. "Load more" dabate ho to naye items aa jate hain. Aajkal ye fetch aur JSON se hota hai, XML se nahi.',
  },
  'fc-xhr': {
    say: 'XHR stands for XMLHttpRequest. It is the older browser API for making HTTP requests from JavaScript, created with new XMLHttpRequest(), and fetch is the modern replacement.',
    hinglish: 'XHR ka full form XMLHttpRequest hai. Ye browser ka purana tarika hai JavaScript se server ko request bhejne ka. Likhna thoda lamba aur callback wala hota tha. Ab uski jagah fetch aa gaya hai jo promises ke saath saaf aur aasan hai. Purane code mein XHR abhi bhi dikh sakta hai.',
  },
  'fc-ecmascript': {
    say: 'ECMAScript is the official standard that JavaScript follows, and it is named after Ecma International, formerly the European Computer Manufacturers Association. New versions add features, for example ES6 in 2015 added let, const, arrow functions and classes.',
    hinglish: 'ECMAScript wo official rulebook hai jise JavaScript follow karta hai. Naam Ecma International se aaya hai, jo ye standard banati hai. Har naye version mein nayi features aati hain. ES6 (2015) mein let, const, arrow functions, classes aur Promises aaye. JavaScript us rulebook ki ek implementation hai.',
  },
};
