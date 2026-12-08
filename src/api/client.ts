// Tiny API client. Works with both backends (Node/Express and FastAPI) – they share the same API.
// Set NEXT_PUBLIC_API_URL (e.g. https://api.yourshop.com/api) for production; otherwise "/api" is used and
// next.config.ts forwards it when BACKEND_URL is configured.
import { getItem, setItem, removeItem } from '../lib/storage';
import type { OrderAddress, PincodeResult, ProductDetail, ProductsResponse } from '../types';

const BASE = process.env.NEXT_PUBLIC_API_URL || '/api';
export const hasShopApi = process.env.NEXT_PUBLIC_HAS_SHOP_API === 'true';
const TOKEN_KEY = 'fitside_token';

const getToken = (): string | null => getItem(TOKEN_KEY);
export const setToken = (t: string | null | undefined): void => (t ? setItem(TOKEN_KEY, t) : removeItem(TOKEN_KEY));

export class ApiError extends Error {
  status: number;
  detail: string;
  unavailable: boolean;

  constructor(status: number, detail: string, unavailable = false) {
    super(detail);
    this.status = status;
    this.detail = detail;
    this.unavailable = unavailable; // true when the server can't be reached at all
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
}

async function request<T = unknown>(path: string, { method = 'GET', body, auth = false }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'Server unreachable', true);
  }

  let data: unknown = null;
  try { data = await res.json(); } catch {
    // our API always answers with JSON – anything else (a 404 page, index.html, a proxy error) means "no backend here"
    throw new ApiError(res.status, 'Server unavailable', true);
  }
  if (!res.ok) {
    const d = data as { detail?: unknown } | null;
    const detail = d && typeof d.detail === 'string' ? d.detail : 'Request failed';
    throw new ApiError(res.status, detail, res.status >= 500);
  }
  return data as T;
}

type QueryValue = string | number | boolean | null | undefined | (string | number)[];

const qs = (params: Record<string, QueryValue> = {}): string => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, Array.isArray(v) ? v.join(',') : String(v));
  });
  const s = p.toString();
  return s ? `?${s}` : '';
};

interface Credentials {
  identifier: string;
  password: string;
  name?: string;
}

export const api = {
  health: () => request('/health'),

  // products
  products: (params?: Record<string, QueryValue>) => request<ProductsResponse>(`/products${qs(params)}`),
  product: (id: number | string) => request<ProductDetail>(`/products/${id}`),
  filters: () => request('/products/filters'),

  // delivery
  checkPincode: (pincode: string) => request<PincodeResult>(`/delivery/check${qs({ pincode })}`),

  // auth
  login: ({ identifier, password }: Credentials) => request('/auth/login', { method: 'POST', body: { identifier, password } }),
  register: ({ identifier, password, name }: Credentials) => request('/auth/register', { method: 'POST', body: { identifier, password, name } }),
  me: () => request('/auth/me', { auth: true }),
  /** the login popup has no sign-up screen: unknown email addresses are registered on the fly */
  async loginOrRegister(credentials: Credentials) {
    try {
      return await this.login(credentials);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return this.register(credentials);
      throw e;
    }
  },

  // cart (needs login)
  cart: () => request('/cart', { auth: true }),
  addToCart: (productId: number | string, size: string, quantity = 1) => request('/cart', { method: 'POST', auth: true, body: { productId, size, quantity } }),
  updateCartItem: (itemId: string, quantity: number) => request(`/cart/${itemId}`, { method: 'PATCH', auth: true, body: { quantity } }),
  removeCartItem: (itemId: string) => request(`/cart/${itemId}`, { method: 'DELETE', auth: true }),
  clearCart: () => request('/cart', { method: 'DELETE', auth: true }),

  // orders (needs login)
  createOrder: (address: OrderAddress) => request('/orders', { method: 'POST', auth: true, body: { address } }),
  orders: () => request('/orders', { auth: true }),
  order: (id: string) => request(`/orders/${id}`, { auth: true }),
};
