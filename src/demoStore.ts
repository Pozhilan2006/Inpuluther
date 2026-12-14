export type DemoApplication = {
  id: string;
  campaignId: string;
  campaignName: string;
  creatorId: string;
  creatorName: string;
  proposedPayment: number;
  submittedAt: string;
  status: "Applied" | "Under Review" | "Shortlisted" | "Accepted" | "Rejected";
  deliverableUrl: string;
  deliverableStatus: "Not Submitted" | "Submitted" | "Approved" | "Rejected";
};

export type DemoCampaign = {
  id: string;
  name: string;
  brandId: string;
  brandName: string;
  status: "Draft" | "Active" | "Paused" | "Completed";
  budget: number;
  spent: number;
  deadline: string;
};

export type DemoPayment = {
  id: string;
  applicationId: string;
  campaignId: string;
  campaignName: string;
  creatorId: string;
  creatorName: string;
  amount: number;
  status: "In Escrow" | "Approved" | "Paid" | "Disputed";
};

export type DemoStore = {
  campaigns: DemoCampaign[];
  applications: DemoApplication[];
  payments: DemoPayment[];
  messages: DemoMessage[];
  socialAccounts: DemoSocialAccount[];
  budgetAllocations: BudgetAllocation[];
};

export type DemoMessage = {
  id: string;
  brandId: string;
  creatorId: string;
  senderId: string;
  text: string;
  timestamp: string;
  readBy: string[];
};

export type DemoSocialAccount = {
  platform: "Instagram" | "YouTube" | "TikTok" | "Facebook";
  username: string;
  status: "Connected" | "Not connected";
  followers: number;
  views: number;
  engagement: number;
  lastSync: string;
};

export type BudgetAllocation = {
  campaignId: string;
  creatorId: string;
  creatorName: string;
  amount: number;
};

const KEY = "collabry-demo-store-v1";

const seed: DemoStore = {
  campaigns: [
    { id: "camp-glow", name: "Summer Glow Collection", brandId: "brand-promoter1", brandName: "Northstar Labs", status: "Active", budget: 1800000, spent: 1240000, deadline: "2026-08-28" },
    { id: "camp-movement", name: "Everyday Movement", brandId: "brand-promoter1", brandName: "Northstar Labs", status: "Active", budget: 1280000, spent: 590000, deadline: "2026-09-12" },
    { id: "camp-home", name: "Future of Home", brandId: "brand-promoter1", brandName: "Northstar Labs", status: "Draft", budget: 920000, spent: 220000, deadline: "2026-09-30" },
  ],
  applications: [
    { id: "app-maya-glow", campaignId: "camp-glow", campaignName: "Summer Glow Collection", creatorId: "c-maya", creatorName: "Maya Chen", proposedPayment: 240000, submittedAt: "2026-08-12", status: "Under Review", deliverableUrl: "", deliverableStatus: "Not Submitted" },
    { id: "app-sofia-glow", campaignId: "camp-glow", campaignName: "Summer Glow Collection", creatorId: "c-sofia", creatorName: "Sofia Patel", proposedPayment: 180000, submittedAt: "2026-08-12", status: "Shortlisted", deliverableUrl: "", deliverableStatus: "Not Submitted" },
  ],
  payments: [
    { id: "pay-maya-glow", applicationId: "app-maya-glow", campaignId: "camp-glow", campaignName: "Summer Glow Collection", creatorId: "c-maya", creatorName: "Maya Chen", amount: 240000, status: "In Escrow" },
  ],
  messages: [
    { id: "msg-seed-1", brandId: "brand-promoter1", creatorId: "c-maya", senderId: "brand-promoter1", text: "Could you share a draft for the Summer Glow reel?", timestamp: "2026-12-14T09:30:00.000Z", readBy: ["brand-promoter1", "c-maya"] },
    { id: "msg-seed-2", brandId: "brand-promoter1", creatorId: "c-maya", senderId: "c-maya", text: "Yes, I will add both vertical cuts by Friday.", timestamp: "2026-12-14T09:42:00.000Z", readBy: ["c-maya"] },
  ],
  socialAccounts: [
    { platform: "Instagram", username: "@aaravcreates", status: "Connected", followers: 1240000, views: 420000, engagement: 6.8, lastSync: "2026-12-14T09:00:00.000Z" },
    { platform: "YouTube", username: "@AaravCreates", status: "Connected", followers: 682000, views: 310000, engagement: 5.4, lastSync: "2026-12-14T09:00:00.000Z" },
    { platform: "TikTok", username: "", status: "Not connected", followers: 0, views: 0, engagement: 0, lastSync: "" },
    { platform: "Facebook", username: "", status: "Not connected", followers: 0, views: 0, engagement: 0, lastSync: "" },
  ],
  budgetAllocations: [],
};

export function getDemoStore(): DemoStore {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return JSON.parse(saved) as DemoStore;
  } catch {}
  localStorage.setItem(KEY, JSON.stringify(seed));
  return structuredClone(seed);
}

export function saveDemoStore(store: DemoStore) {
  localStorage.setItem(KEY, JSON.stringify(store));
}

