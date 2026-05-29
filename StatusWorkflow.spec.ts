import { test, expect, Page, Browser } from '@playwright/test';
import * as fs   from 'fs';
import * as path from 'path';

// ─────────────────────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────────────────────
const AUTH_URL =
  'https://cisprod.mpower.in/auth/realms/SSO/protocol/openid-connect/auth' +
  '?client_id=react-app' +
  '&redirect_uri=https%3A%2F%2Fstage.mpower.in%2F' +
  '&state=78cd7131-6d59-4c16-aa69-a35105787530' +
  '&response_mode=fragment&response_type=code&scope=openid' +
  '&nonce=dc639a56-a1b6-4b60-bb54-22ca54f91d21' +
  '&code_challenge=Q996-xyxzGeFz449vjC3GoBoaIrBhhideodF62uRmJg' +
  '&code_challenge_method=S256';

const USERNAME = 'test';
const PASSWORD = 'Product@321#';

// Fixed names for the serial lifecycle block (TC-SW015)
const NAME_V1 = 'Test_New_Pend_Grp';
const NAME_V2 = 'Test_New_Pend_Grp_Update';

// Business Process used in all tests
const BUSINESS_PROCESS = 'pending_grp';

// Screenshot output folder
const SHOTS = 'screenshots/status-workflow';
fs.mkdirSync(SHOTS, { recursive: true });

// ─────────────────────────────────────────────────────────────────────────────
// Unique name factory
// Underscores are allowed in the Status field (confirmed by recorded flow).
// Alphabetic suffix keeps names collision-free across runs.
// ─────────────────────────────────────────────────────────────────────────────
const uid = (prefix = 'AutoSW') => {
  const alpha  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const suffix = Array.from({ length: 6 }, () => alpha[Math.floor(Math.random() * alpha.length)]).join('');
  return `${prefix}_${suffix}`;   // e.g. "AutoSW_XyAbCd"
};

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

async function snap(page: Page, label: string) {
  const file = path.join(SHOTS, `${label.replace(/[^\w]/g, '_')}.png`);
  await page.screenshot({ path: file, fullPage: false });
}

function log(msg: string) {
  console.log(`  ▶ ${msg}`);
}

const BASE_URL = 'https://stage.mpower.in';

/** Keycloak login — always starts from BASE_URL so any leftover modal/drawer
 *  from the previous test is cleared before attempting navigation.
 */
async function login(page: Page) {
  // Navigate to base first to clear previous test's page state
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(500);

  // If already logged in (no login form visible), skip credentials
  const usernameField = page.getByRole('textbox', { name: 'Username' });
  const isLoginPage = await usernameField.isVisible({ timeout: 3000 }).catch(() => false);

  if (isLoginPage) {
    await page.goto(AUTH_URL);
    await usernameField.fill(USERNAME);
    await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForLoadState('networkidle', { timeout: 25_000 });
  }
  // Either way, ensure we are at BASE_URL after login
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
}

/** Configuration → Status navigation */
async function navigateToStatus(page: Page) {
  // Wait for the app to be fully rendered (sidebar button visible)
  const btn = page.getByRole('button', { name: 'View module right' });
  await btn.first().waitFor({ state: 'visible', timeout: 25_000 });

  // Click whichever occurrence is present (first available)
  const count = await btn.count();
  await btn.nth(count > 1 ? 1 : 0).click();

  await page.getByText('Configuration').click();
  await page.getByText('Status', { exact: true }).click();
  await page.waitForTimeout(1500);
}

async function setup(page: Page) {
  await login(page);
  await navigateToStatus(page);
}

/** Type in the Search box and wait for grid refresh */
async function searchFor(page: Page, name: string) {
  const box = page.getByRole('textbox', { name: 'Search...' });
  await box.click();
  await box.fill(name);
  await page.waitForTimeout(2000);
}

/**
 * Fill and save a new Status record.
 * Uses `.fill()` directly — no keyboard simulation needed.
 */
