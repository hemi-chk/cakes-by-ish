import type { Settings } from "./types";

// Mock settings until D1 lands. Values in [square brackets] are placeholders the client still has to
// supply (open item "bank details", "deposit percentage") and must not ship.
const mockSettings: Settings = {
  whatsappNumber: "447792607251",
  bankDetails: {
    accountName: "[Account name]",
    bank: "[Bank]",
    sortCode: "[00-00-00]",
    accountNumber: "[00000000]",
  },
  depositPercent: 50,
};

export async function getSettings(): Promise<Settings> {
  return mockSettings;
}
