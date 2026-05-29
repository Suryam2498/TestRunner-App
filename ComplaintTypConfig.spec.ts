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

// Fixed names used only in the serial lifecycle block (TC-CT014)
const NAME_V1 = 'AutomationTest';
const NAME_V2 = 'AutomationTestEdit';

// Screenshot directory
const SHOTS = 'screenshots/complaint-type';
fs.mkdirSync(SHOTS, { recursive: true });

// ─────────────────────────────────────────────────────────────────────────────
// Unique name factory — alphabets ONLY (form rejects numbers & special chars)
// ─────────────────────────────────────────────────────────────────────────────
const uid = (prefix = 'AutoTest') => {
  const alpha  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const suffix = Array.from({ length: 8 }, () => alpha[Math.floor(Math.random() * alpha.length)]).join('');
  return `${prefix}${suffix}`;
};

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Take a screenshot into the complaint-type folder */
async function snap(page: Page, label: string) {
  const file = path.join(SHOTS, `${label.replace(/[^\w]/g, '_')}.png`);
  await page.screenshot({ path: file, fullPage: false });
}

/** Log a brief step message */
function log(msg: string) {
  console.log(`  ▶ ${msg}`);
}

/** Login via Keycloak */
async function login(page: Page) {
  await page.goto(AUTH_URL);
  await page.getByRole('textbox', { name: 'Username' }).fill(USERNAME);
  await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForLoadState('networkidle', { timeout: 25_000 });
}

/** Navigate to Configuration → Request/Complaint Type */
async function navigateToConfig(page: Page) {
  await page.getByRole('button', { name: 'View module right' }).nth(1).click();
  await page.getByText('Configuration').click();
  await page.getByText('Request/Complaint Type').click();
  await page.waitForTimeout(1500);
}

/** Login + navigate in one call */
async function setup(page: Page) {
  await login(page);
  await navigateToConfig(page);
}

/** Type in the Search box and wait for the grid to refresh */
async function searchFor(page: Page, name: string) {
  const box = page.getByRole('textbox', { name: 'Search...' });
  await box.click();
  await box.fill(name);
  await page.waitForTimeout(2000);
}

/** Open the New form, fill all fields, and click Save */
async function createType(
  page: Page,
  name: string,
  maintenance: 'Yes' | 'No'                   = 'Yes',   // "Is Maintenance Required"
  category:    'Service request' | 'Complaint' = 'Service request'
) {
  await page.getByRole('button', { name: 'plus New' }).click();
  const typeInput = page.getByRole('textbox', { name: 'Type' });
  await typeInput.click();
  await typeInput.fill(name);
  await page.getByRole('radio', { name: maintenance }).check();
  await page.getByRole('radio', { name: category }).check();
  await page.getByRole('button', { name: 'Save' }).click();
  await page.waitForTimeout(2000);
}

/** Search for a record and click its edit icon */
async function openEditFor(page: Page, name: string) {
  await searchFor(page, name);
  await page.locator('.anticon.anticon-edit > svg').first().click();
  await page.waitForTimeout(2000);
}

/** Search for a record, click delete, and confirm */
async function deleteType(page: Page, name: string) {
  await searchFor(page, name);
  await page.locator('.anticon.anticon-delete > svg').first().click();
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'Yes' }).click();
  await page.waitForTimeout(2000);
}

/** Soft cleanup — deletes a record if it exists; never throws */
async function tryDelete(page: Page, name: string) {
  try {
    await searchFor(page, name);
    const del = page.locator('.anticon.anticon-delete > svg').first();
    if (await del.isVisible({ timeout: 3000 })) {
      await del.click();
      await page.waitForTimeout(800);
      const yesBtn = page.getByRole('button', { name: 'Yes' });
      if (await yesBtn.isVisible({ timeout: 3000 })) {
        await yesBtn.click();
        await page.waitForTimeout(2000);
      }
    }
  } catch { /* ignore */ }
}

/** Returns true if any error indicator is visible on-screen */
async function hasErrorMessage(page: Page): Promise<boolean> {
  const selectors = [
    '.ant-message-error',
    '.ant-notification-notice-error',
    '.ant-form-item-explain-error',
    '.ant-form-item-has-error',
    '[class*="error-message"]',
    '[role="alert"]',
  ];
  for (const sel of selectors) {
    try {
      if (await page.locator(sel).first().isVisible({ timeout: 3000 })) return true;
    } catch { /* skip */ }
  }
  return false;
}