export function createDemoCampaign(name: string) {
  const store = getDemoStore();
  const campaign: DemoCampaign = {
    id: `camp-${Date.now()}`,
    name,
    brandId: "brand-promoter1",
    brandName: "Northstar Labs",
    status: "Active",
    budget: 500000,
    spent: 0,
    deadline: "2026-10-15",
  };
  store.campaigns.unshift(campaign);
  saveDemoStore(store);
  return campaign;
}

export function applyToCampaign(campaign: DemoCampaign, creatorId = "c-aarav", creatorName = "Aarav Mehta") {
  const store = getDemoStore();
  if (store.applications.some(app => app.campaignId === campaign.id && app.creatorId === creatorId)) return false;
  store.applications.unshift({
    id: `app-${creatorId}-${campaign.id}`,
    campaignId: campaign.id,
    campaignName: campaign.name,
    creatorId,
    creatorName,
    proposedPayment: 220000,
    submittedAt: new Date().toISOString().slice(0, 10),
    status: "Applied",
    deliverableUrl: "",
    deliverableStatus: "Not Submitted",
  });
  saveDemoStore(store);
  return true;
}

export function updateApplicationStatus(applicationId: string, status: DemoApplication["status"]) {
  const store = getDemoStore();
  const app = store.applications.find(item => item.id === applicationId);
  if (!app) return;
  app.status = status;
  if (status === "Accepted" && !store.payments.some(payment => payment.applicationId === applicationId)) {
    store.payments.push({
      id: `pay-${applicationId}`,
      applicationId,
      campaignId: app.campaignId,
      campaignName: app.campaignName,
      creatorId: app.creatorId,
      creatorName: app.creatorName,
      amount: app.proposedPayment,
      status: "In Escrow",
    });
  }
  saveDemoStore(store);
}

export function submitDeliverable(applicationId: string, url: string) {
  const store = getDemoStore();
  const app = store.applications.find(item => item.id === applicationId);
  if (!app) return false;
  app.deliverableUrl = url;
  app.deliverableStatus = "Submitted";
  saveDemoStore(store);
  return true;
}

export function setDeliverableStatus(applicationId: string, status: "Approved" | "Rejected") {
  const store = getDemoStore();
  const app = store.applications.find(item => item.id === applicationId);
  if (!app) return;
  app.deliverableStatus = status;
  saveDemoStore(store);
}

export function setPaymentStatus(paymentId: string, status: DemoPayment["status"]) {
  const store = getDemoStore();
  const payment = store.payments.find(item => item.id === paymentId);
  if (!payment) return;
  payment.status = status;
  saveDemoStore(store);
}

export function sendDemoMessage(brandId: string, creatorId: string, senderId: string, text: string) {
  const store = getDemoStore();
  const message: DemoMessage = {
    id: `msg-${Date.now()}`,
    brandId,
    creatorId,
    senderId,
    text,
    timestamp: new Date().toISOString(),
    readBy: [senderId],
  };
  store.messages.push(message);
  saveDemoStore(store);
  return message;
}

export function markConversationRead(brandId: string, creatorId: string, readerId: string) {
  const store = getDemoStore();
  store.messages
    .filter(message => message.brandId === brandId && message.creatorId === creatorId)
    .forEach(message => {
      if (!message.readBy.includes(readerId)) message.readBy.push(readerId);
    });
  saveDemoStore(store);
}

export function getConversation(brandId: string, creatorId: string) {
  return getDemoStore().messages
    .filter(message => message.brandId === brandId && message.creatorId === creatorId)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

export function connectSocialAccount(platform: DemoSocialAccount["platform"], username: string) {
  const store = getDemoStore();
  const account = store.socialAccounts.find(item => item.platform === platform);
  if (!account) return;
  account.status = "Connected";
  account.username = username;
  if (!account.followers) account.followers = platform === "Instagram" ? 1240000 : platform === "YouTube" ? 682000 : platform === "TikTok" ? 390000 : 220000;
  if (!account.views) account.views = platform === "Instagram" ? 420000 : platform === "YouTube" ? 310000 : platform === "TikTok" ? 195000 : 145000;
  if (!account.engagement) account.engagement = platform === "Instagram" ? 6.8 : platform === "YouTube" ? 5.4 : platform === "TikTok" ? 9.1 : 4.2;
  saveDemoStore(store);
}

export function syncSocialAccount(platform: DemoSocialAccount["platform"]) {
  const store = getDemoStore();
  const account = store.socialAccounts.find(item => item.platform === platform);
  if (!account || account.status !== "Connected") return;
  account.followers = Math.round(account.followers * 1.002);
  account.views = Math.round(account.views * 1.003);
  account.engagement = Math.round((account.engagement + 0.1) * 10) / 10;
  account.lastSync = new Date().toISOString();
  saveDemoStore(store);
}

export function saveBudgetAllocation(campaignId: string, creatorId: string, creatorName: string, amount: number) {
  const store = getDemoStore();
  const existing = store.budgetAllocations.find(item => item.campaignId === campaignId && item.creatorId === creatorId);
  if (existing) existing.amount = amount;
  else store.budgetAllocations.push({ campaignId, creatorId, creatorName, amount });
  saveDemoStore(store);
}
