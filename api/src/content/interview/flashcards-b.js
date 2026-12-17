// Interview answers for flashcards (frontend, security and tools abbreviations), part B.
exports.interview = {
  'fc-spa': {
    say: 'SPA stands for Single Page Application. The browser loads one HTML page once, and after that JavaScript updates the screen and fetches data from APIs instead of loading new pages. Gmail and most React apps work like this.',
    hinglish: 'SPA ka full form Single Page Application hai. Socho ek hi kamra hai aur tum sirf furniture badalte ho, naya kamra nahi banate. Waise hi browser ek HTML page ek baar load karta hai, phir JavaScript screen ka content badalta rehta hai aur data API se lata hai. Isliye page reload nahi hota aur app fast lagti hai. Gmail iska achha example hai.',
  },
  'fc-mpa': {
    say: 'MPA stands for Multi Page Application. It is the traditional style where every page is a separate HTML document, and clicking a link makes the browser load a new page from the server. A classic news website is a good example.',
    hinglish: 'MPA ka full form Multi Page Application hai. Ye purane style ki website hoti hai jahan har page ek alag HTML file hota hai. Jaise kitaab mein har page alag hota hai, waise hi link par click karte ho to server se naya page load hota hai aur poora page refresh hota hai. SPA se ulta hai, kyunki SPA mein ek hi page rehta hai.',
  },
  'fc-ssr': {
    say: 'SSR stands for Server-Side Rendering. The server builds the full HTML for a page and sends it ready to display, so the first load is fast and search engines can read the content easily. Next.js pages rendered on the server are an example.',
    hinglish: 'SSR ka full form Server-Side Rendering hai. Socho restaurant mein khana kitchen se ban kar plate mein ready aata hai. Waise hi server HTML pehle se bana kar bhejta hai, browser ko bas dikhana hota hai. Isse first load fast hota hai aur SEO ke liye bhi achha hai, kyunki search engine ko content ready milta hai. Next.js mein ye common hai.',
  },
  'fc-csr': {
    say: 'CSR stands for Client-Side Rendering. The browser downloads JavaScript and builds the page itself on the user device, usually after fetching data from an API. A plain Vite and React app works this way.',
    hinglish: 'CSR ka full form Client-Side Rendering hai. Ye aisa hai jaise furniture ka kit ghar aaye aur tum khud assemble karo. Server sirf JavaScript bhejta hai, aur browser khud page banata hai. Plain Vite aur React app aise hi chalti hai. Isme pehla load thoda slow ho sakta hai, lekin uske baad navigation fast hota hai.',
  },
  'fc-ssg': {
    say: 'SSG stands for Static Site Generation. The pages are built into plain HTML files once at build time and then served as they are, which makes them very fast and cheap to host. A documentation site built with Astro is a typical example.',
    hinglish: 'SSG ka full form Static Site Generation hai. Socho tum pehle se tiffin pack kar ke rakh lo, aur jab koi maange to seedha de do, us waqt pakana nahi padta. Waise hi pages build time par ek baar HTML ban jaate hain aur har user ko wahi file serve hoti hai. Isliye bahut fast aur sasta hota hai. Documentation site ke liye ye best hai.',
  },
  'fc-pwa': {
    say: 'PWA stands for Progressive Web App. It is a website that can be installed on the device, work offline and send notifications, and it does this using a web app manifest and a service worker. Add to Home Screen on a phone is a common example.',
    hinglish: 'PWA ka full form Progressive Web App hai. Matlab ek website jo almost mobile app jaisi behave kare. Tum use phone ki home screen par install kar sakte ho, internet na ho tab bhi kuch kaam kar sakti hai, aur notification bhi bhej sakti hai. Ye sab manifest file aur service worker ki wajah se hota hai. Play Store se download karne ki zarurat nahi padti.',
  },
  'fc-jsx': {
    say: 'JSX stands for JavaScript XML. It is a syntax that lets you write HTML-like markup directly inside JavaScript, mostly in React. A build step compiles it into normal JavaScript function calls, so the browser never sees JSX itself.',
    hinglish: 'JSX ka full form JavaScript XML hai. Isse tum JavaScript ke andar hi HTML jaisa code likh sakte ho, jaise const el = <h1>Hello</h1>. Ye asal mein browser ko samajh nahi aata, isliye build tool use normal JavaScript calls mein badal deta hai. React mein UI likhna isse bahut easy ho jaata hai, kyunki structure aur logic ek hi jagah dikhte hain.',
  },
  'fc-html': {
    say: 'HTML stands for HyperText Markup Language. It is the language that gives a web page its structure, like headings, paragraphs, links and forms. For example, a button is written as a button tag.',
    hinglish: 'HTML ka full form HyperText Markup Language hai. Ise ghar ka dhancha samjho: deewarein, darwaze, khidkiyan. HTML bhi page ka dhancha banata hai, jaise heading, paragraph, link, form aur button. Ye khud design nahi karta, bas batata hai ki page mein kya kya hai. Design ka kaam CSS karta hai.',
  },
  'fc-css': {
    say: 'CSS stands for Cascading Style Sheets. It controls how HTML looks, including colours, spacing, layout and responsiveness for different screen sizes. For example, a rule can make every button blue.',
    hinglish: 'CSS ka full form Cascading Style Sheets hai. Agar HTML ghar ka dhancha hai to CSS uska paint, furniture ki jagah aur decoration hai. Isse tum colour, spacing, layout aur mobile ya desktop par kaisa dikhega, ye sab control karte ho. Cascading ka matlab hai ki jab ek se zyada rules lagein, to ek order se decide hota hai ki kaunsa jeetega.',
  },
  'fc-iife': {
    say: 'IIFE stands for Immediately Invoked Function Expression. It is a function that is defined and called right away, and because of that it creates a private scope, so its variables do not leak into the global scope.',
    hinglish: 'IIFE ka full form Immediately Invoked Function Expression hai. Matlab function banao aur usi waqt chala do, alag se call karne ki zarurat nahi. Ye ek private kamre jaisa hai: function ke andar ke variables bahar kisi ko dikhte nahi, isliye global scope gandi nahi hoti. Purane JavaScript mein modules se pehle ye bahut use hota tha.',
  },
  'fc-npm': {
    say: 'npm is commonly expanded as Node Package Manager, although officially it is not an acronym. It is the tool and the registry we use to install and share JavaScript packages. For example, I run npm install fastify to add a library to my project.',
    hinglish: 'npm ko log Node Package Manager bolte hain, haalaki officially ye acronym nahi hai. Ise mobile ke app store jaisa samjho, lekin JavaScript libraries ke liye. Tum npm install fastify likhte ho aur wo package download hoke project mein aa jaata hai. Saath mein ye registry bhi hai jahan log apne packages publish karte hain.',
  },
  'fc-hmr': {
    say: 'HMR stands for Hot Module Replacement. It is a development feature that swaps only the changed code into the running browser without a full reload, so you keep your page state. For example, in Vite I edit a component and see it change instantly.',
    hinglish: 'HMR ka full form Hot Module Replacement hai. Socho gaadi chalte chalte sirf ek purza badal diya jaaye, engine band na karna pade. Waise hi code badalte hi browser mein sirf wahi hissa update hota hai, poora page reload nahi hota. Isse form mein bhara hua data ya state bhi bana rehta hai. Vite mein ye dev time par bahut time bachata hai.',
  },
  'fc-seo': {
    say: 'SEO stands for Search Engine Optimization. It means making a site easy for search engines to find, read and rank. Good page titles, meaningful HTML and fast loading are common examples.',
    hinglish: 'SEO ka full form Search Engine Optimization hai. Matlab apni website ko aisa banana ki Google jaise search engine use aasani se dhoondh, samajh aur achhi rank de sake. Jaise dukaan ka board saaf likha ho aur raasta aasan ho to log zyada aate hain. Achhe title, sahi HTML tags aur fast loading isme help karte hain.',
  },
  'fc-svg': {
    say: 'SVG stands for Scalable Vector Graphics. It is an XML-based image format made of shapes instead of pixels, so it stays sharp at any size. Icons and logos are the typical use.',
    hinglish: 'SVG ka full form Scalable Vector Graphics hai. Normal image pixels se bani hoti hai, zoom karo to dhundhli ho jaati hai. SVG shapes aur lines ke formula se bani hoti hai, isliye kitna bhi bada karo wo sharp rehti hai. Isliye icons aur logos ke liye best hai. Ye XML text hoti hai, to CSS aur JavaScript se bhi badal sakte ho.',
  },
  'fc-rtk': {
    say: 'RTK stands for Redux Toolkit. It is the official and simpler way to write Redux, with helpers like createSlice and configureStore, and RTK Query for fetching and caching API data. It removes most of the boilerplate of old Redux.',
    hinglish: 'RTK ka full form Redux Toolkit hai. Purane Redux mein bahut boilerplate code likhna padta tha. Redux Toolkit uska official aur aasan tarika hai. Isme createSlice se reducer aur actions ek saath ban jaate hain, configureStore se store set hota hai, aur RTK Query API data fetch aur cache karne ka kaam sambhalta hai. Isliye aajkal Redux ke liye yahi recommend hota hai.',
  },
  'fc-a11y': {
    say: 'a11y is short for Accessibility: the letter a, then 11 letters, then y. It means building sites that people with disabilities can use, for example with a screen reader or only a keyboard. Alt text on images and labels on form fields are basic examples.',
    hinglish: 'a11y ka matlab Accessibility hai: a ke baad 11 letters aur phir y, isliye ye short naam bana. Idea ye hai ki website har kisi ke liye kaam kare, jaise jo dekh nahi sakte aur screen reader use karte hain, ya jo mouse ki jagah sirf keyboard chalate hain. Images par alt text aur form fields par label lagana simple examples hain.',
  },
  'fc-i18n': {
    say: 'i18n is short for Internationalization: the letter i, then 18 letters, then n. It means designing an app so it can support many languages and regions. For example, showing dates and currency in the format the user expects.',
    hinglish: 'i18n ka matlab Internationalization hai: i ke baad 18 letters aur phir n. Matlab app is tarah banana ki baad mein kai bhasha aur desh ke liye aasani se chale. Jaise text translation file se aaye, aur date ya currency user ke region ke hisaab se dikhe. Text ko code mein hardcode nahi karte, yahi iska main rule hai.',
  },
  'fc-jwt': {
    say: 'JWT stands for JSON Web Token. It is a signed token with three parts: header, payload and signature. The server verifies the signature to trust the claims inside, so it knows who the user is without a session lookup. The payload is only encoded, not encrypted, so I never put secrets in it.',
    hinglish: 'JWT ka full form JSON Web Token hai. Ise ek sealed ID card samjho jis par server ka stamp, yaani signature, laga hai. Isme teen hisse hote hain: header, payload aur signature. Server bas stamp check karta hai aur samajh jaata hai ki tum kaun ho, session dhoondhne ki zarurat nahi. Dhyan rakho, payload koi bhi padh sakta hai, isliye usme password ya secret kabhi mat daalo.',
  },
  'fc-cors': {
    say: 'CORS stands for Cross-Origin Resource Sharing. It is a browser rule that blocks a page from one origin from calling an API on another origin, unless the API allows it through response headers. The server decides who is allowed, so an API on port 7777 must allow the frontend origin on port 5050.',
    hinglish: 'CORS ka full form Cross-Origin Resource Sharing hai. Socho society ka guard hai jo bahar ke logon ko bina permission andar nahi jaane deta. Browser wahi guard hai: agar tumhara frontend ek origin par hai aur API doosre origin par, to browser request tab tak rokta hai jab tak server headers mein permission na de. Fix server par hota hai, jaise frontend ka origin allow karna.',
  },
  'fc-csrf': {
    say: 'CSRF stands for Cross-Site Request Forgery. It is an attack where another site tricks your logged-in browser into sending a request to a site you trust. It works because cookies are sent automatically, and SameSite cookies and CSRF tokens defend against it.',
    hinglish: 'CSRF ka full form Cross-Site Request Forgery hai. Socho tumne bank mein login kar rakha hai aur kisi evil site par ek hidden form tumhare naam se transfer request bhej deta hai. Browser cookie apne aap bhej deta hai, isliye bank ko lagta hai request tumne hi ki. Bachav ke liye SameSite cookies aur CSRF token use karte hain.',
  },
  'fc-xss': {
    say: 'XSS stands for Cross-Site Scripting. It is an attack where someone gets their JavaScript to run on your page, usually through unescaped user input, and it can steal tokens or act as the user. I prevent it by escaping output and using a CSP.',
    hinglish: 'XSS ka full form Cross-Site Scripting hai. Maan lo kisi ne comment box mein script tag likh diya aur tumne use bina escape kiye page par dikha diya. Ab wo script har visitor ke browser mein chalegi aur token chura sakti hai ya user ban kar kaam kar sakti hai. Bachav: output escape karo aur CSP header lagao.',
  },
  'fc-sqli': {
    say: 'SQLi stands for SQL Injection. It is an attack where user input gets treated as SQL code and changes the query, for example typing OR 1=1 into a login box. The fix is parameterized queries, and never building SQL by gluing strings.',
    hinglish: 'SQLi ka full form SQL Injection hai. Socho form mein naam ki jagah koi aisa text daal deta hai jo query ka hissa ban jaata hai, jaise login box mein OR 1=1. Ab query ka matlab hi badal jaata hai aur bina password ke login ho sakta hai. Bachne ke liye parameterized queries use karo, aur SQL string ko input se jod kar mat banao.',
  },
  'fc-rbac': {
    say: 'RBAC stands for Role-Based Access Control. Permissions are given to roles like USER and ADMIN, and people are assigned roles. The server checks the role on every protected route, for example only ADMIN can open the admin page.',
    hinglish: 'RBAC ka full form Role-Based Access Control hai. Office mein jaise manager ko zyada access milta hai aur intern ko kam, waise hi yahan permissions seedha logon ko nahi, roles ko milti hain, jaise USER ya ADMIN. Phir har user ko role de dete hain. Server har protected route par role check karta hai, jaise sirf ADMIN hi /admin khol sakta hai.',
  },
  'fc-oauth': {
    say: 'OAuth stands for Open Authorization. It is a standard that lets an app act on your behalf at another service without ever getting your password. Login with Google is the common example, or a calendar app getting read-only access to your Google Calendar.',
    hinglish: 'OAuth ka full form Open Authorization hai. Socho tum hotel ko apni gaadi ki chaabi nahi dete, valet key dete ho jo sirf gaadi park karne ke kaam aati hai. OAuth mein bhi app ko tumhara password nahi milta, bas limited permission wala token milta hai. Login with Google isi se chalta hai.',
  },
  'fc-otp': {
    say: 'OTP stands for One-Time Password. It is a code that is valid for only one use and a short time, and it is used to prove you control a phone or email. A 6 digit SMS code is the usual example.',
    hinglish: 'OTP ka full form One-Time Password hai. Ye ek aisa code hai jo sirf ek baar aur thodi der ke liye kaam karta hai. Jaise movie ka ticket sirf ek baar scan hota hai. Isse ye prove hota hai ki phone ya email tumhare paas hi hai. Jaise 6 digit ka SMS code login ke waqt aata hai.',
  },
  'fc-mfa': {
    say: 'MFA stands for Multi-Factor Authentication. It means logging in with two or more kinds of proof: something you know, something you have, or something you are. For example, a password plus a code from an authenticator app.',
    hinglish: 'MFA ka full form Multi-Factor Authentication hai. Matlab login ke liye ek se zyada tarah ka proof. Jaise ATM mein card (jo tumhare paas hai) aur PIN (jo tumhe pata hai) dono lagte hain. Waise hi password ke saath authenticator app ka code. Agar password leak ho bhi jaye, to doosra factor na hone par koi login nahi kar paata.',
  },
  'fc-sso': {
    say: 'SSO stands for Single Sign-On. It means one login works across several apps, so you sign in once and get access to all of them. For example, one company account for email, chat and HR tools.',
    hinglish: 'SSO ka full form Single Sign-On hai. Socho office mein ek hi ID card se gate, cafeteria aur lab sab khul jaate hain. Waise hi ek baar login karo aur kai apps mein alag se login nahi karna padta. Jaise company ke ek account se email, chat aur HR tool teeno chalte hain. Isse users ko password yaad rakhna kam padta hai.',
  },
  'fc-mpin': {
    say: 'MPIN stands for Mobile Personal Identification Number. It is a short numeric PIN used to unlock a mobile app or confirm actions, often set up after an OTP login. A 4 or 6 digit PIN to open a banking app is the usual example.',
    hinglish: 'MPIN ka full form Mobile Personal Identification Number hai. Ye ek chhota numeric PIN hota hai, jaise 4 ya 6 digit, jo mobile app kholne ya kisi action ko confirm karne ke liye use hota hai. Aksar pehle OTP se login hota hai aur phir MPIN set karte hain, taaki roz OTP ka jhanjhat na ho. Banking apps mein ye bahut common hai.',
  },
  'fc-ssl': {
    say: 'SSL stands for Secure Sockets Layer. It is the old encryption protocol that TLS replaced. People still say SSL certificate, but what a website really uses today is a TLS certificate.',
    hinglish: 'SSL ka full form Secure Sockets Layer hai. Ye internet par data ko encrypt karne ka purana protocol tha, jise ab TLS ne replace kar diya hai. Phir bhi log aadat se SSL certificate bolte hain, jabki asal mein wo TLS certificate hota hai. Jaise phone ko log abhi bhi mobile ke bajaye purane naam se bula lete hain. Interview mein ye difference bata do.',
  },
  'fc-hsts': {
    say: 'HSTS stands for HTTP Strict Transport Security. It is a response header that tells browsers to always use HTTPS for your site, which stops downgrade attacks. For example, Strict-Transport-Security with max-age 31536000 keeps that rule for a year.',
    hinglish: 'HSTS ka full form HTTP Strict Transport Security hai. Server ek header bhejta hai jo browser ko bolta hai: is site par hamesha HTTPS se hi aana, HTTP se kabhi nahi. Isse koi beech mein HTTP par downgrade karwa kar data chura nahi sakta. Jaise max-age=31536000 ka matlab hai ek saal tak ye yaad rakhna.',
  },
  'fc-csp': {
    say: 'CSP stands for Content Security Policy. It is a response header that lists which sources a page is allowed to load scripts, styles and images from. It limits the damage of XSS, for example default-src self allows only your own origin.',
    hinglish: 'CSP ka full form Content Security Policy hai. Ye ek guest list jaisi hai: server header mein batata hai ki page kin sources se script, style aur images load kar sakta hai. Agar koi attacker script inject kar bhi de aur wo allowed list mein nahi hai, to browser use chalne nahi deta. Isliye XSS ka nuksan kam hota hai. default-src self ka matlab sirf apna origin allowed.',
  },
  'fc-sha': {
    say: 'SHA stands for Secure Hash Algorithm. It is a family of one-way hash functions, where the same input always gives the same fixed-size output and you cannot reverse it. SHA-256 is the common one, and I can store the hash of a refresh token instead of the token itself.',
    hinglish: 'SHA ka full form Secure Hash Algorithm hai. Ye ek meat grinder jaisa hai: cheez daalo to keema nikalta hai, lekin keema se wapas asli cheez nahi ban sakti. Same input ka output hamesha same aur fixed size ka hota hai. SHA-256 sabse common hai. Refresh token seedha DB mein rakhne ki jagah uska hash rakhte hain, taaki DB leak ho to bhi token safe rahe.',
  },
  'fc-hmac': {
    say: 'HMAC stands for Hash-based Message Authentication Code. It is a hash combined with a secret key, which proves a message was not changed and that it came from someone who has the key. HS256 JWTs are signed this way, and webhook signatures use it too.',
    hinglish: 'HMAC ka full form Hash-based Message Authentication Code hai. Isme message ka hash ek secret key ke saath banta hai. Socho letter par aisi seal lagi hai jo sirf wahi bana sakta hai jiske paas key hai. Receiver wahi key se seal dobara banata hai aur match karta hai, to pata chal jaata hai message badla nahi aur sahi bande se aaya. HS256 JWT aur webhook signatures mein use hota hai.',
  },
  'fc-ddos': {
    say: 'DDoS stands for Distributed Denial of Service. It is an attack where many machines flood a service with traffic so real users cannot use it. Rate limiting and a CDN help, and a typical example is thousands of bots hitting one login endpoint.',
    hinglish: 'DDoS ka full form Distributed Denial of Service hai. Socho ek chhoti dukaan ke bahar hazaaron nakli customers khade ho jaayen, to asli customers andar hi nahi aa paate. Waise hi bahut saari machines ek server par request ki baadh la deti hain aur server down ho jaata hai. Rate limiting aur CDN se iska asar kam kar sakte hain.',
  },
  'fc-pii': {
    say: 'PII stands for Personally Identifiable Information. It is any data that can identify a person, such as name, phone, email or address. It needs extra care in storage and logs, so for example I never log a phone number or a password.',
    hinglish: 'PII ka full form Personally Identifiable Information hai. Matlab aisa data jisse kisi insaan ko pehchana ja sake, jaise naam, phone number, email ya address. Ye data leak ho to user ka seedha nuksan hota hai. Isliye isko store karte waqt aur logs mein extra dhyan rakhte hain, jaise phone number ya password kabhi log mein print nahi karte.',
  },
  'fc-owasp': {
    say: 'OWASP stands for Open Worldwide Application Security Project, which was earlier called the Open Web Application Security Project. It is a non-profit that publishes security guides, and the best known is the OWASP Top 10 list of common web risks, such as injection and broken access control.',
    hinglish: 'OWASP ka full form Open Worldwide Application Security Project hai, pehle ise Open Web Application Security Project kehte the. Ye ek non-profit hai jo web security ke guides banata hai. Sabse famous OWASP Top 10 hai, jo sabse common web risks ki list hai, jaise injection aur broken access control. Developers is list se seekhte hain ki kin galtiyon se bachna hai.',
  },
  'fc-ci-cd': {
    say: 'CI/CD stands for Continuous Integration and Continuous Delivery, or sometimes Continuous Deployment. CI automatically builds and tests every code change, and CD automatically delivers or deploys the tested change to an environment. For example, a push to main runs the tests and then deploys to staging.',
    hinglish: 'CI/CD ka full form Continuous Integration aur Continuous Delivery (ya Deployment) hai. Ye ek factory ki assembly line jaisa hai. CI mein har code push par build aur tests apne aap chalte hain. CD mein test pass hone ke baad code apne aap staging ya production par chala jaata hai. Isse galtiyan jaldi pakdi jaati hain aur release manual kaam se bachta hai.',
  },
  'fc-sdk': {
    say: 'SDK stands for Software Development Kit. It is a bundle of libraries, tools and documentation that helps you build software for a platform or a service. The Android SDK and the Firebase SDK are common examples.',
    hinglish: 'SDK ka full form Software Development Kit hai. Ise ek toolbox samjho jisme kisi platform ya service ke liye app banane ki sab cheezein milti hain: libraries, tools aur docs. Jaise Android app banane ke liye Android SDK, ya Firebase use karne ke liye Firebase SDK. Isse tumhe sab kuch zero se likhna nahi padta.',
  },
  'fc-ide': {
    say: 'IDE stands for Integrated Development Environment. It is a code editor with extra tools like debugging, build support and refactoring all in one place. VS Code, WebStorm and Android Studio are examples.',
    hinglish: 'IDE ka full form Integrated Development Environment hai. Simple editor sirf text likhne deta hai, lekin IDE ek poori workshop jaisi hai jisme code likhna, debug karna, build karna aur refactor karna sab ek hi jagah hota hai. VS Code, WebStorm aur Android Studio iske examples hain. Isse kaam fast hota hai aur galtiyan jaldi pakdi jaati hain.',
  },
  'fc-cli': {
    say: 'CLI stands for Command Line Interface. It means using a program by typing commands instead of clicking buttons. For example, I use git commit with a message from the terminal.',
    hinglish: 'CLI ka full form Command Line Interface hai. Matlab program ko mouse se click karne ki jagah terminal mein command type karke chalana. Jaise git commit -m "message". Ye ATM ke buttons ki jagah bank ko seedha likh kar bolne jaisa hai. Developers ko ye fast lagta hai aur scripts mein automate bhi ho jaata hai.',
  },
  'fc-gui': {
    say: 'GUI stands for Graphical User Interface. It is a visual interface made of windows, buttons and icons that you use with a mouse or touch. A normal desktop app is an example.',
    hinglish: 'GUI ka full form Graphical User Interface hai. Ye wo interface hai jisme windows, buttons aur icons dikhte hain aur tum mouse ya touch se kaam karte ho. Jaise phone ki screen par icons tap karna. CLI mein command likhni padti hai, GUI mein bas click karna hota hai, isliye aam users ke liye ye aasan hai.',
  },
  'fc-vcs': {
    say: 'VCS stands for Version Control System. It is a tool that records changes to files over time, so you can go back to an older version and work with other people safely. Git with GitHub is the most common example.',
    hinglish: 'VCS ka full form Version Control System hai. Socho game mein save points hote hain, jab galti ho jaaye to purane save par wapas ja sakte ho. VCS code ke saath wahi karta hai: har badlav record hota hai, tum purane version par ja sakte ho aur team ke saath ek hi code par kaam kar sakte ho. Git sabse common VCS hai, aur GitHub uska online platform.',
  },
  'fc-pr': {
    say: 'PR stands for Pull Request. It is a request to merge your branch into another branch, where teammates review the changes before they are merged. For example, I open a PR from feature/login into main.',
    hinglish: 'PR ka full form Pull Request hai. Matlab tum apni branch ka code main branch mein milane ki request daalte ho, aur teammates pehle use review karte hain. Jaise exam ki copy jama karne se pehle teacher check kare. Isse bugs merge hone se pehle pakde jaate hain. Jaise feature/login branch se main ke liye PR kholna.',
  },
  'fc-yaml': {
    say: 'YAML stands for YAML Ain\'t Markup Language, and it was originally Yet Another Markup Language. It is a human-friendly format for config files that uses indentation to show structure. GitHub Actions and Docker Compose files are written in YAML.',
    hinglish: 'YAML ka full form YAML Ain\'t Markup Language hai, shuru mein ye Yet Another Markup Language tha. Ye config files likhne ka insaano ke liye padhne mein aasan format hai, jisme structure indentation, yaani spaces, se dikhta hai. GitHub Actions aur Docker Compose ki files YAML mein hoti hain. Dhyan rakho, indentation galat hui to file toot jaati hai.',
  },
  'fc-uat': {
    say: 'UAT stands for User Acceptance Testing. It is the final testing stage where real users or the client confirm that the software does what they need before release. For example, the client tests the new dashboard on staging and signs off.',
    hinglish: 'UAT ka full form User Acceptance Testing hai. Ye release se pehle ka aakhri testing stage hai jisme asli users ya client check karte hain ki software unki zarurat ke hisaab se kaam kar raha hai ya nahi. Jaise ghar banne ke baad owner khud ghoom kar dekhta hai aur bolta hai haan theek hai. Client staging par dashboard test karke sign off deta hai.',
  },
  'fc-qa': {
    say: 'QA stands for Quality Assurance. It is the work of making sure software meets quality standards, through testing and by improving the process. For example, a QA engineer writes test cases and finds bugs.',
    hinglish: 'QA ka full form Quality Assurance hai. Matlab ye ensure karna ki software sahi quality ka bane, testing se aur achhe process se. Jaise factory mein har product ship hone se pehle check hota hai. QA engineer test cases likhta hai, bugs dhoondhta hai aur team ko batata hai, taaki users tak kharab cheez na pahunche.',
  },
  'fc-sdlc': {
    say: 'SDLC stands for Software Development Life Cycle. It describes the stages software goes through: planning, design, development, testing, deployment and maintenance. For example, Agile runs these stages in short repeating cycles.',
    hinglish: 'SDLC ka full form Software Development Life Cycle hai. Ye software ki poori zindagi ke stages hain: planning, design, development, testing, deployment aur maintenance. Jaise ghar banane mein pehle naksha, phir construction, phir check aur phir rehna aur repair. Agile mein yahi stages chhote chhote cycles mein baar baar chalte hain.',
  },
};
