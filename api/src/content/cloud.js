// Concept questions for the Cloud Computing track.

const concept = (q) => ({ type: 'concept', topic: 'cloud/cloud-basics', tags: ['cloud'], ...q });
const aws = (q) => ({ type: 'concept', topic: 'cloud/services-and-scaling', tags: ['cloud', 'aws'], ...q });

const questions = [
  concept({
    id: 'cloud-what-is',
    difficulty: 'easy',
    title: 'What is cloud computing?',
    prompt: 'What is cloud computing and why do companies use it?',
    shortAnswer: 'Renting computing resources (servers, storage, databases) over the internet and paying only for what you use.',
    answer:
      'Instead of buying and running your own servers, you rent them from a provider such as AWS, Azure or Google Cloud. Resources are available in minutes, billed by usage, and can grow or shrink on demand. The main benefits are no upfront hardware cost, fast scaling, global reach, built-in reliability and managed services that remove work like patching and backups. The trade-offs are ongoing cost, dependence on a provider (vendor lock-in) and the need to learn security and cost control.',
    example: 'Launch a virtual server in 2 minutes, store files in a bucket, run a managed Postgres database, and delete them all when the project ends.',
    useCase: 'A startup launching a product does not want to buy servers before it knows how many users will arrive, so it starts small in the cloud and scales as traffic grows.',
    followUp: 'What are the five characteristics of cloud (on-demand, broad access, pooling, elasticity, measured service)? What is vendor lock-in?',
    hints: ['Think rent vs buy.'],
  }),

  concept({
    id: 'cloud-iaas-paas-saas',
    difficulty: 'easy',
    title: 'IaaS vs PaaS vs SaaS',
    prompt: 'Explain IaaS, PaaS and SaaS with an example of each.',
    shortAnswer: 'IaaS rents raw infrastructure, PaaS rents a platform to run your code, SaaS is a finished app. The more "as a service", the less you manage.',
    answer:
      'IaaS (Infrastructure as a Service) gives you virtual machines, storage and networks. You manage the operating system, runtime and app. Example: AWS EC2. PaaS (Platform as a Service) gives you a place to deploy code, and the provider manages the servers, OS and scaling. Example: Render, Heroku, Vercel. SaaS (Software as a Service) is a complete application you just use in the browser. Example: Gmail, Slack. FaaS or serverless sits beyond PaaS: you upload single functions and pay per execution.',
    example: 'IaaS: you SSH into an EC2 server and install Node yourself.\nPaaS: you push to GitHub and Render builds and runs it.\nSaaS: you log into Notion and use it.',
    useCase: 'A small team without a DevOps engineer picks PaaS to ship quickly. A team needing custom OS tuning picks IaaS.',
    followUp: 'What is the shared responsibility model? Where does serverless (AWS Lambda) fit?',
    hints: ['Ask: how much of the stack do I have to manage myself?'],
  }),

  concept({
    id: 'cloud-public-private-hybrid',
    difficulty: 'easy',
    title: 'Public, private and hybrid cloud',
    prompt: 'What is the difference between public, private and hybrid cloud?',
    shortAnswer: 'Public cloud is shared infrastructure run by a provider, private cloud is dedicated to one organisation, hybrid mixes both.',
    answer:
      'In a public cloud (AWS, Azure, GCP) the provider owns the hardware and many customers share it, logically isolated. A private cloud is infrastructure used by a single organisation, either in its own data centre or hosted for it, giving more control and compliance options at higher cost. A hybrid cloud connects the two so workloads can move between them. Multi-cloud means using more than one public provider, often to avoid lock-in or to use the best service from each.',
    example: 'A bank keeps customer records in its private data centre and runs its mobile app backend on public cloud, connected by a private network link.',
    useCase: 'Regulated data that must stay in-house goes private, while seasonal traffic spikes burst out to the public cloud.',
    followUp: 'What is multi-cloud and what problems does it create? What is cloud bursting?',
    hints: ['Who owns the hardware and who shares it?'],
  }),

  concept({
    id: 'cloud-regions-azs',
    difficulty: 'medium',
    title: 'Regions and availability zones',
    prompt: 'What are regions and availability zones, and why do they matter?',
    shortAnswer: 'A region is a geographic area. An availability zone (AZ) is an isolated data centre inside it. Spreading across AZs survives a data centre failure.',
    answer:
      'A region (like ap-south-1 Mumbai) is a physical location with several availability zones. Each AZ has its own power, cooling and network, and the AZs in a region are connected by fast links. If you run copies of your app in two or more AZs behind a load balancer, one AZ failing does not take you down. Picking a region close to your users lowers latency, and some laws require data to stay in a country. Spreading across regions protects against a whole-region outage and is used for disaster recovery.',
    example: 'App servers in ap-south-1a and ap-south-1b, a load balancer in front, and a database with a standby in the second AZ.',
    useCase: 'An Indian user base is served from the Mumbai region for low latency, and the data stays inside India.',
    followUp: 'What is the difference between high availability and disaster recovery? What are RTO and RPO?',
    hints: ['One data centre can burn down. How do you design for that?'],
  }),

  aws({
    id: 'cloud-core-services',
    difficulty: 'easy',
    title: 'Core AWS services',
    prompt: 'Name the core AWS services for compute, storage, database and networking and what each does.',
    shortAnswer: 'EC2 (virtual servers), S3 (object storage), RDS (managed SQL), Lambda (serverless functions), VPC (private network), IAM (access control).',
    answer:
      'EC2 gives you virtual machines. S3 stores files as objects in buckets and is cheap and durable. RDS runs managed relational databases like PostgreSQL and MySQL with backups and patching. DynamoDB is a managed NoSQL database. Lambda runs your function on demand without servers. VPC is your private network with subnets and security groups. IAM controls who and what can do what. Route 53 is DNS, CloudFront is the CDN, ELB is the load balancer and CloudWatch handles metrics and logs. Azure and GCP have equivalents, for example Azure Blob Storage and Google Cloud Storage.',
    example: 'A typical app: CloudFront -> ELB -> EC2 instances in a VPC -> RDS, with files in S3 and logs in CloudWatch.',
    useCase: 'User avatars are uploaded straight to S3 and the database stores only the file URL.',
    followUp: 'What is the difference between S3 and EBS? When would you choose Lambda over EC2?',
    hints: ['Group them as compute, storage, database, network and security.'],
  }),

  aws({
    id: 'cloud-scaling',
    difficulty: 'medium',
    title: 'Vertical vs horizontal scaling',
    prompt: 'What is the difference between vertical and horizontal scaling, and what is auto scaling?',
    shortAnswer: 'Vertical scaling makes one machine bigger. Horizontal scaling adds more machines. Auto scaling does it automatically from load.',
    answer:
      'Vertical scaling (scale up) means giving a server more CPU or RAM. It is simple but has a hard limit, needs downtime and is a single point of failure. Horizontal scaling (scale out) means adding more servers behind a load balancer. It has almost no limit and improves availability, but the app must be stateless or share state through a database or cache. Auto scaling watches a metric such as CPU or request count and adds or removes instances by rules, so you handle spikes and pay less at quiet times.',
    example: 'Traffic doubles at 8 pm. An auto scaling group goes from 2 to 6 instances, then back to 2 at midnight.',
    useCase: 'A stateless REST API scales horizontally. A single primary database is usually scaled vertically first, then with read replicas.',
    followUp: 'What is a load balancer and which algorithms does it use? Why must servers be stateless to scale out?',
    hints: ['Bigger machine, or more machines?'],
  }),

  aws({
    id: 'cloud-serverless',
    difficulty: 'medium',
    title: 'Serverless computing',
    prompt: 'What is serverless computing? Give its advantages and drawbacks.',
    shortAnswer: 'You deploy functions and the provider runs and scales them on demand. You pay per execution and manage no servers.',
    answer:
      'Serverless (FaaS) such as AWS Lambda runs your code in response to events like an HTTP request, a file upload or a schedule. There are still servers, but you never manage them. Benefits: no server maintenance, automatic scaling to zero and to thousands, and pay-per-use pricing. Drawbacks: cold starts add latency on the first call, execution time and memory limits, harder local debugging, stateless functions and possible vendor lock-in. It suits spiky or event-driven work rather than long-running or constantly busy workloads.',
    example: 'A Lambda triggered by an S3 upload creates a thumbnail and saves it back, running only when a file arrives.',
    useCase: 'A nightly report job or a webhook receiver that runs a few times a day costs almost nothing as a function.',
    followUp: 'What is a cold start and how do you reduce it? When is a container or VM cheaper than serverless?',
    hints: ['Think about paying only while your code is actually running.'],
  }),

  aws({
    id: 'cloud-iam-security',
    difficulty: 'medium',
    title: 'IAM and cloud security basics',
    prompt: 'What is IAM and what are the key cloud security practices?',
    shortAnswer: 'IAM controls who can do what on which resource. Use least privilege, MFA, roles instead of long-lived keys, and never commit secrets.',
    answer:
      'IAM (Identity and Access Management) defines users, groups, roles and policies. A policy lists allowed actions on specific resources. Follow least privilege: give only the permissions needed. Turn on MFA for human users, do not use the root account day to day, and prefer roles with temporary credentials over long-lived access keys. Keep secrets in a secrets manager or environment variables, never in Git. Put databases in private subnets, restrict security groups to the ports and sources required, encrypt data at rest and in transit, and enable logging and billing alerts. Under the shared responsibility model, the provider secures the cloud itself and you secure what you put in it.',
    example: '{ "Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::my-app-uploads/*" }',
    useCase: 'An EC2 instance gets an IAM role that can read one S3 bucket, so no access key is stored on the server.',
    followUp: 'What is the shared responsibility model? What is the difference between a security group and a network ACL?',
    hints: ['Give the smallest permission that still works.'],
  }),

  aws({
    id: 'cloud-containers-docker',
    difficulty: 'medium',
    title: 'Containers and Docker',
    prompt: 'What is a container, how is it different from a virtual machine, and what is Docker?',
    shortAnswer: 'A container packages an app with its dependencies and shares the host OS kernel. It is lighter and faster than a VM. Docker builds and runs containers.',
    answer:
      'A virtual machine includes a full guest operating system on top of a hypervisor, so it is heavy and slow to start. A container isolates a process using features of the host kernel (namespaces and cgroups) and carries only the app and its libraries, so it starts in seconds and many fit on one machine. Docker is the tool that builds an image from a Dockerfile and runs it as a container, so "it works on my machine" becomes "it works the same everywhere". Orchestrators such as Kubernetes run and scale many containers. Containers are disposable, so persistent data belongs in volumes or external services.',
    example: 'FROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nCMD ["node", "src/index.js"]',
    useCase: 'The same image runs on a laptop, in CI and on the production server with identical behaviour.',
    followUp: 'What is the difference between an image and a container? What does Kubernetes add on top of Docker?',
    hints: ['Does it include its own operating system, or share the host kernel?'],
  }),
];

module.exports = { questions };