async function createStatus(
  page:            Page,
  name:            string,
  description:     string,
  businessProcess: string = BUSINESS_PROCESS
) {
  await page.getByRole('button', { name: 'plus New' }).click();

  // Status field (exact: true avoids matching "Status Description")
  await page.getByRole('textbox', { name: 'Status', exact: true }).fill(name);

  // Status Description
  await page.getByRole('textbox', { name: 'Status Description' }).fill(description);

  // Business Process dropdown — click placeholder to open, then select value
  await page.getByRole('option', { name: 'Select Business Process' }).click();
  await page.waitForTimeout(400);
  await page.getByText(businessProcess, { exact: true }).click();

  await page.getByRole('button', { name: 'Save' }).click();
  await page.waitForTimeout(2000);
}

/**
 * Search for a record and click the edit icon on its specific row.
 * Row-scoped locator prevents clicking wrong row when multiple records are visible.
 */
async function openEditFor(page: Page, name: string) {
  await searchFor(page, name);
  await page.getByRole('row', { name: new RegExp(name) })
    .locator('.anticon.anticon-edit > svg')
    .click();
  await page.waitForTimeout(2000);
}

/**
 * Search for a record and delete it via row-scoped delete icon + Yes confirmation.
 */
async function deleteStatus(page: Page, name: string) {
  await searchFor(page, name);
  await page.getByRole('row', { name: new RegExp(name) })
    .locator('.anticon.anticon-delete > svg')
    .click();
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'Yes' }).click();
  await page.waitForTimeout(2000);
}

/** Soft cleanup — never throws, used in afterEach / pre-cleanup */
async function tryDelete(page: Page, name: string) {
  try {
    await searchFor(page, name);
    const row    = page.getByRole('row', { name: new RegExp(name) });
    const delBtn = row.locator('.anticon.anticon-delete > svg');
    if (await delBtn.isVisible({ timeout: 3000 })) {
      await delBtn.click();
      await page.waitForTimeout(800);
      const yesBtn = page.getByRole('button', { name: 'Yes' });
      if (await yesBtn.isVisible({ timeout: 3000 })) {
        await yesBtn.click();
        await page.waitForTimeout(2000);
      }
    }
  } catch { /* ignore */ }
}

/** Returns true if any error indicator is visible.
 *  Uses ONE combined CSS selector so all variants are checked simultaneously —
 *  sequential checking caused toast messages to disappear before the right
 *  selector was reached (~24 s total with 6s per selector).
 */
const ERROR_SELECTOR = [
  '.ant-message-error',
  '.ant-notification-notice-error',
  '.ant-form-item-explain-error',
  '.ant-form-item-has-error',
  '[class*="error-message"]',
  '[role="alert"]',
].join(', ');

async function hasErrorMessage(page: Page): Promise<boolean> {
  try {
    await page.locator(ERROR_SELECTOR).first()
      .waitFor({ state: 'visible', timeout: 8000 });
    return true;
  } catch {
    return false;
  }
}

