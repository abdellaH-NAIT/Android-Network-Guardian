export type ThreatCategory =
  | "C2 Server"
  | "Botnet"
  | "Tor Exit Node"
  | "Scanner"
  | "Phishing"
  | "Ransomware"
  | "Cryptominer"
  | "Brute Force"
  | "DDoS";

export type ThreatEntry = {
  ip: string;
  category: ThreatCategory;
  description: string;
  riskScore: number;
  country: string;
  isp: string;
  tags: string[];
};

export const THREAT_INTEL_DB: ThreatEntry[] = [
  // C2 Servers
  { ip: "185.220.101.47", category: "C2 Server", description: "Cobalt Strike C2 beacon server", riskScore: 98, country: "RU", isp: "Frantech Solutions", tags: ["cobalt-strike", "apt", "c2"] },
  { ip: "194.165.16.11", category: "C2 Server", description: "AsyncRAT command & control", riskScore: 95, country: "NL", isp: "Serverius AS", tags: ["asyncrat", "rat", "c2"] },
  { ip: "45.142.212.100", category: "C2 Server", description: "Emotet botnet C2 infrastructure", riskScore: 97, country: "DE", isp: "Contabo GmbH", tags: ["emotet", "banking-trojan", "c2"] },
  { ip: "91.108.4.253", category: "C2 Server", description: "Trickbot C2 server", riskScore: 96, country: "UA", isp: "Kievline LLC", tags: ["trickbot", "banking-trojan", "c2"] },
  { ip: "23.106.122.253", category: "C2 Server", description: "Qbot C2 communication endpoint", riskScore: 94, country: "US", isp: "Psychz Networks", tags: ["qbot", "banking-trojan", "c2"] },
  { ip: "5.188.206.201", category: "C2 Server", description: "RedLine Stealer C2 panel", riskScore: 93, country: "RU", isp: "Selectel Ltd", tags: ["redline", "stealer", "c2"] },
  { ip: "185.234.218.23", category: "C2 Server", description: "Remcos RAT C2 server", riskScore: 91, country: "BG", isp: "Neterra Ltd", tags: ["remcos", "rat", "c2"] },

  // Botnets
  { ip: "87.121.86.171", category: "Botnet", description: "Mirai botnet variant C2 node", riskScore: 90, country: "PL", isp: "Atman Sp. z o.o.", tags: ["mirai", "iot-botnet"] },
  { ip: "89.248.167.131", category: "Botnet", description: "ZLoader botnet distribution point", riskScore: 88, country: "NL", isp: "Quasi Networks Ltd", tags: ["zloader", "loader", "botnet"] },
  { ip: "62.233.50.11", category: "Botnet", description: "XorDDoS Linux botnet node", riskScore: 85, country: "CZ", isp: "Digital Ocean", tags: ["xorddos", "linux", "botnet"] },
  { ip: "193.32.162.125", category: "Botnet", description: "Necurs botnet spam relay", riskScore: 83, country: "RO", isp: "Hosting Services Inc", tags: ["necurs", "spam", "botnet"] },
  { ip: "109.94.209.24", category: "Botnet", description: "Dridex botnet injection point", riskScore: 89, country: "HU", isp: "3 in 1 Hosting", tags: ["dridex", "banking", "botnet"] },

  // Tor Exit Nodes
  { ip: "185.220.101.34", category: "Tor Exit Node", description: "High-bandwidth Tor exit relay", riskScore: 60, country: "DE", isp: "Frantech Solutions", tags: ["tor", "anonymizer"] },
  { ip: "185.220.101.45", category: "Tor Exit Node", description: "Tor exit node - frequent abuse", riskScore: 65, country: "DE", isp: "Frantech Solutions", tags: ["tor", "anonymizer"] },
  { ip: "199.249.230.87", category: "Tor Exit Node", description: "Quintex Alliance Consulting Tor relay", riskScore: 55, country: "US", isp: "Quintex Alliance", tags: ["tor", "anonymizer"] },
  { ip: "104.244.72.115", category: "Tor Exit Node", description: "Tor Project exit node", riskScore: 58, country: "SE", isp: "IPredator AB", tags: ["tor", "anonymizer"] },
  { ip: "162.247.74.201", category: "Tor Exit Node", description: "Abuse.ch tracked Tor exit", riskScore: 70, country: "US", isp: "Calyx Internet", tags: ["tor", "anonymizer", "abuse-ch"] },
  { ip: "51.75.33.120", category: "Tor Exit Node", description: "French Tor exit frequently used in attacks", riskScore: 72, country: "FR", isp: "OVH SAS", tags: ["tor", "anonymizer"] },

  // Scanners
  { ip: "71.6.135.131", category: "Scanner", description: "Shodan.io internet scanner", riskScore: 30, country: "US", isp: "Shodan", tags: ["shodan", "scanner", "benign"] },
  { ip: "71.6.146.185", category: "Scanner", description: "Shodan Siphon crawler node", riskScore: 30, country: "US", isp: "Shodan", tags: ["shodan", "scanner"] },
  { ip: "80.82.77.33", category: "Scanner", description: "Shadowserver Foundation scanner", riskScore: 25, country: "DE", isp: "Leaseweb", tags: ["shadowserver", "scanner", "benign"] },
  { ip: "89.248.172.16", category: "Scanner", description: "Mass internet port scan node", riskScore: 55, country: "NL", isp: "Quasi Networks Ltd", tags: ["scanner", "mass-scan"] },
  { ip: "198.20.69.74", category: "Scanner", description: "Censys.io research scanner", riskScore: 28, country: "US", isp: "Censys Inc", tags: ["censys", "scanner", "benign"] },
  { ip: "45.155.205.233", category: "Scanner", description: "Aggressive SSH brute-force scanner", riskScore: 82, country: "RU", isp: "PJSC Rostelecom", tags: ["scanner", "brute-force", "ssh"] },
  { ip: "141.98.10.56", category: "Scanner", description: "Persistent vulnerability scanner", riskScore: 78, country: "LU", isp: "Neterra Ltd", tags: ["scanner", "vuln-scan"] },

  // Phishing
  { ip: "185.53.90.19", category: "Phishing", description: "Microsoft 365 phishing kit host", riskScore: 92, country: "RO", isp: "M247 Ltd Romania", tags: ["phishing", "microsoft", "credential-theft"] },
  { ip: "46.101.90.205", category: "Phishing", description: "Banking credential phishing server", riskScore: 94, country: "DE", isp: "DigitalOcean LLC", tags: ["phishing", "banking", "credential-theft"] },
  { ip: "159.65.160.106", category: "Phishing", description: "PayPal phishing infrastructure", riskScore: 91, country: "SG", isp: "DigitalOcean LLC", tags: ["phishing", "paypal", "credential-theft"] },
  { ip: "178.128.50.55", category: "Phishing", description: "Google login phishing page host", riskScore: 89, country: "NL", isp: "DigitalOcean LLC", tags: ["phishing", "google", "credential-theft"] },
  { ip: "104.248.145.79", category: "Phishing", description: "AWS credential harvester", riskScore: 93, country: "US", isp: "DigitalOcean LLC", tags: ["phishing", "aws", "cloud"] },

  // Ransomware
  { ip: "185.220.103.5", category: "Ransomware", description: "LockBit ransomware affiliate server", riskScore: 99, country: "RU", isp: "Frantech Solutions", tags: ["lockbit", "ransomware", "apt"] },
  { ip: "77.91.68.10", category: "Ransomware", description: "BlackCat/ALPHV ransomware C2", riskScore: 99, country: "IR", isp: "Noyan Abr Arvan", tags: ["blackcat", "alphv", "ransomware"] },
  { ip: "193.42.33.117", category: "Ransomware", description: "Conti ransomware exfil server", riskScore: 99, country: "RU", isp: "Selectel Ltd", tags: ["conti", "ransomware", "exfil"] },
  { ip: "5.206.224.167", category: "Ransomware", description: "REvil/Sodinokibi payment portal", riskScore: 98, country: "UA", isp: "Uaservers.net", tags: ["revil", "sodinokibi", "ransomware"] },
  { ip: "91.215.153.65", category: "Ransomware", description: "Ryuk ransomware dropper server", riskScore: 97, country: "RU", isp: "Kolpinskoe JSC", tags: ["ryuk", "ransomware"] },

  // Cryptominers
  { ip: "45.9.148.125", category: "Cryptominer", description: "XMRig Monero mining pool proxy", riskScore: 70, country: "NL", isp: "Hosting Solutions Int", tags: ["xmrig", "monero", "cryptominer"] },
  { ip: "163.172.149.120", category: "Cryptominer", description: "Coinhive-style browser cryptojacker", riskScore: 75, country: "FR", isp: "Online SAS", tags: ["coinhive", "browser-miner", "cryptominer"] },
  { ip: "104.21.16.174", category: "Cryptominer", description: "Unauthorized mining pool endpoint", riskScore: 68, country: "US", isp: "Cloudflare Inc", tags: ["mining-pool", "cryptominer"] },

  // Brute Force
  { ip: "1.179.144.41", category: "Brute Force", description: "RDP brute force attack source", riskScore: 87, country: "TH", isp: "Triple T Broadband", tags: ["rdp", "brute-force"] },
  { ip: "141.98.81.136", category: "Brute Force", description: "SSH credential stuffing server", riskScore: 84, country: "RO", isp: "M247 Ltd", tags: ["ssh", "brute-force", "credential-stuffing"] },
  { ip: "45.227.255.51", category: "Brute Force", description: "FTP/SMTP brute force origin", riskScore: 81, country: "BR", isp: "Locaweb Servicos", tags: ["ftp", "smtp", "brute-force"] },
  { ip: "122.166.183.20", category: "Brute Force", description: "Telnet/IoT credential brute forcer", riskScore: 80, country: "IN", isp: "BSNL India", tags: ["telnet", "iot", "brute-force"] },
  { ip: "218.92.0.56", category: "Brute Force", description: "High-volume SSH attack campaigns", riskScore: 86, country: "CN", isp: "Chinanet Jiangsu Province", tags: ["ssh", "brute-force", "cn"] },

  // DDoS
  { ip: "195.54.160.149", category: "DDoS", description: "Booter/stresser attack origin", riskScore: 88, country: "RU", isp: "TimeWeb Ltd", tags: ["ddos", "booter", "stresser"] },
  { ip: "149.28.101.90", category: "DDoS", description: "Mirai-variant DDoS amplification node", riskScore: 85, country: "JP", isp: "Vultr Holdings LLC", tags: ["mirai", "ddos", "amplification"] },
  { ip: "205.185.116.150", category: "DDoS", description: "NTP amplification attack reflector", riskScore: 82, country: "US", isp: "Frantech Solutions", tags: ["ntp", "amplification", "ddos"] },
  { ip: "176.9.99.97", category: "DDoS", description: "DNS flood attack infrastructure", riskScore: 83, country: "DE", isp: "Hetzner Online AG", tags: ["dns-flood", "ddos"] },
];

export const THREAT_IPS = new Set(THREAT_INTEL_DB.map((e) => e.ip));

export function lookupIp(ip: string): ThreatEntry | null {
  return THREAT_INTEL_DB.find((e) => e.ip === ip) ?? null;
}
