export const API_URL: string =
  (import.meta.env.VITE_API_URL as string | undefined) || '/api'

export interface ApiUser {
  id: number
  email: string
  picture?: string
}

export type Tier = 'free' | 'cloud' | 'onprem'

export interface Subscription {
  id: number
  tier: Tier
  validUntil: string
  autoRenew?: boolean
  hasSavedCard?: boolean
  cardLast4?: string | null
  cardType?: string | null
  licenseKey?: string | null
  onpremUpdatesUntil?: string | null
}

export interface SubscriptionSnapshot {
  subscription: Subscription | null
  instance: Instance | null
  dashfreeCreated?: boolean
  sumupConfigured?: boolean
}

export interface Instance {
  id?: number
  name: string
  domainstate: string
  certstate: string
  dockerstate: string
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  })
  let data: any = null
  try {
    data = await res.json()
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    throw new ApiError(res.status, data?.error || data?.message || `HTTP ${res.status}`)
  }
  return data as T
}

/** Works unauthenticated too: a 401 body still carries googleClientId. */
export async function getMe(): Promise<{ user: ApiUser | null; googleClientId?: string }> {
  const res = await fetch(`${API_URL}/auth/me`, { credentials: 'include' })
  const data = await res.json().catch(() => ({}))
  return { user: res.ok ? (data.user ?? null) : null, googleClientId: data.googleClientId }
}

export const login = (idToken: string) =>
  request<{ user: ApiUser }>('/auth/login', { method: 'POST', body: JSON.stringify({ idToken }) })

export const logout = () => request<unknown>('/auth/logout', { method: 'POST' })

export const checkName = (name: string) =>
  request<{ name: string; available: boolean }>(`/instance/check-name?name=${encodeURIComponent(name)}`)

export const getSubscription = () => request<SubscriptionSnapshot>('/subscription')

/** Rechnungsadresse. Either `name` or `company` is required. */
export interface BillingAddress {
  company: string
  name: string
  street: string
  addressLine2: string
  postalCode: string
  city: string
  countryCode: string
  vatId: string
  buyerReference: string
  vatIdVerified?: boolean
}

export const EMPTY_BILLING_ADDRESS: BillingAddress = {
  company: '',
  name: '',
  street: '',
  addressLine2: '',
  postalCode: '',
  city: '',
  countryCode: 'DE',
  vatId: '',
  buyerReference: '',
}

export type TaxCategory = 'S' | 'AE' | 'E'

export interface BillingCheckout {
  checkoutId: string
  plan: 'cloud' | 'onprem'
  /** Gross amount charged, e.g. "9.90" */
  amount: string
  netAmount: string
  taxAmount: string
  taxRate: number
  taxCategory: TaxCategory
  taxLabel: string
  currency: string
  recurring: boolean
}

export const createBillingCheckout = (
  plan: 'cloud' | 'onprem',
  name?: string,
  billingAddress?: BillingAddress,
) =>
  request<BillingCheckout>('/billing/checkout', {
    method: 'POST',
    body: JSON.stringify({ plan, name, billingAddress }),
  })

export const getBillingAddress = () =>
  request<{ address: BillingAddress | null; countries: Record<string, string> }>('/billing/address')

export const saveBillingAddress = (address: BillingAddress) =>
  request<{ address: BillingAddress }>('/billing/address', {
    method: 'PUT',
    body: JSON.stringify(address),
  })

export interface Invoice {
  id: number
  invoiceNumber: string
  issueDate: string
  deliveryDate: string | null
  periodStart: string | null
  periodEnd: string | null
  plan: 'cloud' | 'onprem'
  description: string
  currency: string
  netAmount: number
  taxRate: number
  taxAmount: number
  grossAmount: number
  taxCategory: TaxCategory
}

export const listInvoices = () => request<{ invoices: Invoice[] }>('/billing/invoices')

/** PDF = ZUGFeRD 2 / Factur-X (EN 16931, PDF/A-3), XML = XRechnung 3.0 (CII). */
export const invoiceDownloadUrl = (id: number, kind: 'pdf' | 'xml') =>
  `${API_URL}/billing/invoices/${id}/${kind}`

