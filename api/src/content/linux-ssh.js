// Concept questions for the Linux & SSH track.

const linux = (q) => ({ type: 'concept', topic: 'linux-ssh/linux-essentials', tags: ['linux'], ...q });
const ssh = (q) => ({ type: 'concept', topic: 'linux-ssh/ssh-and-remote', tags: ['linux', 'ssh'], ...q });

const questions = [
  linux({
    id: 'linux-file-permissions',
    difficulty: 'easy',
    title: 'Linux file permissions and chmod',
    prompt: 'How do Linux file permissions work? What does chmod 755 mean?',
    shortAnswer: 'Each file has read, write and execute rights for the owner, the group and others. chmod 755 means owner rwx, group r-x, others r-x.',
    answer:
      'Permissions are shown as rwxr-xr-x: three groups of three for user (owner), group and others. r = read (4), w = write (2), x = execute (1), and you add them per group. So 7 = rwx, 6 = rw-, 5 = r-x, 4 = r--. chmod 755 gives the owner full access and everyone else read and execute, which is typical for scripts and directories. chmod 644 is typical for normal files and chmod 600 means only the owner can read and write, which is required for SSH private keys. chown changes the owner and group. For a directory, x means you can enter it.',
    example: '$ ls -l deploy.sh\n-rwxr-xr-x 1 omkar dev 120 Dec 1 deploy.sh\n$ chmod 600 ~/.ssh/id_ed25519\n$ chmod +x deploy.sh\n$ sudo chown www-data:www-data /var/www/app',
    useCase: 'SSH refuses to use a private key that other users can read, so you must chmod 600 it.',
    followUp: 'What does the sticky bit or setuid do? What is umask? Why is chmod 777 a bad idea?',
    hints: ['r=4, w=2, x=1. Add them for each of owner, group and others.'],
  }),

  linux({
    id: 'linux-common-commands',
    difficulty: 'easy',
    title: 'Everyday Linux commands',
    prompt: 'List the Linux commands you use daily for navigating files, searching, and viewing logs.',
    shortAnswer: 'ls, cd, pwd, cp, mv, rm, mkdir, cat, less, head, tail -f, grep, find, du, df, ps, top, kill.',
    answer:
      'Navigation and files: pwd, ls -la, cd, mkdir -p, cp -r, mv, rm -r (careful, there is no recycle bin). Viewing: cat, less, head, tail, and tail -f to follow a log live. Searching: grep -rn "text" . searches inside files, find . -name "*.log" searches by name. Disk: df -h shows free space, du -sh * shows folder sizes. Processes: ps aux, top or htop, kill PID, kill -9 PID as a last resort. Network: curl, ping, ss -tulpn to see listening ports. Help: man command or command --help.',
    example: 'tail -f /var/log/nginx/error.log\ngrep -rn "ECONNREFUSED" ./logs | head\nfind . -name "*.log" -mtime +7\ndf -h && du -sh /var/log/*',
    useCase: 'Production is slow: you SSH in, run top to see the busy process, df -h to check the disk is not full, and tail -f the app log to watch errors arrive.',
    followUp: 'What is the difference between kill and kill -9? How do you find which process is using port 3000?',
    hints: ['Think about the last time you debugged a server: what did you look at first?'],
  }),

  linux({
    id: 'linux-pipes-redirect',
    difficulty: 'medium',
    title: 'Pipes and redirection',
    prompt: 'What do the pipe | and the redirection operators >, >> and 2>&1 do?',
    shortAnswer: 'A pipe sends one command\'s output into the next. > writes output to a file (overwrite), >> appends, 2>&1 merges errors into normal output.',
    answer:
      'Every program has standard input (0), standard output (1) and standard error (2). The pipe | connects the output of the left command to the input of the right one, so small tools combine into powerful ones. > sends stdout to a file and overwrites it, >> appends instead, < reads a file as input. 2> redirects only errors, and 2>&1 sends errors to the same place as normal output. /dev/null throws output away. Chaining: && runs the next command only if the first succeeded, || only if it failed, and ; runs it regardless.',
    example: "cat access.log | grep ' 500 ' | wc -l          # count 500 errors\nnode app.js >> app.log 2>&1 &                  # run in background, log everything\nnpm test && npm run build                      # build only if tests pass",
    useCase: 'A cron job redirects both output and errors into a log file, so a failing run can be investigated later.',
    followUp: 'What is the difference between stdout and stderr? What does nohup do?',
    hints: ['Think of a pipe as a tube between two commands.'],
  }),

  linux({
    id: 'linux-processes-systemd',
    difficulty: 'medium',
    title: 'Processes, services and systemd',
    prompt: 'How do you run an app as a service on Linux so it starts on boot and restarts on crash?',
    shortAnswer: 'Write a systemd unit file and manage it with systemctl. systemd starts it at boot and restarts it if it fails.',
    answer:
      'A process started in your SSH session dies when you log out. For production, create a systemd service: a unit file in /etc/systemd/system/ that says what to run, as which user, with which environment, and Restart=always. Then reload and enable it. systemctl start, stop, restart and status control it, and journalctl -u name -f shows its logs. A process manager such as PM2 does a similar job for Node apps, and Docker with a restart policy is another option.',
    example: '# /etc/systemd/system/crackit-api.service\n[Unit]\nDescription=Crackit API\nAfter=network.target\n[Service]\nUser=deploy\nWorkingDirectory=/srv/crackit/api\nEnvironmentFile=/srv/crackit/api/.env\nExecStart=/usr/bin/node src/index.js\nRestart=always\n[Install]\nWantedBy=multi-user.target\n\n$ sudo systemctl daemon-reload\n$ sudo systemctl enable --now crackit-api\n$ journalctl -u crackit-api -f',
    useCase: 'The server reboots after a kernel update at 3 am. Because the service is enabled, the API is back up by itself.',
    followUp: 'What is the difference between systemctl enable and start? How is PM2 different from systemd?',
    hints: ['What keeps the app alive after you close the terminal?'],
  }),

  linux({
    id: 'linux-users-sudo',
    difficulty: 'medium',
    title: 'Users, sudo and least privilege',
    prompt: 'Why should you not run your app as root, and how do users, groups and sudo work?',
    shortAnswer: 'root can do anything, so a bug or hack gives full control. Run apps as a normal user and use sudo only for admin tasks.',
    answer:
      'root (UID 0) bypasses all permission checks. If an app runs as root and is compromised, the attacker owns the machine. Create a dedicated user for each service with only the access it needs. Users belong to groups, and file permissions can be given to a group. sudo lets an allowed user run one command as root, is logged, and is controlled by /etc/sudoers (edit it with visudo). On servers, disable direct root SSH login and use key-based login for a normal admin user.',
    example: '$ sudo adduser deploy\n$ sudo usermod -aG sudo deploy      # allow sudo\n$ sudo -u deploy npm start          # run as that user\n$ id deploy                         # show uid and groups',
    useCase: 'The web app runs as the user "deploy" and can write only to its own folder, so a vulnerability cannot read /etc or other apps.',
    followUp: 'What is the difference between su and sudo? How do you disable root login over SSH (PermitRootLogin no)?',
    hints: ['If the app is hacked, what can the attacker do as that user?'],
  }),

  ssh({
    id: 'ssh-what-is',
    difficulty: 'easy',
    title: 'What is SSH?',
    prompt: 'What is SSH and how do you connect to a remote Linux server?',
    shortAnswer: 'Secure Shell: an encrypted way to log in to and run commands on a remote machine, on port 22 by default.',
    answer:
      'SSH replaces insecure tools like telnet by encrypting everything between you and the server, including your password or key. You connect with ssh user@host. The client first checks the server host key (and asks you to trust it the first time, saving it in known_hosts), then authenticates you with a password or, better, a key pair. Besides a shell, SSH also carries file copy (scp, sftp, rsync over ssh), port forwarding and can be used by Git. The default port is 22 and can be changed with -p.',
    example: '$ ssh ubuntu@203.0.113.10\n$ ssh -p 2222 -i ~/.ssh/crackit.pem ubuntu@my-server.com\n$ scp ./build.zip ubuntu@203.0.113.10:/tmp/',
    useCase: 'After creating a cloud VM, SSH is how you log in to install Node, set up Nginx and start your app.',
    followUp: 'What is the known_hosts file and what does a "host key changed" warning mean?',
    hints: ['It is like telnet but encrypted.'],
  }),

  ssh({
    id: 'ssh-keys',
    difficulty: 'medium',
    title: 'SSH key-based authentication',
    prompt: 'How does SSH key authentication work and why is it better than a password?',
    shortAnswer: 'You keep a private key and put the matching public key on the server. The server challenges you and only the private key can answer. Passwords cannot be guessed or leaked this way.',
    answer:
      'ssh-keygen creates a key pair. The private key stays secret on your machine (ideally protected with a passphrase). The public key goes into ~/.ssh/authorized_keys on the server. When you connect, the server sends a challenge that only the holder of the private key can sign, and the private key itself never travels over the network. This defeats password guessing and brute force, and lets you disable password login completely. Rules: private key permission 600, ~/.ssh directory 700, never share or commit the private key, and use ed25519 keys.',
    example: '$ ssh-keygen -t ed25519 -C "me@laptop"\n$ ssh-copy-id ubuntu@203.0.113.10\n$ ssh ubuntu@203.0.113.10          # no password needed\n\n# /etc/ssh/sshd_config\nPasswordAuthentication no\nPermitRootLogin no',
    useCase: 'A GitHub Actions workflow deploys over SSH using a dedicated deploy key stored as an encrypted secret, so no one types a password.',
    followUp: 'What is ssh-agent? What if someone steals your private key? Why use a passphrase?',
    hints: ['Which key is secret and which one is safe to share?'],
  }),

  ssh({
    id: 'ssh-config-tunnel',
    difficulty: 'medium',
    title: 'SSH config, port forwarding and jump hosts',
    prompt: 'How do you simplify SSH with ~/.ssh/config, and what is SSH port forwarding?',
    shortAnswer: 'The config file stores short aliases for hosts. Port forwarding (a tunnel) sends a local port through SSH to reach a service that is not publicly exposed.',
    answer:
      '~/.ssh/config lets you define a Host alias with the address, user, key and port, so "ssh prod" replaces a long command. Local port forwarding (-L) makes a port on your laptop reach a port on or behind the server through the encrypted tunnel, which is a safe way to open a database that is not exposed to the internet. A jump host (bastion, ProxyJump) lets you reach servers in a private network by hopping through one hardened public server.',
    example: '# ~/.ssh/config\nHost prod\n  HostName 203.0.113.10\n  User ubuntu\n  IdentityFile ~/.ssh/crackit.pem\n\n$ ssh prod\n$ ssh -L 5433:localhost:5432 prod      # use localhost:5433 as the remote Postgres\n$ ssh -J bastion ubuntu@10.0.1.25',
    useCase: 'The production database only listens on a private address. A developer opens a tunnel to run a query from a local tool without exposing the database publicly.',
    followUp: 'What is the difference between -L and -R forwarding? Why use a bastion host?',
    hints: ['A tunnel carries a port through the encrypted SSH connection.'],
  }),

  ssh({
    id: 'ssh-harden-server',
    difficulty: 'hard',
    title: 'Hardening an SSH server',
    prompt: 'What steps do you take to secure a new Linux server that is reachable over SSH?',
    shortAnswer: 'Use keys only, disable root and password login, enable a firewall, install fail2ban, and keep the system updated.',
    answer:
      'Create a normal sudo user and copy your public key to it. In /etc/ssh/sshd_config set PasswordAuthentication no and PermitRootLogin no, then restart sshd (keep a second session open so you cannot lock yourself out). Enable a firewall (ufw) that allows only SSH, HTTP and HTTPS. Install fail2ban to ban IPs that fail logins repeatedly. Turn on automatic security updates. Optionally change the SSH port or restrict it to known IPs, which only reduces log noise and is not real security. In the cloud, also restrict the security group so port 22 is open only to your IP.',
    example: '$ sudo ufw allow OpenSSH && sudo ufw allow 80,443/tcp && sudo ufw enable\n$ sudo apt install fail2ban unattended-upgrades\n$ sudo sshd -t && sudo systemctl restart ssh',
    useCase: 'A new public VM receives thousands of bot login attempts within hours. With keys only and fail2ban, those attempts cannot succeed.',
    followUp: 'Why keep a second SSH session open while changing sshd_config? What does the cloud security group add beyond ufw?',
    hints: ['Remove the ways an attacker can guess in: passwords and root.'],
  }),
];

module.exports = { questions };