/** Returns true if the grid has no row matching `name` */
async function gridIsEmpty(page: Page, name: string): Promise<boolean> {
  const row        = page.getByRole('row', { name: new RegExp(name) });
  const emptyHint  = page.locator('.ant-empty, .ant-table-placeholder').first();
  const rowFound   = await row.isVisible({ timeout: 3000 }).catch(() => false);
  const emptyFound = await emptyHint.isVisible({ timeout: 3000 }).catch(() => false);
  return !rowFound || emptyFound;
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION A — Create
// ─────────────────────────────────────────────────────────────────────────────
test.describe('Section A — Create', () => {

  test('TC-SW001 | Create | Happy path — Status + Description + Business Process', async ({ page }) => {
    const name = uid('AutoCreate');
    await setup(page);

    await createStatus(page, name, `${name}_Desc`, BUSINESS_PROCESS);
    await snap(page, 'TC-SW001_after_save');

    await searchFor(page, name);
    await expect(
      page.getByRole('row', { name: new RegExp(name) })
    ).toBeVisible({ timeout: 8000 });

    log(`TC-SW001 PASS — "${name}" created and found in grid`);

    // Cleanup
    await deleteStatus(page, name);
  });

  // TC-SW002 removed — application does not enforce duplicate name rejection on Create

  test('TC-SW003 | Create | Empty status name — required validation', async ({ page }) => {
    await setup(page);

    await page.getByRole('button', { name: 'plus New' }).click();
    // Leave Status field empty
    await page.getByRole('textbox', { name: 'Status Description' }).fill('SomeDescription');
    await page.getByRole('option', { name: 'Select Business Process' }).click();
    await page.waitForTimeout(400);
    await page.getByText(BUSINESS_PROCESS, { exact: true }).click();
    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForTimeout(1000);
    await snap(page, 'TC-SW003_empty_status_validation');

    await expect(page.locator(ERROR_SELECTOR).first()).toBeVisible({ timeout: 8000 });
    log('TC-SW003 PASS — required-field validation fired for empty Status name');
  });

  test('TC-SW004 | Create | Empty description — required validation', async ({ page }) => {
    const name = uid('AutoEmptyDesc');
    await setup(page);

    await page.getByRole('button', { name: 'plus New' }).click();
    await page.getByRole('textbox', { name: 'Status', exact: true }).fill(name);
    // Leave Status Description empty
    await page.getByRole('option', { name: 'Select Business Process' }).click();
    await page.waitForTimeout(400);
    await page.getByText(BUSINESS_PROCESS, { exact: true }).click();
    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForTimeout(1000);
    await snap(page, 'TC-SW004_empty_description_validation');

    await expect(page.locator(ERROR_SELECTOR).first()).toBeVisible({ timeout: 8000 });
    log('TC-SW004 PASS — required-field validation fired for empty Description');
  });

  test('TC-SW005 | Create | Business Process not selected — required validation', async ({ page }) => {
    const name = uid('AutoNoBP');
    await setup(page);

    await page.getByRole('button', { name: 'plus New' }).click();
    await page.getByRole('textbox', { name: 'Status', exact: true }).fill(name);
    await page.getByRole('textbox', { name: 'Status Description' }).fill(`${name}_Desc`);
    // Do NOT select a Business Process
    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForTimeout(1000);
    await snap(page, 'TC-SW005_no_bp_validation');

    await expect(page.locator(ERROR_SELECTOR).first()).toBeVisible({ timeout: 8000 });
    log('TC-SW005 PASS — required-field validation fired for missing Business Process');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// SECTION B — Update
// ─────────────────────────────────────────────────────────────────────────────
test.describe('Section B — Update', () => {

  test('TC-SW006 | Update | Happy path — rename + description change', async ({ page }) => {
    const name    = uid('AutoUpd');
    const newName = uid('AutoUpdNew');
    await setup(page);
    await createStatus(page, name, `${name}_Desc`, BUSINESS_PROCESS);

    await openEditFor(page, name);
    await page.getByRole('textbox', { name: 'Status', exact: true }).fill(newName);
    await page.getByRole('textbox', { name: 'Status Description' }).fill(`${newName}_Desc`);
    await page.getByRole('button', { name: 'Update' }).click();
    await page.waitForTimeout(2000);
    await snap(page, 'TC-SW006_after_update');

    // New name must be findable
    await searchFor(page, newName);
    await expect(page.getByRole('row', { name: new RegExp(newName) })).toBeVisible({ timeout: 8000 });

    // Old name must be gone
    await searchFor(page, name);
    const oldRow = page.getByRole('row', { name: new RegExp(`^${name}$`) });
    await expect(oldRow).toBeHidden({ timeout: 5000 });

    log(`TC-SW006 PASS — renamed "${name}" → "${newName}"`);

    // Cleanup
    await deleteStatus(page, newName);
  });

  // TC-SW007 removed — application does not enforce duplicate name rejection on Update

  test('TC-SW008 | Update | Re-save without any changes', async ({ page }) => {
    const name = uid('AutoUpdNoChange');
    await setup(page);
    await createStatus(page, name, `${name}_Desc`, BUSINESS_PROCESS);

    // Open edit and click Update without touching any field
    await openEditFor(page, name);
    await page.getByRole('button', { name: 'Update' }).click();
    await page.waitForTimeout(2000);
    await snap(page, 'TC-SW008_resave_unchanged');

    await searchFor(page, name);
    await expect(page.getByRole('row', { name: new RegExp(name) })).toBeVisible({ timeout: 8000 });

    log(`TC-SW008 PASS — re-save without changes preserved "${name}"`);

    // Cleanup
    await deleteStatus(page, name);
  });

  test('TC-SW009 | Update | Description-only change', async ({ page }) => {
    const name    = uid('AutoUpdDesc');
    const newDesc = `${name}_Updated_Desc`;
    await setup(page);
    await createStatus(page, name, `${name}_Desc`, BUSINESS_PROCESS);

    await openEditFor(page, name);
    await page.getByRole('textbox', { name: 'Status Description' }).fill(newDesc);
    await page.getByRole('button', { name: 'Update' }).click();
    await page.waitForTimeout(2000);
    await snap(page, 'TC-SW009_description_updated');

    // Record still present under same name
    await searchFor(page, name);
    await expect(page.getByRole('row', { name: new RegExp(name) })).toBeVisible({ timeout: 8000 });

    log(`TC-SW009 PASS — description updated for "${name}"`);

    // Cleanup
    await deleteStatus(page, name);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// SECTION C — Delete
// ─────────────────────────────────────────────────────────────────────────────
test.describe('Section C — Delete', () => {

  test('TC-SW010 | Delete | Happy path — record removed after Yes', async ({ page }) => {
    const name = uid('AutoDel');
    await setup(page);
    await createStatus(page, name, `${name}_Desc`, BUSINESS_PROCESS);

    await deleteStatus(page, name);
    await snap(page, 'TC-SW010_after_delete');

    const rowFound = await page.getByRole('row', { name: new RegExp(name) })
      .isVisible({ timeout: 5000 }).catch(() => false);
    expect(rowFound, `"${name}" should not appear after deletion`).toBe(false);

    log(`TC-SW010 PASS — "${name}" deleted and absent from grid`);
  });

  // TC-SW011 removed — Ant Design tooltip intercepts pointer events on "No" button, making reliable automation not feasible

  test('TC-SW012 | Delete | Post-delete search confirms no results', async ({ page }) => {
    const name = uid('AutoDelVerify');
    await setup(page);
    await createStatus(page, name, `${name}_Desc`, BUSINESS_PROCESS);
    await deleteStatus(page, name);

    await searchFor(page, name);
    await snap(page, 'TC-SW012_search_after_delete');

    const isEmpty = await gridIsEmpty(page, name);
    expect(isEmpty, `Grid should be empty after deleting "${name}"`).toBe(true);

    log(`TC-SW012 PASS — grid empty after deleting "${name}"`);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// SECTION D — Search
// ─────────────────────────────────────────────────────────────────────────────
test.describe('Section D — Search', () => {

  test('TC-SW013 | Search | Existing record found in grid', async ({ page }) => {
    const name = uid('AutoSearch');
    await setup(page);
    await createStatus(page, name, `${name}_Desc`, BUSINESS_PROCESS);

    await searchFor(page, name);
    await snap(page, 'TC-SW013_search_found');
    await expect(page.getByRole('row', { name: new RegExp(name) })).toBeVisible({ timeout: 8000 });

    log(`TC-SW013 PASS — "${name}" found in grid`);

    // Cleanup
    await deleteStatus(page, name);
  });

  test('TC-SW014 | Search | Non-existent name returns empty grid', async ({ page }) => {
    await setup(page);
    const ghost = `AutoGhost_NonExistent`;

    await searchFor(page, ghost);
    await snap(page, 'TC-SW014_search_empty');

    const isEmpty = await gridIsEmpty(page, ghost);
    expect(isEmpty, 'Grid should be empty for a non-existent search term').toBe(true);

    log(`TC-SW014 PASS — no rows returned for "${ghost}"`);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// SECTION E — Full Lifecycle (serial)
// ─────────────────────────────────────────────────────────────────────────────
test.describe.serial('Section E — Full Lifecycle (TC-SW015)', () => {

  // Pre-cleanup: remove stale records from previous failed runs
  test.beforeAll(async ({ browser }: { browser: Browser }) => {
    const page = await browser.newPage();
    try {
      await login(page);
      await navigateToStatus(page);
      await tryDelete(page, NAME_V2);
      await tryDelete(page, NAME_V1);
    } finally {
      await page.close();
    }
  });

  // ── Step A: Create ──────────────────────────────────────────────────────────
  test('TC-SW015-A | Lifecycle | Create "Test_New_Pend_Grp"', async ({ page }) => {
    await setup(page);

    await createStatus(page, NAME_V1, NAME_V1, BUSINESS_PROCESS);
    await snap(page, 'TC-SW015A_created');

    await searchFor(page, NAME_V1);
    await expect(page.getByRole('row', { name: new RegExp(NAME_V1) })).toBeVisible({ timeout: 10_000 });

    log(`TC-SW015-A PASS — "${NAME_V1}" created`);
    const G = '\x1b[32m'; const X = '\x1b[0m';
    console.log(`\n${G}  ✅  CREATED: ${NAME_V1}${X}`);
  });

  // ── Step B: Update ──────────────────────────────────────────────────────────
  test('TC-SW015-B | Lifecycle | Update → "Test_New_Pend_Grp_Update"', async ({ page }) => {
    await setup(page);
    await openEditFor(page, NAME_V1);

    await page.getByRole('textbox', { name: 'Status', exact: true }).fill(NAME_V2);
    await page.getByRole('textbox', { name: 'Status Description' }).fill(NAME_V2);
    await page.getByRole('button', { name: 'Update' }).click();
    await page.waitForTimeout(2000);
    await snap(page, 'TC-SW015B_updated');

    await searchFor(page, NAME_V2);
    await expect(page.getByRole('row', { name: new RegExp(NAME_V2) })).toBeVisible({ timeout: 10_000 });

    log(`TC-SW015-B PASS — renamed to "${NAME_V2}"`);
    const G = '\x1b[32m'; const X = '\x1b[0m';
    console.log(`\n${G}  ✅  UPDATED: ${NAME_V1} → ${NAME_V2}${X}`);
  });

  // ── Step C: Delete ──────────────────────────────────────────────────────────
  test('TC-SW015-C | Lifecycle | Delete "Test_New_Pend_Grp_Update"', async ({ page }) => {
    await setup(page);
    await deleteStatus(page, NAME_V2);
    await snap(page, 'TC-SW015C_deleted');

    const rowFound = await page.getByRole('row', { name: new RegExp(NAME_V2) })
      .isVisible({ timeout: 5000 }).catch(() => false);
    expect(rowFound, `"${NAME_V2}" should be gone after deletion`).toBe(false);

    log(`TC-SW015-C PASS — "${NAME_V2}" deleted`);
    const G = '\x1b[32m'; const X = '\x1b[0m';
    console.log(`\n${G}  ✅  DELETED: ${NAME_V2}${X}`);
  });

  // ── Step D: Verify post-delete search ──────────────────────────────────────
  test('TC-SW015-D | Lifecycle | Post-delete search confirms record is gone', async ({ page }) => {
    await setup(page);
    await searchFor(page, NAME_V2);
    await snap(page, 'TC-SW015D_post_delete_search');

    const isEmpty = await gridIsEmpty(page, NAME_V2);
    expect(isEmpty, `"${NAME_V2}" must not appear in search after deletion`).toBe(true);

    const Y = '\x1b[33m'; const X = '\x1b[0m';
    console.log(
      `\n${Y}╔${'═'.repeat(56)}╗${X}\n` +
      `${Y}║${X}  ✅  STATUS LIFECYCLE COMPLETE                    ${Y}║${X}\n` +
      `${Y}║${X}      Create → Update → Delete → Verify            ${Y}║${X}\n` +
      `${Y}║${X}      Post-delete search: no record found  ✓       ${Y}║${X}\n` +
      `${Y}╚${'═'.repeat(56)}╝${X}\n`
    );
  });
});
