import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import firebaseConfigJson from '../firebase-applet-config.json' with { type: 'json' };

const OWNER_EMAIL = (process.env.OWNER_EMAIL || 'venkatdev0807@gmail.com').trim().toLowerCase();
const DEFAULT_GOOGLE_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSeUlNzyZHoumpD78s3e6B4V0iF7lr2woVTniwlF7tnhMLVEgA/viewform?usp=header';

interface FirebaseConfigFile {
  apiKey?: string;
  projectId?: string;
  oAuthClientId?: string;
}

function loadFirebaseConfig(): FirebaseConfigFile {
  return firebaseConfigJson as FirebaseConfigFile;
}

export interface FormQuestionMap {
  name?: string;
  roleCompany?: string;
  rating?: string;
  quote?: string;
}

export interface GoogleFormConfig {
  formId: string;
  responderUri: string;
  editUri: string;
  formTitle: string;
  questionIds: FormQuestionMap;
  updatedAt: string;
}

export interface ReviewItem {
  id: string;
  source: 'google_form' | 'direct';
  responseId?: string;
  name: string;
  roleCompany: string;
  rating: number;
  quote: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

interface PortfolioStore {
  formConfig: GoogleFormConfig | null;
  sheetUrl: string | null;
  reviews: ReviewItem[];
  messages: ContactMessage[];
}

function isRunningServerless(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function resolveStoreLocation(): { dataDir: string; storePath: string; ephemeral: boolean } {
  const localDataDir = path.resolve(process.cwd(), 'data');
  const localStorePath = path.resolve(localDataDir, 'portfolio-store.json');

  if (!isRunningServerless()) {
    return { dataDir: localDataDir, storePath: localStorePath, ephemeral: false };
  }

  const tmpDataDir = path.resolve(os.tmpdir(), 'venkat-portfolio-data');
  const tmpStorePath = path.resolve(tmpDataDir, 'portfolio-store.json');
  return { dataDir: tmpDataDir, storePath: tmpStorePath, ephemeral: true };
}

let memoryStore: PortfolioStore | null = null;

function ensureStore(): PortfolioStore {
  const { dataDir, storePath } = resolveStoreLocation();
  if (!storePath.startsWith(dataDir + path.sep)) {
    throw new Error('Invalid store path');
  }

  if (!fs.existsSync(storePath)) {
    const seedPath = path.resolve(process.cwd(), 'data', 'portfolio-store.json');
    let initial: PortfolioStore = {
      formConfig: null,
      sheetUrl: null,
      reviews: [],
      messages: [],
    };
    if (fs.existsSync(seedPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(seedPath, 'utf8')) as Partial<PortfolioStore>;
        initial = {
          formConfig: parsed.formConfig ?? null,
          sheetUrl: typeof parsed.sheetUrl === 'string' ? parsed.sheetUrl : null,
          reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
          messages: Array.isArray(parsed.messages) ? parsed.messages : [],
        };
      } catch {
        // Ignore malformed seed file
      }
    }
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      fs.writeFileSync(storePath, JSON.stringify(initial, null, 2), 'utf8');
    } catch {
      // Fallback safely to in-memory store if directory cannot be created
    }
    memoryStore = initial;
    return initial;
  }

  try {
    const raw = fs.readFileSync(storePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PortfolioStore>;
    const hydrated: PortfolioStore = {
      formConfig: parsed.formConfig ?? null,
      sheetUrl: typeof parsed.sheetUrl === 'string' ? parsed.sheetUrl : null,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };
    memoryStore = hydrated;
    return hydrated;
  } catch {
    return (
      memoryStore || {
        formConfig: null,
        sheetUrl: null,
        reviews: [],
        messages: [],
      }
    );
  }
}

function saveStore(store: PortfolioStore): void {
  memoryStore = store;
  const { dataDir, storePath } = resolveStoreLocation();
  if (!storePath.startsWith(dataDir + path.sep)) {
    throw new Error('Invalid store path');
  }
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    // Keep memoryStore updated even if disk write fails
  }
}

function isSafeHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function toSafeGoogleSheetsCsvUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'docs.google.com') {
      return null;
    }

    // Published web URL: /spreadsheets/d/e/2PACX-.../pub?output=csv or /pubhtml
    const pubMatch = parsed.pathname.match(/^\/spreadsheets\/d\/e\/([a-zA-Z0-9_-]+)/);
    if (pubMatch?.[1]) {
      const csvUrl = new URL(
        `https://docs.google.com/spreadsheets/d/e/${encodeURIComponent(pubMatch[1])}/pub`
      );
      const gid = parsed.searchParams.get('gid');
      if (gid && /^\d+$/.test(gid)) {
        csvUrl.searchParams.set('gid', gid);
        csvUrl.searchParams.set('single', 'true');
      }
      csvUrl.searchParams.set('output', 'csv');
      return csvUrl.toString();
    }

    // Standard shared Google Sheet URL: /spreadsheets/d/<SHEET_ID>/edit#gid=0
    const docMatch = parsed.pathname.match(/^\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (docMatch?.[1]) {
      const csvUrl = new URL(
        `https://docs.google.com/spreadsheets/d/${encodeURIComponent(docMatch[1])}/export`
      );
      csvUrl.searchParams.set('format', 'csv');
      const queryGid = parsed.searchParams.get('gid');
      const hashGid = parsed.hash.match(/gid=(\d+)/)?.[1];
      const gid = queryGid || hashGid;
      if (gid && /^\d+$/.test(gid)) {
        csvUrl.searchParams.set('gid', gid);
      }
      return csvUrl.toString();
    }

    return null;
  } catch {
    return null;
  }
}

