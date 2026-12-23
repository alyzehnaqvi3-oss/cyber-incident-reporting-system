import {
  Fish, Bug, UserX, Banknote, Fingerprint, MessageSquareWarning, DatabaseZap, Share2, HelpCircle
} from "lucide-react";

export const CATEGORIES = [
  { name: "Phishing", icon: Fish, hint: "Fake emails, SMS or links trying to steal information" },
  { name: "Malware / Ransomware", icon: Bug, hint: "Viruses, spyware or files locked for ransom" },
  { name: "Account Hacking", icon: UserX, hint: "Social media, email or other account taken over" },
  { name: "Online Financial Fraud", icon: Banknote, hint: "Scams, unauthorized transactions or payment fraud" },
  { name: "Identity Theft", icon: Fingerprint, hint: "Personal documents or identity misused" },
  { name: "Cyber Harassment", icon: MessageSquareWarning, hint: "Threats, stalking, blackmail or bullying online" },
  { name: "Data Breach", icon: DatabaseZap, hint: "Personal or business data leaked or exposed" },
  { name: "Social Media Fraud", icon: Share2, hint: "Fake pages, impersonation or giveaway scams" },
  { name: "Other", icon: HelpCircle, hint: "Any other cyber incident" }
];
export const CATEGORY_NAMES = CATEGORIES.map(c => c.name);
export const categoryIcon = name => CATEGORIES.find(c => c.name === name)?.icon || HelpCircle;

export const STATUSES = ["Submitted", "Under Review", "In Progress", "Resolved", "Rejected"];
export const STATUS_FLOW = ["Submitted", "Under Review", "In Progress", "Resolved"];
export const STATUS_COLORS = {
  Submitted: "#60a5fa",
  "Under Review": "#fbbf24",
  "In Progress": "#a78bfa",
  Resolved: "#34d399",
  Rejected: "#f87171"
};

export const SEVERITIES = ["Low", "Medium", "High", "Critical"];
export const SEVERITY_COLORS = { Low: "#34d399", Medium: "#fbbf24", High: "#fb923c", Critical: "#f87171" };
export const SEVERITY_HINTS = {
  Low: "Minor issue, no loss",
  Medium: "Some impact or risk",
  High: "Serious impact or loss",
  Critical: "Ongoing threat or major loss"
};

export const CHART_COLORS = ["#3b82f6", "#22d3ee", "#a78bfa", "#34d399", "#fbbf24", "#fb923c", "#f87171", "#f472b6", "#94a3b8"];

export const MAX_FILES = 5;
export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const ACCEPTED_FILES = "image/png,image/jpeg,image/webp,image/gif,application/pdf,text/plain";