/** Returns true if the grid appears empty (no data placeholder or missing cell) */
async function gridIsEmpty(page: Page, name: string): Promise<boolean> {
  const cell      = page.getByRole('cell', { name });
  const emptyHint = page.locator('.ant-empty, .ant-table-placeholder, [class*="noData"], [class*="no-data"]').first();
  const cellFound  = await cell.isVisible({ timeout: 3000 }).catch(() => false);
  const emptyFound = await emptyHint.isVisible({ timeout: 3000 }).catch(() => false);
  return !cellFound || emptyFound;
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION A — Create
// ─────────────────────────────────────────────────────────────────────────────
test.describe('Section A — Create', () => {

  test('TC-CT001 | Create | Happy path — Active Yes, Service request', async ({ page }) => {
    const name = uid('AutoCreate');
    await setup(page);

    await createType(page, name, 'Yes', 'Service request');
    await snap(page, 'TC-CT001_after_save');

    await searchFor(page, name);
    await expect(page.getByRole('cell', { name })).toBeVisible({ timeout: 8000 });

    log(`TC-CT001 PASS — "${name}" created and found in grid`);

    // Cleanup
    await deleteType(page, name);
  });

  test('TC-CT002 | Create | Duplicate name — system must reject', async ({ page }) => {
    const name = uid('AutoDup');
    await setup(page);

    // Create first record successfully
    await createType(page, name, 'Yes', 'Service request');
    await searchFor(page, name);
    await expect(page.getByRole('cell', { name })).toBeVisible({ timeout: 8000 });

    // Attempt to create a second record with the identical name
    await page.getByRole('button', { name: 'plus New' }).click();
    const typeInput = page.getByRole('textbox', { name: 'Type' });
    await typeInput.click();
    await typeInput.fill(name);
    await page.getByRole('radio', { name: 'Yes' }).check();
    await page.getByRole('radio', { name: 'Service request' }).check();
    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForTimeout(2500);
    await snap(page, 'TC-CT002_duplicate_response');

    const errorShown = await hasErrorMessage(page);
    expect(errorShown, 'Expected an error message when saving a duplicate name').toBe(true);

    log(`TC-CT002 PASS — duplicate name for "${name}" was rejected`);

    // Cleanup
    await tryDelete(page, name);
  });

  test('TC-CT003 | Create | Empty name — required field validation', async ({ page }) => {
    await setup(page);

    await page.getByRole('button', { name: 'plus New' }).click();
    // Leave the Type field blank
    await page.getByRole('radio', { name: 'Yes' }).check();
    await page.getByRole('radio', { name: 'Service request' }).check();
    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForTimeout(1500);
    await snap(page, 'TC-CT003_empty_name_validation');

    const validationError = page.locator(
      '.ant-form-item-explain-error, .ant-form-item-has-error'
    ).first();
    await expect(validationError).toBeVisible({ timeout: 5000 });

    log('TC-CT003 PASS — required-field validation fired for empty name');
  });

  test('TC-CT003b | Create | Numbers & special chars in name — validation error', async ({ page }) => {
    await setup(page);

    await page.getByRole('button', { name: 'plus New' }).click();
    const typeInput = page.getByRole('textbox', { name: 'Type' });
    await typeInput.click();
    // Enter a value that contains numbers and underscore (like the old uid format)
    await typeInput.fill('AutoTest_1234');
    await page.getByRole('radio', { name: 'Yes' }).check();
    await page.getByRole('radio', { name: 'Service request' }).check();
    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForTimeout(1500);
    await snap(page, 'TC-CT003b_special_chars_validation');

    // Expect "Only alphabets are allowed" or similar message
    const validationMsg = page.locator(
      '.ant-form-item-explain-error, .ant-form-item-has-error, [class*="error"]'
    ).first();
    await expect(validationMsg).toBeVisible({ timeout: 5000 });
    const msgText = await validationMsg.innerText().catch(() => '');
    expect(
      /alphabet|special character|only letter/i.test(msgText),
      `Expected alphabets-only error, got: "${msgText}"`
    ).toBe(true);

    log('TC-CT003b PASS — "Only alphabets are allowed" validation fired for numbers/special chars');
  });

  test('TC-CT004 | Create | Maintenance No, Complaint category', async ({ page }) => {
    const name = uid('AutoMaintNo');
    await setup(page);

    await createType(page, name, 'No', 'Complaint');  // Is Maintenance Required = No
    await snap(page, 'TC-CT004_maintenance_no_created');

    await searchFor(page, name);
    await expect(page.getByRole('cell', { name })).toBeVisible({ timeout: 8000 });

    log(`TC-CT004 PASS — Complaint type "${name}" with Maintenance=No created`);

    // Cleanup
    await deleteType(page, name);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// SECTION B — Update
// ─────────────────────────────────────────────────────────────────────────────
test.describe('Section B — Update', () => {

  test('TC-CT005 | Update | Happy path — rename and change category to Complaint', async ({ page }) => {
    const name    = uid('AutoUpd');
    const newName = uid('AutoUpdEdited');   // separate uid — no underscore/numbers allowed
    await setup(page);
    await createType(page, name, 'Yes', 'Service request');

    await openEditFor(page, name);
    await page.getByRole('textbox', { name: 'Type' }).fill(newName);
    await page.getByRole('radio', { name: 'Complaint' }).check();
    await page.getByRole('button', { name: 'Update' }).click();
    await page.waitForTimeout(2000);
    await snap(page, 'TC-CT005_after_update');

    // New name must appear
    await searchFor(page, newName);
    await expect(page.getByRole('cell', { name: newName })).toBeVisible({ timeout: 8000 });

    // Old name must be gone
    await searchFor(page, name);
    const oldCell = page.getByRole('cell', { name: name, exact: true });
    await expect(oldCell).toBeHidden({ timeout: 5000 });

    log(`TC-CT005 PASS — renamed "${name}" → "${newName}", category updated to Complaint`);

    // Cleanup
    await deleteType(page, newName);
  });

  test('TC-CT006 | Update | Duplicate name — system must reject', async ({ page }) => {
    const name1 = uid('AutoUpdDupA');   // 'A'/'B' suffix — no digits allowed in Type field
    const name2 = uid('AutoUpdDupB');
    await setup(page);

    // Create both records
    await createType(page, name1, 'Yes', 'Service request');
    await navigateToConfig(page);
    await createType(page, name2, 'Yes', 'Service request');

    // Try to rename name2 → name1 (duplicate)
    await openEditFor(page, name2);
    await page.getByRole('textbox', { name: 'Type' }).fill(name1);
    await page.getByRole('button', { name: 'Update' }).click();
    await page.waitForTimeout(2500);
    await snap(page, 'TC-CT006_duplicate_update_response');

    const errorShown = await hasErrorMessage(page);
    expect(errorShown, 'Expected an error when updating to a name that already exists').toBe(true);

    log(`TC-CT006 PASS — update to duplicate name "${name1}" was rejected`);

    // Cleanup
    await tryDelete(page, name1);
    await tryDelete(page, name2);
  });

  test('TC-CT007 | Update | Re-save without any changes', async ({ page }) => {
    const name = uid('AutoUpdNoChange');
    await setup(page);
    await createType(page, name, 'Yes', 'Service request');

    // Open edit and click Update immediately without touching any field
    await openEditFor(page, name);
    await page.getByRole('button', { name: 'Update' }).click();
    await page.waitForTimeout(2000);
    await snap(page, 'TC-CT007_resave_unchanged');

    // Record must still be present
    await searchFor(page, name);
    await expect(page.getByRole('cell', { name })).toBeVisible({ timeout: 8000 });

    log(`TC-CT007 PASS — re-save with no changes preserved record "${name}"`);

    // Cleanup
    await deleteType(page, name);
  });

  test('TC-CT008 | Update | Toggle "Is Maintenance Required" from Yes → No', async ({ page }) => {
    const name = uid('AutoUpdMaint');
    await setup(page);
    await createType(page, name, 'Yes', 'Service request');  // Maintenance = Yes

    await openEditFor(page, name);
    await page.getByRole('radio', { name: 'No' }).check();   // Maintenance = No
    await page.getByRole('button', { name: 'Update' }).click();
    await page.waitForTimeout(2000);
    await snap(page, 'TC-CT008_maintenance_toggled');

    // Record still visible in grid
    await searchFor(page, name);
    await expect(page.getByRole('cell', { name })).toBeVisible({ timeout: 8000 });

    log(`TC-CT008 PASS — "Is Maintenance Required" toggled to No for "${name}"`);

    // Cleanup
    await deleteType(page, name);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// SECTION C — Delete
// ─────────────────────────────────────────────────────────────────────────────
test.describe('Section C — Delete', () => {

  test('TC-CT009 | Delete | Happy path — record removed after Yes confirmation', async ({ page }) => {
    const name = uid('AutoDel');
    await setup(page);
    await createType(page, name, 'Yes', 'Service request');

    await deleteType(page, name);
    await snap(page, 'TC-CT009_after_delete');

    // Verify gone
    await searchFor(page, name);
    const cellFound = await page.getByRole('cell', { name }).isVisible({ timeout: 5000 }).catch(() => false);
    expect(cellFound, `"${name}" should not appear after deletion`).toBe(false);

    log(`TC-CT009 PASS — "${name}" successfully deleted and absent from grid`);
  });

  test('TC-CT010 | Delete | Cancel via "No" — record still exists', async ({ page }) => {
    const name = uid('AutoDelCancel');
    await setup(page);
    await createType(page, name, 'Yes', 'Service request');

    // Click delete, then dismiss
    await searchFor(page, name);
    await page.locator('.anticon.anticon-delete > svg').first().click();
    await page.waitForTimeout(1000);
    await snap(page, 'TC-CT010_delete_dialog');
    await page.getByRole('button', { name: 'No' }).click();
    await page.waitForTimeout(1500);

    // Record must still be present
    await searchFor(page, name);
    await expect(page.getByRole('cell', { name })).toBeVisible({ timeout: 8000 });

    log(`TC-CT010 PASS — "${name}" still present after cancel`);

    // Cleanup
    await deleteType(page, name);
  });

  test('TC-CT011 | Delete | Post-delete search returns no results', async ({ page }) => {
    const name = uid('AutoDelVerify');
    await setup(page);
    await createType(page, name, 'Yes', 'Service request');
    await deleteType(page, name);

    await searchFor(page, name);
    await snap(page, 'TC-CT011_search_after_delete');

    const isEmpty = await gridIsEmpty(page, name);
    expect(isEmpty, `Grid should be empty after deleting "${name}"`).toBe(true);

    log(`TC-CT011 PASS — grid empty after deleting "${name}"`);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// SECTION D — Search
// ─────────────────────────────────────────────────────────────────────────────
test.describe('Section D — Search', () => {

  test('TC-CT012 | Search | Existing record appears in grid', async ({ page }) => {
    const name = uid('AutoSearch');
    await setup(page);
    await createType(page, name, 'Yes', 'Service request');

    await searchFor(page, name);
    await snap(page, 'TC-CT012_search_found');
    await expect(page.getByRole('cell', { name })).toBeVisible({ timeout: 8000 });

    log(`TC-CT012 PASS — "${name}" found in grid after search`);

    // Cleanup
    await deleteType(page, name);
  });

  test('TC-CT013 | Search | Non-existent name returns empty grid', async ({ page }) => {
    await setup(page);
    const ghost = `NonExistent_${Date.now()}`;

    await searchFor(page, ghost);
    await snap(page, 'TC-CT013_search_empty');

    const isEmpty = await gridIsEmpty(page, ghost);
    expect(isEmpty, 'Grid should be empty for a non-existent search term').toBe(true);

    log(`TC-CT013 PASS — no rows returned for "${ghost}"`);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// SECTION E — Full Lifecycle (serial)
// ─────────────────────────────────────────────────────────────────────────────
test.describe.serial('Section E — Full Lifecycle (TC-CT014)', () => {

  // Pre-cleanup: remove stale records from previous failed runs
  test.beforeAll(async ({ browser }: { browser: Browser }) => {
    const page = await browser.newPage();
    try {
      await login(page);
      await navigateToConfig(page);
      await tryDelete(page, NAME_V2);
      await tryDelete(page, NAME_V1);
    } finally {
      await page.close();
    }
  });

  // ── Step A: Create ──────────────────────────────────────────────────────────
  test('TC-CT014-A | Lifecycle | Create "AutomationTest" (Active, Service request)', async ({ page }) => {
    await setup(page);
    await createType(page, NAME_V1, 'Yes', 'Service request');
    await snap(page, 'TC-CT014A_created');

    await searchFor(page, NAME_V1);
    await expect(page.getByRole('cell', { name: NAME_V1 })).toBeVisible({ timeout: 10_000 });

    log(`TC-CT014-A PASS — "${NAME_V1}" created`);
    const G = '\x1b[32m'; const X = '\x1b[0m';
    console.log(`\n${G}  ✅  CREATED: ${NAME_V1}${X}`);
  });

  // ── Step B: Update ──────────────────────────────────────────────────────────
  test('TC-CT014-B | Lifecycle | Update → "AutomationTestEdit" (Complaint)', async ({ page }) => {
    await setup(page);
    await openEditFor(page, NAME_V1);

    await page.getByRole('textbox', { name: 'Type' }).fill(NAME_V2);
    await page.getByRole('radio', { name: 'Complaint' }).check();
    await page.getByRole('button', { name: 'Update' }).click();
    await page.waitForTimeout(2000);
    await snap(page, 'TC-CT014B_updated');

    await searchFor(page, NAME_V2);
    await expect(page.getByRole('cell', { name: NAME_V2 })).toBeVisible({ timeout: 10_000 });

    log(`TC-CT014-B PASS — renamed to "${NAME_V2}", category = Complaint`);
    const G = '\x1b[32m'; const X = '\x1b[0m';
    console.log(`\n${G}  ✅  UPDATED: ${NAME_V1} → ${NAME_V2}${X}`);
  });

  // ── Step C: Re-save without changes ────────────────────────────────────────
  test('TC-CT014-C | Lifecycle | Re-open "AutomationTestEdit" and save without changes', async ({ page }) => {
    await setup(page);
    await openEditFor(page, NAME_V2);
    await page.getByRole('button', { name: 'Update' }).click();
    await page.waitForTimeout(2000);
    await snap(page, 'TC-CT014C_resaved');

    await searchFor(page, NAME_V2);
    await expect(page.getByRole('cell', { name: NAME_V2 })).toBeVisible({ timeout: 10_000 });

    log('TC-CT014-C PASS — re-save without changes OK');
  });

  // ── Step D: Delete ──────────────────────────────────────────────────────────
  test('TC-CT014-D | Lifecycle | Delete "AutomationTestEdit"', async ({ page }) => {
    await setup(page);
    await deleteType(page, NAME_V2);
    await snap(page, 'TC-CT014D_deleted');

    const cellFound = await page.getByRole('cell', { name: NAME_V2 }).isVisible({ timeout: 5000 }).catch(() => false);
    expect(cellFound, `"${NAME_V2}" should be gone after deletion`).toBe(false);

    log(`TC-CT014-D PASS — "${NAME_V2}" deleted`);
    const G = '\x1b[32m'; const X = '\x1b[0m';
    console.log(`\n${G}  ✅  DELETED: ${NAME_V2}${X}`);
  });

  // ── Step E: Verify post-delete search ──────────────────────────────────────
  test('TC-CT014-E | Lifecycle | Post-delete search confirms record is gone', async ({ page }) => {
    await setup(page);
    await searchFor(page, NAME_V2);
    await snap(page, 'TC-CT014E_post_delete_search');

    const isEmpty = await gridIsEmpty(page, NAME_V2);
    expect(isEmpty, `"${NAME_V2}" must not appear in search after deletion`).toBe(true);

    const Y = '\x1b[33m'; const X = '\x1b[0m';
    console.log(
      `\n${Y}╔${'═'.repeat(56)}╗${X}\n` +
      `${Y}║${X}  ✅  COMPLAINT TYPE LIFECYCLE COMPLETE             ${Y}║${X}\n` +
      `${Y}║${X}      Create → Update → Re-save → Delete → Verify  ${Y}║${X}\n` +
      `${Y}║${X}      Post-delete search: no record found  ✓        ${Y}║${X}\n` +
      `${Y}╚${'═'.repeat(56)}╝${X}\n`
    );
  });
});
