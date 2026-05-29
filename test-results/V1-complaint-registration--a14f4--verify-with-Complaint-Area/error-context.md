# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: V1-complaint-registration.spec.ts >> TC-026 | Functional | SLA shown in green after Type + Nature selection — verify with Complaint Area
- Location: V1-complaint-registration.spec.ts:591:5

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at https://cisprod.mpower.in/auth/realms/SSO/protocol/openid-connect/auth?client_id=react-app&redirect_uri=https%3A%2F%2Fstage.mpower.in%2F&state=21307d09-6c85-4c98-b803-8312ff1c17ff&response_mode=fragment&response_type=code&scope=openid&nonce=a0303bf6-c0f8-4cfa-b34f-6de6b42704c5&code_challenge=WEfAuic4BGDvPUU__ZOlhkYalhkKGtOsczI6ofqA0NQ&code_challenge_method=S256
Call log:
  - navigating to "https://cisprod.mpower.in/auth/realms/SSO/protocol/openid-connect/auth?client_id=react-app&redirect_uri=https%3A%2F%2Fstage.mpower.in%2F&state=21307d09-6c85-4c98-b803-8312ff1c17ff&response_mode=fragment&response_type=code&scope=openid&nonce=a0303bf6-c0f8-4cfa-b34f-6de6b42704c5&code_challenge=WEfAuic4BGDvPUU__ZOlhkYalhkKGtOsczI6ofqA0NQ&code_challenge_method=S256", waiting until "load"

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - generic [ref=e6]:
    - heading "This site can’t be reached" [level=1] [ref=e7]
    - paragraph [ref=e8]:
      - strong [ref=e9]: cisprod.mpower.in
      - text: refused to connect.
    - generic [ref=e10]:
      - paragraph [ref=e11]: "Try:"
      - list [ref=e12]:
        - listitem [ref=e13]: Checking the connection
        - listitem [ref=e14]:
          - link "Checking the proxy and the firewall" [ref=e15] [cursor=pointer]:
            - /url: "#buttons"
    - generic [ref=e16]: ERR_CONNECTION_REFUSED
  - generic [ref=e17]:
    - button "Reload" [ref=e19] [cursor=pointer]
    - button "Details" [ref=e20] [cursor=pointer]
