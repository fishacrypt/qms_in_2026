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
  contractInteractions: number;
  transactionHashes: string[];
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
  let params: Record<string, string | number> = { page_size: 50 };
  let pages = 0;

  while (pages < PAGE_LIMIT) {
    const query = new URLSearchParams(
      Object.entries(params).map(([key, value]) => [key, String(value)]),
    );
    const response = await fetch(
      `${EXPLORER_API}/addresses/${address}/transactions?${query.toString()}`,
      { headers: { accept: "application/json" } },
    );
    if (!response.ok) {
      throw new Error(response.status === 404
        ? "The QMSScan explorer could not find this address."
        : `QMSScan request failed (${response.status}). Please try again shortly.`);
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
  const successful = rows.filter((tx) => tx.status !== "error");
  const sentWei = sent.reduce((sum, tx) => sum + BigInt(tx.value || "0"), 0n);
  const activeDays = new Set(rows.map((tx) => tx.timestamp.slice(0, 10)));
  const activeMonths = new Set(rows.map((tx) => tx.timestamp.slice(0, 7)));
  const ordered = [...rows].sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  const contracts = new Set(
    successful
      .filter((tx) => tx.to?.hash && tx.to.hash.toLowerCase() !== address && tx.value === "0")
      .map((tx) => tx.to!.hash!.toLowerCase()),
  );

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
    contractInteractions: contracts.size,
    transactionHashes: rows.map((tx) => tx.hash),
    explorerUrl: `https://testnet.qmsscan.io/address/${address}`,
    partial,
  };
}