function parseCsvRows(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

const sheetCache: {
  url: string;
  fetchedAt: number;
  items: ReviewItem[];
} = {
  url: '',
  fetchedAt: 0,
  items: [],
};

interface SheetInspectResult {
  items: ReviewItem[];
  warning?: string;
}

async function fetchApprovedSheetReviews(
  rawSheetUrl: string,
  bypassCache = false
): Promise<SheetInspectResult> {
  const csvUrl = toSafeGoogleSheetsCsvUrl(rawSheetUrl);
  if (!csvUrl) {
    return { items: [], warning: 'Invalid Google Sheets URL.' };
  }

  const now = Date.now();
  if (!bypassCache && sheetCache.url === csvUrl && now - sheetCache.fetchedAt < 10_000) {
    return { items: sheetCache.items };
  }

  try {
    const res = await fetch(csvUrl, {
      headers: { Accept: 'text/csv,text/plain;q=0.9,*/*;q=0.8' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      return {
        items: [],
        warning:
          'Could not read the Google Sheet. In Google Sheets, click Share -> General access -> Anyone with the link (Viewer).',
      };
    }

    const body = await res.text();
    const trimmed = body.trim();
    if (!trimmed) {
      return { items: [], warning: 'The Google Sheet returned empty content.' };
    }
    if (trimmed.startsWith('<!') || trimmed.toLowerCase().startsWith('<html')) {
      return {
        items: [],
        warning:
          'This Google Sheet is still private/restricted. Open Share -> General access -> change Restricted to "Anyone with the link" (Viewer).',
      };
    }

    const rows = parseCsvRows(trimmed);
    if (rows.length < 2) {
      return { items: [] };
    }

    const headers = rows[0].map((h) => h.trim());
    const findCol = (pattern: RegExp) => headers.findIndex((h) => pattern.test(h));

    const approvedIdx = findCol(/approv|publish|status|show|allow|visible/i);
    if (approvedIdx === -1) {
      return {
        items: [],
        warning:
          'No "Approved" column was found in row 1. Add a column named "Approved" and enter "Yes" on reviews you want shown.',
      };
    }

    const timestampIdx = findCol(/timestamp|date|time|submitted/i);
    let nameIdx = findCol(/name|author|reviewer|client|who/i);
    let roleIdx = findCol(/role|company|designation|title|position|org/i);
    const ratingIdx = findCol(/rating|star|score|rate/i);
    let quoteIdx = findCol(/review|feedback|testimonial|comment|message|experience|quote|say/i);

    const used = new Set(
      [approvedIdx, timestampIdx, nameIdx, roleIdx, ratingIdx, quoteIdx].filter((i) => i >= 0)
    );
    const remaining = headers
      .map((_, i) => i)
      .filter((i) => !used.has(i));

    if (nameIdx === -1 && remaining.length > 0) {
      nameIdx = remaining.shift()!;
    }
    if (quoteIdx === -1 && remaining.length > 0) {
      quoteIdx = remaining.pop()!;
    }
    if (roleIdx === -1 && remaining.length > 0) {
      roleIdx = remaining.shift()!;
    }

    const items: ReviewItem[] = [];
    for (let rIdx = 1; rIdx < rows.length; rIdx += 1) {
      const row = rows[rIdx];
      const approvalRaw = (row[approvedIdx] || '').trim().toLowerCase();
      const isApproved =
        approvalRaw === 'yes' ||
        approvalRaw === 'y' ||
        approvalRaw === 'approved' ||
        approvalRaw === 'true' ||
        approvalRaw === '1';
      if (!isApproved) continue;

      const name = sanitizeText(nameIdx >= 0 ? row[nameIdx] : '', 100);
      const quote = sanitizeText(quoteIdx >= 0 ? row[quoteIdx] : '', 1200);
      if (!name || !quote) continue;

      const roleCompany =
        sanitizeText(roleIdx >= 0 ? row[roleIdx] : '', 140) || 'Verified Reviewer';
      const ratingRaw = ratingIdx >= 0 ? row[ratingIdx] || '' : '';
      const starMatch = ratingRaw.match(/[1-5]/);
      const starCount = ratingRaw.includes('★') ? (ratingRaw.match(/★/g) || []).length : 0;
      const ratingNum = starMatch
        ? Number.parseInt(starMatch[0], 10)
        : starCount >= 1 && starCount <= 5
        ? starCount
        : 5;
      const submittedAt =
        sanitizeText(timestampIdx >= 0 ? row[timestampIdx] : '', 64) || new Date().toISOString();

      items.push({
        id: `sheet_row_${rIdx}`,
        source: 'google_form',
        name,
        roleCompany,
        rating: Math.min(5, Math.max(1, ratingNum)),
        quote,
        status: 'approved',
        submittedAt,
        updatedAt: submittedAt,
      });
    }

    items.reverse();
    sheetCache.url = csvUrl;
    sheetCache.fetchedAt = now;
    sheetCache.items = items;
    return { items };
  } catch {
    return { items: [], warning: 'Timed out or failed while fetching the Google Sheet.' };
  }
}

interface AuthenticatedRequest extends Request {
  ownerEmail?: string;
}

async function requireOwner(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    res.status(401).json({ error: 'Missing token.' });
    return;
  }

  // Optional owner access key configured via process.env.OWNER_ACCESS_KEY
  const configuredKey = process.env.OWNER_ACCESS_KEY?.trim();
  if (configuredKey && idToken.startsWith('key:')) {
    const provided = idToken.slice(4);
    const expectedBuf = Buffer.from(configuredKey, 'utf8');
    const providedBuf = Buffer.from(provided, 'utf8');
    if (
      expectedBuf.length === providedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, providedBuf)
    ) {
      req.ownerEmail = OWNER_EMAIL;
      next();
      return;
    }
    res.status(403).json({ error: 'Invalid owner access key.' });
    return;
  }

  const firebaseCfg = loadFirebaseConfig();
  if (!firebaseCfg.apiKey) {
    res.status(500).json({ error: 'Authentication configuration is missing on the server.' });
    return;
  }

  try {
    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseCfg.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    if (verifyRes.ok) {
      const data = (await verifyRes.json()) as {
        users?: Array<{ email?: string; emailVerified?: boolean }>;
      };
      const user = data.users?.[0];
      const email = (user?.email || '').trim().toLowerCase();

      if (!email || !user?.emailVerified) {
        res.status(403).json({ error: 'Verified Google account required.' });
        return;
      }

      if (email !== OWNER_EMAIL) {
        res.status(403).json({
          error: `Access restricted to portfolio owner (${OWNER_EMAIL}). Signed in as ${email}.`,
        });
        return;
      }

      req.ownerEmail = email;
      next();
      return;
    }

    // Fallback: verify Google OAuth access token issued specifically to this app's oAuthClientId
    if (!firebaseCfg.oAuthClientId) {
      res.status(401).json({ error: 'Invalid or expired sign-in session.' });
      return;
    }

    const tokenInfoRes = await fetch('https://oauth2.googleapis.com/tokeninfo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ access_token: idToken }).toString(),
    });

    if (!tokenInfoRes.ok) {
      res.status(401).json({ error: 'Invalid or expired sign-in session.' });
      return;
    }

    const tokenInfo = (await tokenInfoRes.json()) as {
      aud?: string;
      azp?: string;
      email?: string;
      email_verified?: string | boolean;
    };

    const clientMatches =
      tokenInfo.aud === firebaseCfg.oAuthClientId ||
      tokenInfo.azp === firebaseCfg.oAuthClientId;
    const isVerified =
      tokenInfo.email_verified === true || tokenInfo.email_verified === 'true';
    const email = (tokenInfo.email || '').trim().toLowerCase();

    if (!clientMatches || !email || !isVerified) {
      res.status(403).json({ error: 'Verified Google account for this app is required.' });
      return;
    }

    if (email !== OWNER_EMAIL) {
      res.status(403).json({
        error: `Access restricted to portfolio owner (${OWNER_EMAIL}). Signed in as ${email}.`,
      });
      return;
    }

    req.ownerEmail = email;
    next();
  } catch {
    res.status(401).json({ error: 'Failed to verify authentication token.' });
  }
}