```

# Test source

```ts
  1   | /**
  2   |  * V1-complaint-registration.spec.ts
  3   |  * Complaint Registration — Full Test Suite (25 TCs)
  4   |  *
  5   |  * Execution order: Smoke → Functional (Positive) → Negative
  6   |  * No test.skip() — every test runs to completion.
  7   |  *
  8   |  * NEGATIVE TEST CONVENTION:
  9   |  *   PASS = application correctly shows error / rejects invalid input
  10  |  *   FAIL = application silently accepts invalid input
  11  |  *
  12  |  * Run:
  13  |  *   $env:SC_NUMBER="183212P471000141"
  14  |  *   npx playwright test V1-complaint-registration.spec.ts --headed
  15  |  *
  16  |  * Run a single TC:
  17  |  *   npx playwright test V1-complaint-registration.spec.ts --headed --grep "TC-007"
  18  |  *
  19  |  * Run only Negative:
  20  |  *   npx playwright test V1-complaint-registration.spec.ts --headed --grep "Negative"
  21  |  */
  22  | 
  23  | import { test, expect, Page } from '@playwright/test';
  24  | 
  25  | // ══════════════════════════════════════════════════════════════════════════════
  26  | // CONFIG
  27  | // ══════════════════════════════════════════════════════════════════════════════
  28  | test.use({
  29  |   headless: false,
  30  |   channel:  'chrome',
  31  |   viewport: { width: 1366, height: 768 },
  32  | });
  33  | 
  34  | // ══════════════════════════════════════════════════════════════════════════════
  35  | // CONSTANTS
  36  | // ══════════════════════════════════════════════════════════════════════════════
  37  | const LOGIN_URL =
  38  |   'https://cisprod.mpower.in/auth/realms/SSO/protocol/openid-connect/auth' +
  39  |   '?client_id=react-app' +
  40  |   '&redirect_uri=https%3A%2F%2Fstage.mpower.in%2F' +
  41  |   '&state=21307d09-6c85-4c98-b803-8312ff1c17ff' +
  42  |   '&response_mode=fragment&response_type=code&scope=openid' +
  43  |   '&nonce=a0303bf6-c0f8-4cfa-b34f-6de6b42704c5' +
  44  |   '&code_challenge=WEfAuic4BGDvPUU__ZOlhkYalhkKGtOsczI6ofqA0NQ' +
  45  |   '&code_challenge_method=S256';
  46  | 
  47  | // Default SC — override with $env:SC_NUMBER="..." or via the Test Runner dashboard SC Number field
  48  | const SC       = process.env.SC_NUMBER || '183212P471000141';
  49  | 
  50  | // Complaint form values (from screenshot)
  51  | const TYPE     = 'Supply Failure Related';
  52  | const NATURE   = 'Supply Failure Individual';
  53  | const SOURCE   = 'Walk-In';
  54  | const DETAILS  = 'Test Automation — Supply Failure check';
  55  | const ADDRESS  = 'Test Automation Address';
  56  | const LANDMARK = 'Test Landmark';
  57  | 
  58  | // Expected tabs after Show
  59  | const TABS = [
  60  |   'Bill Details',
  61  |   'Collection Details',
  62  |   'Complaint Details',
  63  |   'View Documents Details',
  64  |   'View Latest Bill',
  65  |   'Power Outage Details',
  66  | ];
  67  | 
  68  | // Console colours
  69  | const G = '\x1b[32m'; // green
  70  | const R = '\x1b[31m'; // red
  71  | const C = '\x1b[36m'; // cyan
  72  | const X = '\x1b[0m';  // reset
  73  | 
  74  | // ══════════════════════════════════════════════════════════════════════════════
  75  | // HELPERS
  76  | // ══════════════════════════════════════════════════════════════════════════════
  77  | 
  78  | /** Login to the application. */
  79  | async function login(page: Page): Promise<void> {
> 80  |   await page.goto(LOGIN_URL);
      |              ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at https://cisprod.mpower.in/auth/realms/SSO/protocol/openid-connect/auth?client_id=react-app&redirect_uri=https%3A%2F%2Fstage.mpower.in%2F&state=21307d09-6c85-4c98-b803-8312ff1c17ff&response_mode=fragment&response_type=code&scope=openid&nonce=a0303bf6-c0f8-4cfa-b34f-6de6b42704c5&code_challenge=WEfAuic4BGDvPUU__ZOlhkYalhkKGtOsczI6ofqA0NQ&code_challenge_method=S256
  81  |   await page.getByRole('textbox', { name: 'Username' }).fill('test');
  82  |   await page.getByRole('textbox', { name: 'Password' }).fill('Product@321#');
  83  |   await page.getByRole('button',  { name: 'Sign In'  }).click();
  84  |   await page.waitForTimeout(2000);
  85  | }
  86  | 
  87  | /** Navigate to the Registration module after login. */
  88  | async function goToRegistration(page: Page): Promise<void> {
  89  |   await page.getByRole('button', { name: 'View module right' }).nth(1).click();
  90  | 
  91  |   // 'Registration' appears in multiple places (tabs, headings, breadcrumbs).
  92  |   // Target the Ant Design sidebar menu item specifically to avoid strict-mode violations.
  93  |   const menuItem = page
  94  |     .locator('li.ant-menu-item, .ant-menu-item')
  95  |     .filter({ hasText: /^Registration$/ });
  96  | 
  97  |   if (await menuItem.count() > 0) {
  98  |     await menuItem.first().click();
  99  |   } else {
  100 |     // Fallback: role-based menu item (works if Ant Design exposes role="menuitem")
  101 |     const roleItem = page.getByRole('menuitem', { name: 'Registration', exact: true });
  102 |     if (await roleItem.count() > 0) {
  103 |       await roleItem.first().click();
  104 |     } else {
  105 |       // Last resort: exact text match scoped to the left navigation sidebar
  106 |       await page
  107 |         .locator('aside, [class*="sider"], [class*="sidebar"], nav')
  108 |         .getByText('Registration', { exact: true })
  109 |         .first()
  110 |         .click();
  111 |     }
  112 |   }
  113 | 
  114 |   await page.waitForTimeout(1000);
  115 | }
  116 | 
  117 | /** Login + navigate to Registration. */
  118 | async function loginAndGo(page: Page): Promise<void> {
  119 |   await login(page);
  120 |   await goToRegistration(page);
  121 | }
  122 | 
  123 | /**
  124 |  * Click the Show button in the Search form only.
  125 |  * The page has multiple saveButton Show buttons (Search section + Request/Complaint
  126 |  * Modification section). Scope to the sectionBody that contains #canumber
  127 |  * (the SC Number input) so we always click the correct Search → Show button.
  128 |  */
  129 | async function clickShow(page: Page): Promise<void> {
  130 |   await page
  131 |     .locator('.sectionBody:has(#canumber)')
  132 |     .locator('button.saveButton')
  133 |     .filter({ hasText: 'Show' })
  134 |     .click();
  135 |   await page.waitForTimeout(3000);
  136 | }
  137 | 
  138 | /** Enter SC Number and click Show. */
  139 | async function showSC(page: Page, scNumber: string): Promise<void> {
  140 |   // id="canumber" — SC Number input in the Search form
  141 |   await page.locator('#canumber').fill(scNumber);
  142 |   await clickShow(page);
  143 | }
  144 | 
  145 | /** Login → Registration → Show SC → click Registration Form tab. */
  146 | async function loginLoadSC(page: Page, scNumber: string = SC): Promise<void> {
  147 |   await loginAndGo(page);
  148 |   await showSC(page, scNumber);
  149 |   await page.getByRole('tab', { name: 'Registration Form' }).click();
  150 |   await page.waitForTimeout(1000);
  151 | }
  152 | 
  153 | /**
  154 |  * Ant Design Select — Registration Form dropdown IDs (from page HTML).
  155 |  *
  156 |  * In this app the `id` attribute is placed on the search <input> INSIDE
  157 |  * .ant-select-selector, NOT on a hidden native <select>.
  158 |  *
  159 |  * Structure:
  160 |  *   <div class="ant-select-selector">        ← visible, clickable
  161 |  *     <span class="ant-select-selection-search">
  162 |  *       <input id="reqtype" type="search">   ← id is here
  163 |  *     </span>
  164 |  *   </div>
  165 |  *
  166 |  * CSS :has() selects the visible wrapper that contains the id'd input.
  167 |  * Playwright fully supports :has() — no XPath, no hidden-element timeouts.
  168 |  */
  169 | const DROPDOWN_IDS: Record<string, string> = {
  170 |   'Complaint/Request Type':      'reqtype',
  171 |   'Complaint Request Nature':    'requestnatureId',
  172 |   'Source of Complaint/Request': 'sourceOfComplaint',
  173 | };
  174 | 
  175 | async function pick(page: Page, labelTitle: string, optionText: string): Promise<void> {
  176 |   const knownId = DROPDOWN_IDS[labelTitle];
  177 | 
  178 |   if (knownId) {
  179 |     // Click the visible selector wrapper — fail fast (10 s) instead of hogging the full test timeout
  180 |     await page.locator(`.ant-select-selector:has(#${knownId})`).click({ timeout: 10_000 });
```