export const confirmBillingCheckout = (checkoutId: string) =>
  request<{ status: 'PAID' | 'PENDING' } & Partial<SubscriptionSnapshot>>('/billing/confirm', {
    method: 'POST',
    body: JSON.stringify({ checkoutId }),
  })

export const switchToFree = (name?: string) =>
  request<{ message: string } & SubscriptionSnapshot>('/subscription/switch-free', {
    method: 'POST',
    body: JSON.stringify({ name }),
  })

export const cancelAutoRenew = () =>
  request<{ message: string; subscription: Subscription }>('/subscription/cancel', { method: 'POST' })

export const resumeAutoRenew = () =>
  request<{ message: string; subscription: Subscription }>('/subscription/resume', { method: 'POST' })

export const bookFree = (name: string) =>
  request<{ subscription: Subscription; instance: Instance; dashfreeCreated?: boolean }>('/subscription', {
    method: 'POST',
    body: JSON.stringify({ tier: 'free', name }),
  })

export const extendSubscription = () =>
  request<{ message: string; subscription: Subscription }>('/subscription/extend', { method: 'POST' })

export const getInstance = () => request<{ instance: Instance | null }>('/instance')

export interface OAuthAuthorizeContext {
  authenticated: boolean
  googleClientId?: string
  user: ApiUser | null
  client: {
    clientId: string
    clientName: string
    origin: string
  }
  params: {
    clientId: string
    redirectUri: string
    responseType: string
    scope: string
    state: string
    codeChallenge: string | null
    codeChallengeMethod: string | null
    nonce: string | null
  }
}

export function getOAuthAuthorize(search: string): Promise<OAuthAuthorizeContext> {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  params.set('format', 'json')
  return request<OAuthAuthorizeContext>(`/oauth/authorize?${params.toString()}`, {
    headers: { Accept: 'application/json' },
  })
}

export function postOAuthAuthorize(payload: {
  client_id?: string
  redirect_uri: string
  response_type?: string
  scope?: string
  state?: string
  code_challenge?: string | null
  code_challenge_method?: string | null
  nonce?: string | null
  action: 'allow' | 'deny'
}): Promise<{ ok: boolean; code?: string; redirectUrl: string }> {
  return request<{ ok: boolean; code?: string; redirectUrl: string }>('/oauth/authorize', {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
}

export const NAME_RE = /^(?!-)[a-z0-9-]{3,63}(?<!-)$/

export type BugComponent =
  | 'pos-android'
  | 'pos-web'
  | 'backoffice'
  | 'server'
  | 'hardware'
  | 'website'
  | 'general'

export type BugSeverity = 'low' | 'normal' | 'high' | 'critical'

export type BugStatus = 'open' | 'in_progress' | 'resolved' | 'closed' | 'wontfix'

export interface BugReport {
  id: number
  googleAuthId: number
  userEmail?: string
  title: string
  description: string
  component: BugComponent
  severity: BugSeverity
  status: BugStatus
  appVersion: string | null
  adminNote: string | null
  createdAt: string
  updatedAt: string
}

export const listBugReports = (scope?: 'all' | 'mine') =>
  request<{ bugs: BugReport[]; isAdmin: boolean }>(
    scope ? `/bugs?scope=${encodeURIComponent(scope)}` : '/bugs',
  )

export const createBugReport = (payload: {
  title: string
  description: string
  component: BugComponent
  severity: BugSeverity
  appVersion?: string
}) =>
  request<{ bug: BugReport; telegramSent: boolean }>('/bugs', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const updateBugReport = (
  id: number,
  patch: { status?: BugStatus; adminNote?: string | null },
) =>
  request<{ bug: BugReport }>(`/bugs/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })

export const isExtendEligible = (validUntil: string) =>
  new Date(validUntil).getTime() - Date.now() <= 90 * 24 * 3600 * 1000


/** The backend returns the avatar as raw base64; turn it into a usable img src. */
export function pictureSrc(picture?: string): string | undefined {
  if (!picture) return undefined
  if (/^(data:|https?:|\/)/.test(picture)) return picture
  const mime = picture.startsWith('iVBOR')
    ? 'image/png'
    : picture.startsWith('R0lGOD')
      ? 'image/gif'
      : picture.startsWith('UklGR')
        ? 'image/webp'
        : 'image/jpeg'
  return `data:${mime};base64,${picture}`
}

