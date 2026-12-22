const EXPLORER_API = "https://testnet.qmsscan.io/api/v2";
const YEAR_START = Date.parse("2026-01-01T00:00:00.000Z");
const YEAR_END = Date.parse("2027-01-01T00:00:00.000Z");
const PAGE_LIMIT = 100;

type ExplorerTransaction = {
  hash: string;
  timestamp: string;
  from?: { hash?: string };
  to?: { hash?: string } | null;
  value?: string;
  status?: string;
  block_number?: number;
  fee?: { value?: string };
};

type ExplorerPage<T> = {
  items?: T[];
  next_page_params?: Record<string, string | number> | null;
};

export type WalletYearStats = {
  address: string;
  totalTransactions: number;
  sentTransactions: number;
  receivedTransactions: number;
  qmsSent: string;
  activeDays: number;
  activeMonths: number;
  firstActivity: string | null;
  latestActivity: string | null;
  transactionHashes: string[];
  monthlyActivity: { month: string; count: number; sent: number; received: number }[];
  largestOutgoing: { hash: string; qms: string; timestamp: string } | null;
  longestActiveStreak: number;
  explorerUrl: string;
  partial: boolean;
};

function formatQms(wei: bigint): string {
  const whole = wei / 10n ** 18n;
  const fraction = (wei % 10n ** 18n).toString().padStart(18, "0").slice(0, 4);
  return fraction === "0000" ? whole.toString() : `${whole}.${fraction.replace(/0+$/, "")}`;
}

async function fetchYearTransactions(address: string) {
  const rows: ExplorerTransaction[] = [];
  let params: Record<string, string | number> | null = null;
  let pages = 0;

  while (pages < PAGE_LIMIT) {
    const query = params ? new URLSearchParams(
      Object.entries(params).map(([key, value]) => [key, String(value)]),
    ) : null;
    const endpoint = `${EXPLORER_API}/addresses/${address}/transactions`;
    const response = await fetch(
      query ? `${endpoint}?${query.toString()}` : endpoint,
      { headers: { accept: "application/json" } },
    );
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 240);
      throw new Error(response.status === 404
        ? "The QMSScan explorer could not find this address."
        : `QMSScan request failed (${response.status})${detail ? `: ${detail}` : ""}. Please try again shortly.`);
    }
    const page = (await response.json()) as ExplorerPage<ExplorerTransaction>;
    const items = page.items ?? [];
    if (!items.length) break;

    let olderThanYear = false;
    for (const tx of items) {
      const time = Date.parse(tx.timestamp);
      if (Number.isFinite(time) && time >= YEAR_START && time < YEAR_END) rows.push(tx);
      if (Number.isFinite(time) && time < YEAR_START) olderThanYear = true;
    }
    pages += 1;
    if (olderThanYear || !page.next_page_params) break;
    params = page.next_page_params;
  }

  return { rows, partial: pages >= PAGE_LIMIT };
}

export async function getWalletYearStats(rawAddress: string): Promise<WalletYearStats> {
  const address = rawAddress.trim().toLowerCase();
  const { rows, partial } = await fetchYearTransactions(address);
  const sent = rows.filter((tx) => tx.from?.hash?.toLowerCase() === address);
  const received = rows.filter((tx) => tx.to?.hash?.toLowerCase() === address);
  const sentWei = sent.filter((tx) => tx.status !== "error").reduce((sum, tx) => sum + BigInt(tx.value || "0"), 0n);
  const activeDays = new Set(rows.map((tx) => tx.timestamp.slice(0, 10)));
  const activeMonths = new Set(rows.map((tx) => tx.timestamp.slice(0, 7)));
  const ordered = [...rows].sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  const monthlyActivity = Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, "0");
    const monthRows = rows.filter((tx) => tx.timestamp.slice(5, 7) === month);
    return {
      month,
      count: monthRows.length,
      sent: monthRows.filter((tx) => tx.from?.hash?.toLowerCase() === address).length,
      received: monthRows.filter((tx) => tx.to?.hash?.toLowerCase() === address).length,
    };
  });
  const largest = sent
    .filter((tx) => tx.status !== "error")
    .reduce<ExplorerTransaction | null>((best, tx) =>
      !best || BigInt(tx.value || "0") > BigInt(best.value || "0") ? tx : best, null);
  const activeDateValues = [...new Set(rows.map((tx) => tx.timestamp.slice(0, 10)))]
    .sort((a, b) => a.localeCompare(b));
  let longestActiveStreak = 0;
  let currentStreak = 0;
  let previousDay = -1;
  for (const date of activeDateValues) {
    const day = Date.parse(`${date}T00:00:00.000Z`) / 86400000;
    currentStreak = day === previousDay + 1 ? currentStreak + 1 : 1;
    longestActiveStreak = Math.max(longestActiveStreak, currentStreak);
    previousDay = day;
  }

  return {
    address,
    totalTransactions: rows.length,
    sentTransactions: sent.length,
    receivedTransactions: received.length,
    qmsSent: formatQms(sentWei),
    activeDays: activeDays.size,
    activeMonths: activeMonths.size,
    firstActivity: ordered[0]?.timestamp ?? null,
    latestActivity: ordered[ordered.length - 1]?.timestamp ?? null,
    transactionHashes: rows.map((tx) => tx.hash),
    monthlyActivity,
    largestOutgoing: largest ? { hash: largest.hash, qms: formatQms(BigInt(largest.value || "0")), timestamp: largest.timestamp } : null,
    longestActiveStreak,
    explorerUrl: `https://testnet.qmsscan.io/address/${address}`,
    partial,
  };
}
