// Interview answers for flashcards: tools and engineering, AI and modern dev, cloud/linux/hosting.
exports.interview = {
  'fc-mvp': {
    say: 'MVP stands for Minimum Viable Product. It is the smallest version of a product that is still useful enough to release, so you can learn from real users before building more. For example, a booking app with just login and one booking flow.',
    hinglish: 'MVP ka full form Minimum Viable Product hai. Matlab pehle product ka sabse chhota kaam karne wala version nikalo, jaise sirf login aur ek booking flow. Phir real users ka feedback dekh kar aage badhao. Ye waisa hai jaise dukaan kholne se pehle ek chhota stall laga kar dekhna ki log kya lete hain.',
  },
  'fc-poc': {
    say: 'POC stands for Proof of Concept. It is a small experiment to check whether an idea or a technology can actually work, before committing to build it properly. For example, a quick prototype to test a payment provider.',
    hinglish: 'POC ka full form Proof of Concept hai. Matlab bada kaam shuru karne se pehle ek chhota experiment karna ki ye idea ya technology sach mein chalegi ya nahi. Jaise payment provider ko ek quick prototype mein try karna. Ye waisa hai jaise nayi gaadi kharidne se pehle test drive lena.',
  },
  'fc-tdd': {
    say: 'TDD stands for Test-Driven Development. You write a failing test first, then write just enough code to make it pass, and then clean up the code. This cycle is called red, green, refactor.',
    hinglish: 'TDD ka full form Test-Driven Development hai. Isme pehle test likhte hain jo fail hota hai (red), phir code likh kar usse pass karwate hain (green), aur last mein code ko saaf karte hain (refactor). Ye waisa hai jaise pehle sawaal ka answer key banana aur phir answer likhna.',
  },
  'fc-e2e': {
    say: 'E2E stands for End-to-End testing. These tests drive the whole app like a real user, from the screen all the way to the database. For example, a test that logs in, creates a booking and checks the confirmation.',
    hinglish: 'E2E ka matlab End-to-End testing hai. Isme poori app ko bilkul ek real user ki tarah chalate hain, screen se le kar database tak. Jaise ek test jo login kare, booking banaye aur confirmation check kare. Ye waisa hai jaise gaadi ke har part ko alag nahi, poori gaadi chala kar dekhna.',
  },
  'fc-dry': {
    say: 'DRY stands for Don\'t Repeat Yourself. The idea is to keep one source of truth for each piece of logic instead of copying it in many places. For example, one shared API layer used by both the web and mobile screens.',
    hinglish: 'DRY ka full form Don\'t Repeat Yourself hai. Matlab ek logic ko bar bar copy-paste mat karo, use ek jagah likho aur sab jagah wahi use karo. Isse bug ek hi jagah fix hota hai. Jaise web aur mobile dono ek hi shared API layer use karein. Ye waisa hai jaise recipe ek hi register mein likhna.',
  },
  'fc-kiss': {
    say: 'KISS stands for Keep It Simple, Stupid. It means you should prefer the simplest design that works. For example, use a plain function before reaching for a complex class hierarchy.',
    hinglish: 'KISS ka full form Keep It Simple, Stupid hai. Matlab jo sabse simple design kaam kar jaye, wahi chuno. Over-engineering mat karo. Jaise ek plain function se kaam ho raha ho to complex class hierarchy mat banao. Simple code padhna, test karna aur badalna sab aasan hota hai.',
  },
  'fc-yagni': {
    say: 'YAGNI stands for You Aren\'t Gonna Need It. It means you should not build a feature until you actually need it. For example, skip the plugin system until a second use case really appears.',
    hinglish: 'YAGNI ka full form You Aren\'t Gonna Need It hai. Matlab koi feature tab tak mat banao jab tak sach mein uski zarurat na pade. Jaise plugin system tab banao jab doosra use case aa jaye. Ye waisa hai jaise ghar mein "kabhi kaam aayega" soch kar bekaar saman jama na karna.',
  },
  'fc-solid': {
    say: 'SOLID is five object-oriented design principles: Single responsibility, Open/closed, Liskov substitution, Interface segregation and Dependency inversion. They help you write code that is easier to change and test. For example, with dependency inversion you pass the database into a service instead of creating it inside.',
    hinglish: 'SOLID paanch design principles ka short form hai: Single responsibility, Open/closed, Liskov substitution, Interface segregation aur Dependency inversion. Inka maksad hai code ko badalna aur test karna aasan banana. Jaise database ko service ke andar banane ki jagah bahar se pass karna. Ye ek achhe ghar ke blueprint ke rules jaise hain.',
  },
  'fc-mvc': {
    say: 'MVC stands for Model-View-Controller. It is a pattern that splits an app into the data (Model), the screen (View) and the logic that connects them (Controller). For example, an Express app with templates, controllers and models.',
    hinglish: 'MVC ka full form Model-View-Controller hai. Isme app ko teen hisson mein baanta jata hai: Model matlab data, View matlab jo screen par dikhta hai, aur Controller matlab dono ko jodne wala logic. Restaurant jaisa socho: kitchen Model hai, plate View hai, aur waiter Controller hai.',
  },
  'fc-oop': {
    say: 'OOP stands for Object-Oriented Programming. It is a way of programming with objects that bundle data and behaviour together. Its four pillars are encapsulation, abstraction, inheritance and polymorphism, and a simple example is a User class with methods.',
    hinglish: 'OOP ka full form Object-Oriented Programming hai. Isme hum data aur uske functions ko ek object mein bundle karte hain, jaise User class jisme naam aur methods dono hon. Iske char pillars hain: encapsulation, abstraction, inheritance aur polymorphism. Ye waisa hai jaise har cheez ka ek blueprint banana aur usse copies banana.',
  },
  'fc-di': {
    say: 'DI stands for Dependency Injection. It means giving a piece of code the things it needs from the outside instead of creating them inside. This makes testing much easier, for example buildApp({ db }) lets a test pass in a temporary database.',
    hinglish: 'DI ka full form Dependency Injection hai. Matlab code ko jo cheezein chahiye (jaise database), wo andar banane ki jagah bahar se de do. Isse testing aasan ho jati hai, jaise buildApp({ db }) mein test ek temporary database pass kar sakta hai. Ye waisa hai jaise laptop mein battery fixed na ho, badal sakein.',
  },
  'fc-lifo': {
    say: 'LIFO stands for Last In, First Out. The last item added is the first one removed, which is how a stack behaves. A good example is the undo history.',
    hinglish: 'LIFO ka full form Last In, First Out hai. Matlab jo item sabse last mein daala gaya, wahi sabse pehle nikalta hai. Stack aise hi kaam karta hai. Jaise plates ka dher: upar wali plate pehle uthate hain. Undo history bhi isi tarah chalti hai.',
  },
  'fc-fifo': {
    say: 'FIFO stands for First In, First Out. The first item added is the first one removed, which is how a queue behaves. A good example is a print queue.',
    hinglish: 'FIFO ka full form First In, First Out hai. Matlab jo pehle aaya, wahi pehle jayega. Queue aise hi kaam karti hai. Jaise ticket counter ki line mein jo pehle khada hai uska number pehle aata hai. Print queue bhi isi tarah documents ko order mein print karti hai.',
  },
  'fc-saas': {
    say: 'SaaS stands for Software as a Service. It is software you use over the internet and pay for, with nothing to install and no servers to manage. Gmail and Slack are common examples.',
    hinglish: 'SaaS ka full form Software as a Service hai. Matlab software ko install karne ki jagah internet par use karte ho aur subscription dete ho. Servers ki tension provider leta hai. Gmail aur Slack iske examples hain. Ye waisa hai jaise gaadi kharidne ki jagah cab book karna.',
  },
  'fc-paas': {
    say: 'PaaS stands for Platform as a Service. It is a platform where you just deploy your code, and the provider manages the servers and the runtime. Render, Heroku and Vercel are examples.',
    hinglish: 'PaaS ka full form Platform as a Service hai. Isme tum sirf apna code deploy karte ho, aur servers, runtime ka dhyan provider rakhta hai. Render, Heroku aur Vercel examples hain. Ye waisa hai jaise furnished flat mein rehna: tumhe bas apna saman rakhna hai, setup pehle se ready hai.',
  },
  'fc-iaas': {
    say: 'IaaS stands for Infrastructure as a Service. It means renting virtual machines, storage and networks that you then manage yourself. AWS EC2 is a typical example.',
    hinglish: 'IaaS ka full form Infrastructure as a Service hai. Isme provider se virtual machines, storage aur network kiraye par milte hain, aur unhe setup aur manage tumhe khud karna padta hai. AWS EC2 iska example hai. Ye waisa hai jaise khali plot kiraye par lena, ghar tumhe khud banana hai.',
  },
  'fc-aws': {
    say: 'AWS stands for Amazon Web Services. It is Amazon\'s cloud platform with hundreds of services for computing, storage and databases. For example, S3 for files and EC2 for servers.',
    hinglish: 'AWS ka full form Amazon Web Services hai. Ye Amazon ka cloud platform hai jahan computing, storage aur database jaisi sau se zyada services kiraye par milti hain. Jaise files ke liye S3 aur servers ke liye EC2. Apna data center banane ki jagah tum Amazon ke data center use karte ho.',
  },
  'fc-sla': {
    say: 'SLA stands for Service Level Agreement. It is a promise about service quality, such as 99.9 percent uptime. For example, a provider that offers 99.9 percent availability.',
    hinglish: 'SLA ka full form Service Level Agreement hai. Ye provider ka customer se kiya hua promise hota hai ki service kitni achhi rahegi, jaise 99.9 percent uptime. Agar promise toot jaye to aksar compensation milta hai. Ye waisa hai jaise courier company ka "kal tak delivery" ka vaada.',
  },
  'fc-etl': {
    say: 'ETL stands for Extract, Transform, Load. You pull data from sources, clean and reshape it, and then load it into a target such as a data warehouse. For example, a nightly job that copies sales data into a reporting database.',
    hinglish: 'ETL ka full form Extract, Transform, Load hai. Pehle alag alag sources se data nikalte hain, phir use saaf karke sahi shape mein badalte hain, aur last mein warehouse jaise target mein daal dete hain. Jaise raat ko ek job sales data ko reporting database mein copy kar de.',
  },
  'fc-ai': {
    say: 'AI stands for Artificial Intelligence. It is software that does tasks we normally link with human thinking, such as understanding language, recognising images or making decisions. A chatbot or a spam filter are common examples.',
    hinglish: 'AI ka full form Artificial Intelligence hai. Matlab aisa software jo wo kaam kare jo normally insaan ki soch se jude hote hain, jaise bhasha samajhna, image pehchanna ya decision lena. Chatbot aur spam filter iske examples hain. Ye computer ko thoda sa "dimaag" dene jaisa hai.',
  },
  'fc-ml': {
    say: 'ML stands for Machine Learning. It is a part of AI where a model learns patterns from data instead of being programmed with fixed rules. For example, a model trained to predict house prices.',
    hinglish: 'ML ka full form Machine Learning hai. Ye AI ka hissa hai jahan rules khud likhne ki jagah model data se patterns seekhta hai. Jaise bahut saare ghar ka data dekh kar house price predict karna. Ye waisa hai jaise bachcha rules ratne ki jagah bahut saare examples dekh kar seekhta hai.',
  },
  'fc-llm': {
    say: 'LLM stands for Large Language Model. It is a model trained on huge amounts of text that predicts the next token, which lets it write, summarise, answer questions and write code. It can be wrong with full confidence, so you should verify its output. Claude, GPT and Gemini are examples.',
    hinglish: 'LLM ka full form Large Language Model hai. Ye bahut saare text par train hua model hai jo agla token predict karta hai, isi se wo likh, summarise aur code likh pata hai. Dhyan rakho, wo galat baat bhi pure confidence se bol sakta hai, isliye output verify karo. Claude, GPT aur Gemini examples hain.',
  },
  'fc-gpt': {
    say: 'GPT stands for Generative Pre-trained Transformer. It is a type of LLM that is first pre-trained on lots of text and uses the transformer architecture to generate new text. It is the model family behind ChatGPT.',
    hinglish: 'GPT ka full form Generative Pre-trained Transformer hai. Generative matlab naya text banata hai, pre-trained matlab pehle bahut saare text par train hua hai, aur transformer uska architecture hai. Ye ek type ka LLM hai aur ChatGPT iska hi model family par bana hai.',
  },
  'fc-rag': {
    say: 'RAG stands for Retrieval-Augmented Generation. Before answering, the system looks up relevant documents and puts them into the prompt, so the model answers from your data and makes fewer things up. For example, a support bot that searches your help articles first.',
    hinglish: 'RAG ka full form Retrieval-Augmented Generation hai. Jawab dene se pehle system related documents dhoondhta hai aur unhe prompt mein daal deta hai, taaki model tumhare data se answer de aur kam galti kare. Ye open-book exam jaisa hai. Jaise support bot pehle help articles search karta hai.',
  },
  'fc-mcp': {
    say: 'MCP stands for Model Context Protocol. It is an open standard for connecting AI apps to tools and data sources in one consistent way, so an assistant can use things like your files, database or calendar. For example, an MCP server that lets an assistant read your GitHub issues.',
    hinglish: 'MCP ka full form Model Context Protocol hai. Ye ek open standard hai jisse AI app ko tools aur data sources se ek hi tarike se jod sakte hain, jaise files, database ya calendar. Ye USB port jaisa hai: ek standard, kai devices. Jaise MCP server se assistant tumhare GitHub issues padh sakta hai.',
  },
  'fc-nlp': {
    say: 'NLP stands for Natural Language Processing. It is the field of making computers understand and work with human language. Translation, sentiment analysis and chatbots are common examples.',
    hinglish: 'NLP ka full form Natural Language Processing hai. Ye wo field hai jisme computer ko insaan ki bhasha samajhna aur use karna sikhaya jata hai. Translation, sentiment analysis aur chatbots iske examples hain. Matlab computer ko Hindi ya English padhna, samajhna aur jawab dena aana chahiye.',
  },
  'fc-rlhf': {
    say: 'RLHF stands for Reinforcement Learning from Human Feedback. It is a training step where humans rate model answers and the model is tuned to prefer the better ones. It helps make assistants more helpful and safer, and is part of how chat assistants learn to follow instructions.',
    hinglish: 'RLHF ka full form Reinforcement Learning from Human Feedback hai. Isme insaan model ke answers ko rate karte hain aur model ko tune kiya jata hai ki wo behtar answers prefer kare. Isse assistant zyada helpful aur safe banta hai. Ye waisa hai jaise teacher bachche ke answers par marks dekar usse sudharti hai.',
  },
  'fc-ssh': {
    say: 'SSH stands for Secure Shell. It is an encrypted protocol for logging in to a remote machine and running commands on it, on port 22 by default. For example, ssh ubuntu@203.0.113.10.',
    hinglish: 'SSH ka full form Secure Shell hai. Ye ek encrypted protocol hai jisse tum kisi remote machine mein login karke commands chala sakte ho, default port 22 par. Jaise ssh ubuntu@203.0.113.10. Ye waisa hai jaise door baithe server ka terminal apne laptop par khol lena, bina koi sun sake.',
  },
  'fc-sftp': {
    say: 'SFTP stands for SSH File Transfer Protocol. It is a secure way to transfer files that runs over an SSH connection. For example, connect with sftp ubuntu@server and then put build.zip.',
    hinglish: 'SFTP ka full form SSH File Transfer Protocol hai. Ye SSH connection ke upar chalne wala secure file transfer hai. Jaise sftp ubuntu@server se connect karke put build.zip se file upload karna. Ye FTP ka safe version hai, kyunki data encrypted jata hai.',
  },
  'fc-vps': {
    say: 'VPS stands for Virtual Private Server. It is a virtual machine you rent, with your own resources and root access. For example, a small DigitalOcean droplet or an AWS Lightsail instance.',
    hinglish: 'VPS ka full form Virtual Private Server hai. Ye ek virtual machine hai jo tum kiraye par lete ho, apne resources aur root access ke saath. Jaise DigitalOcean droplet ya AWS Lightsail instance. Ye ek bade building mein apna alag flat lene jaisa hai, jahan tum khud malik ho.',
  },
  'fc-vm': {
    say: 'VM stands for Virtual Machine. It is a software computer, with its own operating system, running on shared physical hardware. For example, an EC2 instance is a VM.',
    hinglish: 'VM ka full form Virtual Machine hai. Ye ek software wala computer hai jiska apna operating system hota hai, lekin wo ek shared physical hardware par chalta hai. Ek hi machine par kai VMs ho sakti hain. AWS ka EC2 instance bhi ek VM hai.',
  },
  'fc-ec2': {
    say: 'EC2 stands for Elastic Compute Cloud. It is the AWS service for renting virtual servers. For example, you launch an Ubuntu EC2 instance to host your API.',
    hinglish: 'EC2 ka full form Elastic Compute Cloud hai. Ye AWS ki service hai jisse virtual servers kiraye par milte hain. Jaise tum ek Ubuntu EC2 instance launch karke usme apni API host kar sakte ho. Elastic matlab zarurat ke hisaab se server badha ya ghata sakte ho.',
  },
  'fc-s3': {
    say: 'S3 stands for Simple Storage Service. It is AWS object storage where files live in buckets, and it is cheap and very durable. For example, you store user uploads and static website files there.',
    hinglish: 'S3 ka full form Simple Storage Service hai. Ye AWS ka object storage hai jahan files buckets mein rakhi jati hain. Ye sasta hai aur bahut durable hai. Jaise user uploads aur static website files yahan store karte hain. Ye ek bade online godown jaisa hai.',
  },
  'fc-rds': {
    say: 'RDS stands for Relational Database Service. It is AWS managed SQL databases, with automatic backups and patching handled for you. For example, a managed PostgreSQL database.',
    hinglish: 'RDS ka full form Relational Database Service hai. Ye AWS ke managed SQL databases hain jahan backups aur patching apne aap ho jati hai. Jaise managed PostgreSQL database. Database install aur maintain karne ki jhanjhat AWS le leta hai, tum bas use karte ho.',
  },
  'fc-vpc': {
    say: 'VPC stands for Virtual Private Cloud. It is your own isolated virtual network inside a cloud provider, with subnets and firewall rules. For example, you put the database in a private subnet of your VPC.',
    hinglish: 'VPC ka full form Virtual Private Cloud hai. Ye cloud ke andar tumhara apna alag, isolated network hota hai, jisme subnets aur firewall rules hote hain. Jaise database ko private subnet mein rakhna taaki bahar se koi seedha na pahunch sake. Ye society ke andar tumhara gated compound jaisa hai.',
  },
  'fc-iam': {
    say: 'IAM stands for Identity and Access Management. It is the service and practice of controlling who can do what on which cloud resource. For example, a role that can only read one S3 bucket.',
    hinglish: 'IAM ka full form Identity and Access Management hai. Ye control karta hai ki kaun kis cloud resource par kya kar sakta hai. Jaise ek role jo sirf ek S3 bucket padh sakta hai, likh nahi sakta. Ye office ke ID card jaisa hai jo decide karta hai kaun se darwaze khulenge.',
  },
  'fc-faas': {
    say: 'FaaS stands for Function as a Service. It is serverless computing where you deploy single functions that run on demand. AWS Lambda is the usual example.',
    hinglish: 'FaaS ka full form Function as a Service hai. Ye serverless computing hai jahan tum sirf ek ek function deploy karte ho, aur wo zarurat padne par hi chalta hai. AWS Lambda iska example hai. Tum sirf utne time ka pay karte ho jitna function chala, jaise taxi meter.',
  },
  'fc-k8s': {
    say: 'K8s is short for Kubernetes, with the 8 standing for the eight letters between K and s. It is an open-source system that runs, scales and heals containers across many machines. For example, run 10 copies of your API and replace any that crash.',
    hinglish: 'K8s matlab Kubernetes hai, K aur s ke beech 8 letters hain isliye ye short form. Ye open-source system hai jo bahut saari machines par containers ko chalata, scale karta aur kharab hone par theek karta hai. Jaise API ki 10 copies chalana aur jo crash ho use turant badal dena.',
  },
  'fc-vpn': {
    say: 'VPN stands for Virtual Private Network. It is an encrypted tunnel that lets you reach a private network, or hides your traffic, over the public internet. For example, a developer connecting to the office network from home.',
    hinglish: 'VPN ka full form Virtual Private Network hai. Ye internet ke upar ek encrypted tunnel banata hai jisse tum kisi private network tak pahunch sakte ho ya apna traffic chhupa sakte ho. Jaise developer ghar se office network se connect hota hai. Ye bheed wali sadak ke beech apni private suranga jaisa hai.',
  },
  'fc-iac': {
    say: 'IaC stands for Infrastructure as Code. It means describing servers and cloud resources in files that can be versioned and reapplied, instead of clicking around in a console. Terraform and AWS CloudFormation are examples.',
    hinglish: 'IaC ka full form Infrastructure as Code hai. Matlab servers aur cloud resources ko console mein click karke banane ki jagah files mein likhna, jinhe version control mein rakh sakte hain aur dobara chala sakte hain. Terraform aur AWS CloudFormation examples hain. Ye recipe likh kar rakhne jaisa hai.',
  },
  'fc-ci': {
    say: 'CI stands for Continuous Integration. It means automatically building and testing every change as soon as it is pushed. For example, GitHub Actions runs npm test on each pull request.',
    hinglish: 'CI ka full form Continuous Integration hai. Matlab jaise hi koi code push kare, build aur tests apne aap chal jayein. Isse bug jaldi pakde jate hain. Jaise GitHub Actions har pull request par npm test chalata hai. Ye ek auto quality-checker jaisa hai jo har change ko check karta hai.',
  },
  'fc-cd': {
    say: 'CD stands for Continuous Delivery or Continuous Deployment. Delivery means automatically preparing every change that passes the checks for release, and deployment means automatically releasing it. For example, a merge to main deploys to production.',
    hinglish: 'CD ka full form Continuous Delivery ya Continuous Deployment hai. Delivery mein checks pass hone wala change release ke liye ready ho jata hai, aur deployment mein wo apne aap release bhi ho jata hai. Jaise main par merge hote hi production par deploy ho jana.',
  },
  'fc-ca': {
    say: 'CA stands for Certificate Authority. It is a trusted organisation that signs TLS certificates, proving that a domain belongs to its owner. Let\'s Encrypt is a free CA.',
    hinglish: 'CA ka full form Certificate Authority hai. Ye ek trusted organisation hoti hai jo TLS certificates sign karti hai aur prove karti hai ki domain sach mein uske owner ka hai. Let\'s Encrypt ek free CA hai. Ye sarkari passport office jaisa hai jo tumhari pehchan verify karke document deta hai.',
  },
  'fc-sudo': {
    say: 'sudo stands for superuser do. It is a command that runs a single command with administrator, or root, rights. For example, sudo systemctl restart nginx.',
    hinglish: 'sudo ka matlab superuser do hai. Ye ek command hai jisse tum ek command ko administrator (root) ke adhikaar ke saath chala sakte ho. Jaise sudo systemctl restart nginx. Ye waisa hai jaise sirf ek kaam ke liye manager se permission le lena, hamesha manager nahi banna.',
  },
  'fc-pid': {
    say: 'PID stands for Process ID. It is the number Linux gives to every running process, and you use it to inspect or stop that process. For example, kill 4321.',
    hinglish: 'PID ka full form Process ID hai. Linux har chalte hue process ko ek number deta hai, wahi PID hai. Isse process ko dekha ya band kiya ja sakta hai, jaise kill 4321. Ye waisa hai jaise har student ka roll number, jisse teacher usse pehchanti hai.',
  },
  'fc-cron': {
    say: 'cron comes from chronos, the Greek word for time. It is a Linux scheduler that runs commands at set times. For example, 0 2 * * * /srv/backup.sh runs every day at 2 am.',
    hinglish: 'cron naam Greek shabd chronos se aaya hai, jiska matlab time hai. Ye Linux ka scheduler hai jo commands ko tay samay par chalata hai. Jaise 0 2 * * * /srv/backup.sh har din raat 2 baje chalega. Ye ek alarm clock jaisa hai jo kaam apne aap kar deta hai.',
  },
  'fc-slo': {
    say: 'SLO stands for Service Level Objective. It is an internal target for service quality, such as 99.9 percent of requests under 300 ms. An SLA is the promise made to customers, while an SLO is the goal the team aims for, for example alerting when the error rate breaks it.',
    hinglish: 'SLO ka full form Service Level Objective hai. Ye team ka internal target hota hai, jaise 99.9 percent requests 300 ms ke andar. SLA customer se kiya gaya promise hai, SLO wo goal hai jo team khud ke liye rakhti hai. Jaise error rate SLO tod de to alert aa jaye.',
  },
};