export function createApiRouter(): Router {
  const router = express.Router();

  // Public: Send a contact message
  router.post('/contact', (req: Request, res: Response) => {
    const name = sanitizeText(req.body?.name, 120);
    const email = sanitizeText(req.body?.email, 180);
    const subject = sanitizeText(req.body?.subject, 200);
    const message = sanitizeText(req.body?.message, 3000);

    if (!name || !email || !subject || !message) {
      res.status(400).json({ error: 'All fields (name, email, subject, message) are required.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const store = ensureStore();
    const entry: ContactMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
      read: false,
    };
    store.messages.unshift(entry);
    saveStore(store);

    res.status(201).json({
      ok: true,
      id: entry.id,
      createdAt: entry.createdAt,
    });
  });

  // Public: Fetch approved reviews (from linked Google Sheet "Yes" rows + store) and Google Form link
  router.get('/reviews', async (_req: Request, res: Response) => {
    const store = ensureStore();
    const localApproved = store.reviews.filter((r) => r.status === 'approved');
    const sheetSource = process.env.GOOGLE_SHEET_URL?.trim() || store.sheetUrl || '';
    const sheetResult = sheetSource ? await fetchApprovedSheetReviews(sheetSource) : { items: [] };
    const approved = [...sheetResult.items, ...localApproved];

    const envFormUrl = process.env.GOOGLE_FORM_URL?.trim();
    const activeFormLink = store.formConfig
      ? {
          connected: true,
          formTitle: store.formConfig.formTitle,
          responderUri: store.formConfig.responderUri,
        }
      : {
          connected: true,
          formTitle: 'Portfolio Reviews Form',
          responderUri: isSafeHttpsUrl(envFormUrl) ? envFormUrl : DEFAULT_GOOGLE_FORM_URL,
        };
    res.json({
      reviews: approved,
      formLink: activeFormLink,
    });
  });

  // Public: Direct review submission (always queued as pending until owner approves)
  router.post('/reviews/submit', (req: Request, res: Response) => {
    const name = sanitizeText(req.body?.name, 100);
    const roleCompany = sanitizeText(req.body?.roleCompany, 140);
    const quote = sanitizeText(req.body?.quote, 1200);
    const ratingNum = Number(req.body?.rating);

    if (!name || !roleCompany || !quote) {
      res.status(400).json({ error: 'Name, role/company, and review text are required.' });
      return;
    }
    if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      res.status(400).json({ error: 'Rating must be between 1 and 5.' });
      return;
    }

    const now = new Date().toISOString();
    const store = ensureStore();
    const item: ReviewItem = {
      id: `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      source: 'direct',
      name,
      roleCompany,
      rating: ratingNum,
      quote,
      status: 'pending',
      submittedAt: now,
      updatedAt: now,
    };
    store.reviews.unshift(item);
    saveStore(store);

    res.status(201).json({
      ok: true,
      id: item.id,
      status: item.status,
    });
  });

  // Owner-only: Get full dashboard (all reviews + form config + sheet URL + contact messages)
  router.get('/owner/dashboard', requireOwner, (_req: AuthenticatedRequest, res: Response) => {
    const store = ensureStore();
    res.json({
      formConfig: store.formConfig,
      sheetUrl: process.env.GOOGLE_SHEET_URL?.trim() || store.sheetUrl || '',
      reviews: store.reviews,
      messages: store.messages,
      persistent: !resolveStoreLocation().ephemeral,
    });
  });

  // Owner-only: Save & verify Google Sheet link (Approved = Yes rows)
  router.post(
    '/owner/reviews/sheet',
    requireOwner,
    async (req: AuthenticatedRequest, res: Response) => {
      const rawSheetUrl = sanitizeText(req.body?.sheetUrl, 600);
      if (!rawSheetUrl) {
        const store = ensureStore();
        store.sheetUrl = null;
        sheetCache.url = '';
        sheetCache.fetchedAt = 0;
        sheetCache.items = [];
        saveStore(store);
        res.json({ ok: true, sheetUrl: '', approvedCount: 0 });
        return;
      }

      const csvUrl = toSafeGoogleSheetsCsvUrl(rawSheetUrl);
      if (!csvUrl) {
        res.status(400).json({
          error: 'Please paste a valid https://docs.google.com/spreadsheets/d/... Google Sheet URL.',
        });
        return;
      }

      const parsed = await fetchApprovedSheetReviews(rawSheetUrl, true);
      if (parsed.warning) {
        res.status(400).json({ error: parsed.warning });
        return;
      }

      const store = ensureStore();
      store.sheetUrl = rawSheetUrl;
      saveStore(store);

      res.json({
        ok: true,
        sheetUrl: rawSheetUrl,
        approvedCount: parsed.items.length,
        persistent: !resolveStoreLocation().ephemeral || Boolean(process.env.GOOGLE_SHEET_URL?.trim()),
      });
    }
  );

  // Owner-only: Save linked Google Form metadata
  router.post('/owner/reviews/config', requireOwner, (req: AuthenticatedRequest, res: Response) => {
    const formId = sanitizeText(req.body?.formId, 200);
    const formTitle = sanitizeText(req.body?.formTitle, 200) || 'Portfolio Reviews Form';
    const responderUri = sanitizeText(req.body?.responderUri, 500);
    const editUri = sanitizeText(req.body?.editUri, 500);
    const rawQ = req.body?.questionIds as FormQuestionMap | undefined;

    if (!formId || !isSafeHttpsUrl(responderUri)) {
      res.status(400).json({ error: 'Valid Google Form ID and HTTPS responder URL are required.' });
      return;
    }

    const store = ensureStore();
    store.formConfig = {
      formId,
      formTitle,
      responderUri,
      editUri: isSafeHttpsUrl(editUri)
        ? editUri
        : `https://docs.google.com/forms/d/${encodeURIComponent(formId)}/edit`,
      questionIds: {
        name: sanitizeText(rawQ?.name, 80) || undefined,
        roleCompany: sanitizeText(rawQ?.roleCompany, 80) || undefined,
        rating: sanitizeText(rawQ?.rating, 80) || undefined,
        quote: sanitizeText(rawQ?.quote, 80) || undefined,
      },
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);

    res.json({ ok: true, formConfig: store.formConfig });
  });

  // Owner-only: Merge synced Google Forms responses (new ones start as pending)
  router.post('/owner/reviews/sync', requireOwner, (req: AuthenticatedRequest, res: Response) => {
    const incoming = req.body?.responses;
    if (!Array.isArray(incoming)) {
      res.status(400).json({ error: 'Responses array is required.' });
      return;
    }

    const store = ensureStore();
    let addedCount = 0;

    for (const raw of incoming) {
      const responseId = sanitizeText(raw?.responseId, 160);
      const name = sanitizeText(raw?.name, 100);
      const roleCompany = sanitizeText(raw?.roleCompany, 140) || 'Verified Reviewer';
      const quote = sanitizeText(raw?.quote, 1200);
      const ratingNum = Math.min(5, Math.max(1, Math.round(Number(raw?.rating) || 5)));
      const submittedAt = sanitizeText(raw?.submittedAt, 64) || new Date().toISOString();

      if (!responseId || !name || !quote) continue;

      const existing = store.reviews.find((r) => r.responseId === responseId);
      if (!existing) {
        store.reviews.unshift({
          id: `gf_${responseId}`,
          source: 'google_form',
          responseId,
          name,
          roleCompany,
          rating: ratingNum,
          quote,
          status: 'pending',
          submittedAt,
          updatedAt: new Date().toISOString(),
        });
        addedCount += 1;
      }
    }

    saveStore(store);
    res.json({ ok: true, addedCount, reviews: store.reviews });
  });

  // Owner-only: Approve, reject, or set pending status on a review
  router.post('/owner/reviews/status', requireOwner, (req: AuthenticatedRequest, res: Response) => {
    const reviewId = sanitizeText(req.body?.id, 180);
    const status = req.body?.status;

    if (!reviewId || (status !== 'approved' && status !== 'rejected' && status !== 'pending')) {
      res.status(400).json({ error: 'Valid review id and status are required.' });
      return;
    }

    const store = ensureStore();
    const target = store.reviews.find((r) => r.id === reviewId);
    if (!target) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }

    target.status = status;
    target.updatedAt = new Date().toISOString();
    saveStore(store);

    res.json({ ok: true, review: target });
  });

  // Owner-only: Mark message read/unread
  router.patch('/owner/messages/:id', requireOwner, (req: AuthenticatedRequest, res: Response) => {
    const msgId = sanitizeText(req.params.id, 120);
    const read = Boolean(req.body?.read);
    const store = ensureStore();
    const msg = store.messages.find((m) => m.id === msgId);
    if (!msg) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    msg.read = read;
    saveStore(store);
    res.json({ ok: true, message: msg });
  });

  // Owner-only: Delete a message
  router.delete('/owner/messages/:id', requireOwner, (req: AuthenticatedRequest, res: Response) => {
    const msgId = sanitizeText(req.params.id, 120);
    const store = ensureStore();
    const next = store.messages.filter((m) => m.id !== msgId);
    if (next.length === store.messages.length) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    store.messages = next;
    saveStore(store);
    res.json({ ok: true });
  });

  return router;
}

export function createApiApp(options?: { mountAtRootAlso?: boolean }) {
  const app = express();
  const jsonParser = express.json({ limit: '1mb' });
  app.use((req, res, next) => {
    if (req.body !== undefined && typeof req.body === 'object') {
      next();
      return;
    }
    jsonParser(req, res, next);
  });
  const apiRouter = createApiRouter();
  app.use('/api', apiRouter);
  if (options?.mountAtRootAlso) {
    app.use('/', apiRouter);
  }
  return app;
}
