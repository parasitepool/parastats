export type OrderStatus =
  | 'pending'
  | 'in_mempool'
  | 'active'
  | 'fulfilled'
  | 'cancelled'
  | 'disconnected'
  | 'expired';

export type Review = 'clean' | 'flagged' | 'cleared';

export interface MiningStats {
  hashrate_1m: number;
  hashrate_5m: number;
  hashrate_15m: number;
  hashrate_1hr: number;
  hashrate_6hr: number;
  hashrate_1d: number;
  hashrate_7d: number;
  sps_1m: number;
  sps_5m: number;
  sps_15m: number;
  sps_1hr: number;
  accepted_shares: number;
  rejected_shares: number;
  accepted_work: number;
  rejected_work: number;
  delivered_hash_days: number;
  best_share: number | null;
  last_share: number | null;
}

export interface UpstreamTarget {
  endpoint: string;
  username: string;
  password: string | null;
}

export interface UpstreamTotals {
  users: number;
  orders: number;
  accepted_shares: number;
  rejected_shares: number;
  accepted_work: number;
  rejected_work: number;
  delivered_hash_days: number;
  best_share: number | null;
  last_share: number | null;
}

export interface DownstreamTotals {
  users: number;
  workers: number;
  accepted_shares: number;
  rejected_shares: number;
  accepted_work: number;
  rejected_work: number;
  delivered_hash_days: number;
  best_share: number | null;
  last_share: number | null;
}

interface RealtimeStats {
  hashrate_1m: number;
  hashrate_5m: number;
  hashrate_15m: number;
  hashrate_1hr: number;
  hashrate_6hr: number;
  hashrate_1d: number;
  hashrate_7d: number;
  sps_1m: number;
  sps_5m: number;
  sps_15m: number;
  sps_1hr: number;
  accepted_shares: number;
  rejected_shares: number;
  accepted_work: number;
  rejected_work: number;
  best_share: number | null;
  last_share: number | null;
}

export interface Connects1h {
  total: number;
  sessions: number;
  probes: number;
  rejects: number;
  pending: number;
}

export interface Disconnects1h {
  total: number;
  client: number;
  server: number;
  trim: number;
  rejects: number;
}

export interface UpstreamStats extends RealtimeStats {
  users: number;
  workers: number;
  /** All active orders, including sinks. */
  orders: number;
  pending: number;
  disconnected: number;
  disconnects_1h: number;
  totals: UpstreamTotals;
}

export interface DownstreamStats extends RealtimeStats {
  users: number;
  workers: number;
  sessions: number;
  idle: number;
  disconnected: number;
  connects_1h: Connects1h;
  disconnects_1h: Disconnects1h;
  totals: DownstreamTotals;
}

export interface WalletInfo {
  synced: boolean;
}

export interface RouterStatus {
  uptime_secs: number;
  block_count: number;
  recent_blocks: string[];
  hash_price: number;
  hash_value: number;
  difficulty_multiplier: number;
  total_capacity_hash_days: number;
  used_capacity_hash_days: number;
  halt: boolean;
  /** When true, connections spill to sink orders once every open bucket reaches its target. */
  pace: boolean;
  wallet: WalletInfo;
  /** Sum of target hashrates for active, unfulfilled bucket orders, in H/s. */
  target_hashrate: number;
  deficit_hashrate: number;
  surplus_hashrate: number;
  /** Active bucket orders. Sink orders are excluded; see upstream.orders for all active orders. */
  bucket_order_count: number;
  /** Active, unfulfilled bucket orders whose measured hashrate is below target. */
  starving_order_count: number;
  upstream: UpstreamStats;
  downstream: DownstreamStats;
  git_commit: string;
}

export interface SessionDetail {
  id: number;
  order_id: number;
  address: string;
  worker_name: string;
  username: string;
  enonce1: string;
  version_mask: string | null;
  remote_address: null;
  stats: MiningStats;
}

export interface OrderSummary {
  id: number;
  status: OrderStatus;
  review: Review;
  endpoint: string;
  username: string;
  /** Sink orders have no work target (null); bucket orders always do. */
  requested_hash_days: number | null;
  /** Target hashrate in H/s; null for sink orders. */
  target_hashrate: number | null;
  hashrate: number;
  delivered_hash_days: number;
  best_share: number | null;
  /** Tap that spawned this order, or null when the order was created directly. */
  tap_id: number | null;
}

export interface OrderDetail {
  id: number;
  status: OrderStatus;
  review: Review;
  upstream_target: UpstreamTarget;
  upstream_address: null;
  upstream_disconnects_total: number;
  requested_hash_days: number | null;
  /** Target hashrate in H/s; null for sink orders. */
  target_hashrate: number | null;
  hash_price: number | null;
  payment_address: string | null;
  payment_amount: number | null;
  /** Tap that spawned this order, or null when the order was created directly. */
  tap_id: number | null;
  txids: string[];
  created_at: number;
  created_at_height: number | null;
  upstream: MiningStats;
  downstream: MiningStats;
  sessions: SessionDetail[];
}

export interface RouterSessionDetail extends Omit<SessionDetail, 'remote_address'> {
  remote_address: string;
}

/** Raw router detail, before the public order route redacts IP addresses. */
export interface RouterOrderDetail extends Omit<OrderDetail, 'upstream_address' | 'sessions'> {
  upstream_address: string | null;
  sessions: RouterSessionDetail[];
}

/** A bucket order names its work; the server applies the current hashprice. */
export interface OrderRequest {
  upstream_target: UpstreamTarget;
  hash_days: number;
  /** Optional target hashrate in H/s. Omit for the router's 24-hour default. */
  hash_rate?: number;
}

export interface OrderResponse {
  order_id: number;
  payment_address: string;
  payment_amount: number;
  hash_price: number;
}

export type TapStatus = 'active' | 'cancelled';

/** A tap is a reusable payment address; each confirmed deposit becomes an order. */
export interface TapRequest {
  upstream_target: UpstreamTarget;
}

export interface TapResponse {
  tap_id: number;
  payment_address: string;
  upstream_target: UpstreamTarget;
}

export interface TapSummary {
  id: number;
  status: TapStatus;
  endpoint: string;
  username: string;
  payment_address: string;
  /** Number of orders spawned by confirmed deposits to this tap. */
  order_count: number;
}

export interface TapDetail {
  id: number;
  status: TapStatus;
  upstream_target: UpstreamTarget;
  payment_address: string;
  created_at: number;
  created_at_height: number;
  /** Order ids spawned by this tap, ascending. */
  orders: number[];
}

/** A used-capacity sample recorded by the local router capacity collector. */
export interface CapacityPoint {
  /** Unix epoch seconds. */
  timestamp: number;
  used_hash_days: number;
}

/** A bucket order's creation time, assembled server-side from order details. */
export interface OrderTimelinePoint {
  id: number;
  status: OrderStatus;
  /** Unix epoch seconds. */
  created_at: number;
  requested_hash_days: number;
  /** Live values from the order summary (not cached). */
  hashrate: number;
  best_share: number | null;
}
