# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: StatusWorkflow.spec.ts >> Section A — Create >> TC-SW001 | Create | Happy path — Status + Description + Business Process
- Location: StatusWorkflow.spec.ts:217:7

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.fill: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByRole('textbox', { name: 'Status', exact: true })

```

# Page snapshot

```yaml
- generic [ref=e4]:
  - banner [ref=e5]:
    - link "main_logo" [ref=e7] [cursor=pointer]:
      - /url: /
      - img "main_logo" [ref=e8]
    - generic [ref=e12]:
      - img "search" [ref=e14] [cursor=pointer]:
        - img [ref=e15]
      - textbox "Global search input" [ref=e17]:
        - /placeholder: "Search menus or type cn: / ph: / an: / sc:"
      - generic [ref=e19]:
        - generic [ref=e20]: Ctrl+Shift+X
        - img "info-circle" [ref=e21] [cursor=pointer]:
          - img [ref=e22]
    - generic [ref=e25]:
      - img "question-circle" [ref=e28] [cursor=pointer]:
        - img [ref=e29]
      - img "bell" [ref=e35] [cursor=pointer]:
        - img [ref=e36]
      - img "moon" [ref=e39] [cursor=pointer]:
        - img [ref=e40]
      - generic [ref=e43]:
        - img "user" [ref=e46] [cursor=pointer]:
          - img [ref=e47]
        - generic [ref=e50] [cursor=pointer]:
          - generic [ref=e51]: Admin
          - generic [ref=e52]: user
  - generic [ref=e53]:
    - generic:
      - img "main_logo"
      - img "main_logo"
      - img "main_logo"
    - complementary [ref=e54]:
      - generic [ref=e55]:
        - img "left" [ref=e57] [cursor=pointer]:
          - img [ref=e58]
        - menu [ref=e61]:
          - menuitem "user CSC" [expanded] [ref=e62] [cursor=pointer]:
            - img "user" [ref=e63]:
              - img [ref=e64]
            - generic [ref=e66]: CSC
          - menu [ref=e67]:
            - menuitem "dashboard Activity Center star" [ref=e68] [cursor=pointer]:
              - img "dashboard" [ref=e69]:
                - img [ref=e70]
              - generic [ref=e73]:
                - generic [ref=e74]: Activity Center
                - img "star" [ref=e76]:
                  - img [ref=e77]
            - menuitem "setting Configuration" [expanded] [ref=e79] [cursor=pointer]:
              - img "setting" [ref=e80]:
                - img [ref=e81]
              - generic [ref=e83]: Configuration
            - menu [ref=e84]:
              - menuitem "Request/Complaint Type star" [ref=e85] [cursor=pointer]:
                - generic [ref=e87]:
                  - generic [ref=e88]: Request/Complaint Type
                  - img "star" [ref=e90]:
                    - img [ref=e91]
              - menuitem "Request/Complaint star" [ref=e93] [cursor=pointer]:
                - generic [ref=e95]:
                  - generic [ref=e96]: Request/Complaint
                  - img "star" [ref=e98]:
                    - img [ref=e99]
              - menuitem "Status star" [ref=e101] [cursor=pointer]:
                - generic [ref=e103]:
                  - generic [ref=e104]: Status
                  - img "star" [ref=e106]:
                    - img [ref=e107]
              - menuitem "Business Process star" [ref=e109] [cursor=pointer]:
                - generic [ref=e111]:
                  - generic [ref=e112]: Business Process
                  - img "star" [ref=e114]:
                    - img [ref=e115]
              - menuitem "Category Document Master star" [ref=e117] [cursor=pointer]:
                - generic [ref=e119]:
                  - generic [ref=e120]: Category Document Master
                  - img "star" [ref=e122]:
                    - img [ref=e123]
              - menuitem "Category Type Mapping star" [ref=e125] [cursor=pointer]:
                - generic [ref=e127]:
                  - generic [ref=e128]: Category Type Mapping
                  - img "star" [ref=e130]:
                    - img [ref=e131]
              - menuitem "Beyond SLA Reasons star" [ref=e133] [cursor=pointer]:
                - generic [ref=e135]:
                  - generic [ref=e136]: Beyond SLA Reasons
                  - img "star" [ref=e138]:
                    - img [ref=e139]
            - menuitem "form Registration star" [ref=e141] [cursor=pointer]:
              - img "form" [ref=e142]:
                - img [ref=e143]
              - generic [ref=e147]:
                - generic [ref=e148]: Registration
                - img "star" [ref=e150]:
                  - img [ref=e151]
            - menuitem "eye View Status star" [ref=e153] [cursor=pointer]:
              - img "eye" [ref=e154]:
                - img [ref=e155]
              - generic [ref=e158]:
                - generic [ref=e159]: View Status
                - img "star" [ref=e161]:
                  - img [ref=e162]
            - menuitem "bar-chart Reports star" [ref=e164] [cursor=pointer]:
              - img "bar-chart" [ref=e165]:
                - img [ref=e166]
              - generic [ref=e169]:
                - generic [ref=e170]: Reports
                - img "star" [ref=e172]:
                  - img [ref=e173]
            - menuitem "setting Quick Links" [ref=e175] [cursor=pointer]:
              - img "setting" [ref=e176]:
                - img [ref=e177]
              - generic [ref=e179]: Quick Links
    - main [ref=e180]:
      - generic [ref=e181]:
        - generic [ref=e182]:
          - generic [ref=e183]:
            - navigation [ref=e186]:
              - list [ref=e187]:
                - listitem [ref=e188]:
                  - link "Home" [ref=e190] [cursor=pointer]:
                    - /url: /cscui
                - listitem [ref=e191]: /
                - listitem [ref=e192]: Configurations
                - listitem [ref=e193]: /
                - listitem [ref=e194]:
                  - link "Status" [ref=e196] [cursor=pointer]:
                    - /url: /cscui/configuration/statuslist
                - listitem [ref=e197]: /
                - listitem [ref=e198]: Create
            - button "arrow-left" [ref=e199] [cursor=pointer]:
              - img "arrow-left" [ref=e201]:
                - img [ref=e202]
          - heading "Status" [level=3] [ref=e204]
        - generic [ref=e209]:
          - generic [ref=e210]:
            - generic [ref=e213]:
              - generic "Status" [ref=e215]: Status *
              - textbox "Status *" [ref=e219]:
                - /placeholder: Enter Status
            - generic [ref=e222]:
              - generic "Status Value" [ref=e224]: Status Value *
              - textbox "Status Value *" [disabled] [ref=e228]: "115"
            - generic [ref=e231]:
              - generic "Status Description" [ref=e233]: Status Description *
              - textbox "Status Description *" [ref=e237]:
                - /placeholder: Enter Description
            - generic [ref=e240]:
              - generic "Business Process" [ref=e242]: Business Process *
              - generic [ref=e246] [cursor=pointer]:
                - generic [ref=e248]:
                  - combobox "Business Process *" [ref=e250]
                  - generic: Select Business Process
                - generic:
                  - img:
                    - img
          - generic [ref=e258]:
            - button "Reset" [ref=e260] [cursor=pointer]:
              - generic [ref=e261]: Reset
            - button "Save" [ref=e263] [cursor=pointer]:
              - generic [ref=e264]: Save
    - contentinfo [ref=e265]: © 2026 Fluentgrid Limited — All Rights Reserved
```

# Test source

```ts
  22  | const NAME_V1 = 'Test_New_Pend_Grp';
  23  | const NAME_V2 = 'Test_New_Pend_Grp_Update';
  24  | 
  25  | // Business Process used in all tests
  26  | const BUSINESS_PROCESS = 'pending_grp';
  27  | 
  28  | // Screenshot output folder
  29  | const SHOTS = 'screenshots/status-workflow';
  30  | fs.mkdirSync(SHOTS, { recursive: true });
  31  | 
  32  | // ─────────────────────────────────────────────────────────────────────────────
  33  | // Unique name factory
  34  | // Underscores are allowed in the Status field (confirmed by recorded flow).
  35  | // Alphabetic suffix keeps names collision-free across runs.
  36  | // ─────────────────────────────────────────────────────────────────────────────
  37  | const uid = (prefix = 'AutoSW') => {
  38  |   const alpha  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  39  |   const suffix = Array.from({ length: 6 }, () => alpha[Math.floor(Math.random() * alpha.length)]).join('');
  40  |   return `${prefix}_${suffix}`;   // e.g. "AutoSW_XyAbCd"
  41  | };
  42  | 
  43  | // ─────────────────────────────────────────────────────────────────────────────
  44  | // Helpers
  45  | // ─────────────────────────────────────────────────────────────────────────────
  46  | 
  47  | async function snap(page: Page, label: string) {
  48  |   const file = path.join(SHOTS, `${label.replace(/[^\w]/g, '_')}.png`);
  49  |   await page.screenshot({ path: file, fullPage: false });
  50  | }
  51  | 
  52  | function log(msg: string) {
  53  |   console.log(`  ▶ ${msg}`);
  54  | }
  55  | 
  56  | const BASE_URL = 'https://stage.mpower.in';
  57  | 
  58  | /** Keycloak login — always starts from BASE_URL so any leftover modal/drawer
  59  |  *  from the previous test is cleared before attempting navigation.
  60  |  */
  61  | async function login(page: Page) {
  62  |   // Navigate to base first to clear previous test's page state
  63  |   await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' }).catch(() => {});
  64  |   await page.waitForTimeout(500);
  65  | 
  66  |   // If already logged in (no login form visible), skip credentials
  67  |   const usernameField = page.getByRole('textbox', { name: 'Username' });
  68  |   const isLoginPage = await usernameField.isVisible({ timeout: 3000 }).catch(() => false);
  69  | 
  70  |   if (isLoginPage) {
  71  |     await page.goto(AUTH_URL);
  72  |     await usernameField.fill(USERNAME);
  73  |     await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
  74  |     await page.getByRole('button', { name: 'Sign In' }).click();
  75  |     await page.waitForLoadState('networkidle', { timeout: 25_000 });
  76  |   }
  77  |   // Either way, ensure we are at BASE_URL after login
  78  |   await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
  79  | }
  80  | 
  81  | /** Configuration → Status navigation */
  82  | async function navigateToStatus(page: Page) {
  83  |   // Wait for the app to be fully rendered (sidebar button visible)
  84  |   const btn = page.getByRole('button', { name: 'View module right' });
  85  |   await btn.first().waitFor({ state: 'visible', timeout: 25_000 });
  86  | 
  87  |   // Click whichever occurrence is present (first available)
  88  |   const count = await btn.count();
  89  |   await btn.nth(count > 1 ? 1 : 0).click();
  90  | 
  91  |   await page.getByText('Configuration').click();
  92  |   await page.getByText('Status', { exact: true }).click();
  93  |   await page.waitForTimeout(1500);
  94  | }
  95  | 
  96  | async function setup(page: Page) {
  97  |   await login(page);
  98  |   await navigateToStatus(page);
  99  | }
  100 | 
  101 | /** Type in the Search box and wait for grid refresh */
  102 | async function searchFor(page: Page, name: string) {
  103 |   const box = page.getByRole('textbox', { name: 'Search...' });
  104 |   await box.click();
  105 |   await box.fill(name);
  106 |   await page.waitForTimeout(2000);
  107 | }
  108 | 
  109 | /**
  110 |  * Fill and save a new Status record.
  111 |  * Uses `.fill()` directly — no keyboard simulation needed.
  112 |  */
  113 | async function createStatus(
  114 |   page:            Page,
  115 |   name:            string,
  116 |   description:     string,
  117 |   businessProcess: string = BUSINESS_PROCESS
  118 | ) {
  119 |   await page.getByRole('button', { name: 'plus New' }).click();
  120 | 
  121 |   // Status field (exact: true avoids matching "Status Description")
> 122 |   await page.getByRole('textbox', { name: 'Status', exact: true }).fill(name);
      |                                                                    ^ Error: locator.fill: Test timeout of 60000ms exceeded.
  123 | 
  124 |   // Status Description
  125 |   await page.getByRole('textbox', { name: 'Status Description' }).fill(description);
  126 | 
  127 |   // Business Process dropdown — click placeholder to open, then select value
  128 |   await page.getByRole('option', { name: 'Select Business Process' }).click();
  129 |   await page.waitForTimeout(400);
  130 |   await page.getByText(businessProcess, { exact: true }).click();
  131 | 
  132 |   await page.getByRole('button', { name: 'Save' }).click();
  133 |   await page.waitForTimeout(2000);
  134 | }
  135 | 
  136 | /**
  137 |  * Search for a record and click the edit icon on its specific row.
  138 |  * Row-scoped locator prevents clicking wrong row when multiple records are visible.
  139 |  */
  140 | async function openEditFor(page: Page, name: string) {
  141 |   await searchFor(page, name);
  142 |   await page.getByRole('row', { name: new RegExp(name) })
  143 |     .locator('.anticon.anticon-edit > svg')
  144 |     .click();
  145 |   await page.waitForTimeout(2000);
  146 | }
  147 | 
  148 | /**
  149 |  * Search for a record and delete it via row-scoped delete icon + Yes confirmation.
  150 |  */
  151 | async function deleteStatus(page: Page, name: string) {
  152 |   await searchFor(page, name);
  153 |   await page.getByRole('row', { name: new RegExp(name) })
  154 |     .locator('.anticon.anticon-delete > svg')
  155 |     .click();
  156 |   await page.waitForTimeout(1000);
  157 |   await page.getByRole('button', { name: 'Yes' }).click();
  158 |   await page.waitForTimeout(2000);
  159 | }
  160 | 
  161 | /** Soft cleanup — never throws, used in afterEach / pre-cleanup */
  162 | async function tryDelete(page: Page, name: string) {
  163 |   try {
  164 |     await searchFor(page, name);
  165 |     const row    = page.getByRole('row', { name: new RegExp(name) });
  166 |     const delBtn = row.locator('.anticon.anticon-delete > svg');
  167 |     if (await delBtn.isVisible({ timeout: 3000 })) {
  168 |       await delBtn.click();
  169 |       await page.waitForTimeout(800);
  170 |       const yesBtn = page.getByRole('button', { name: 'Yes' });
  171 |       if (await yesBtn.isVisible({ timeout: 3000 })) {
  172 |         await yesBtn.click();
  173 |         await page.waitForTimeout(2000);
  174 |       }
  175 |     }
  176 |   } catch { /* ignore */ }
  177 | }
  178 | 
  179 | /** Returns true if any error indicator is visible.
  180 |  *  Uses ONE combined CSS selector so all variants are checked simultaneously —
  181 |  *  sequential checking caused toast messages to disappear before the right
  182 |  *  selector was reached (~24 s total with 6s per selector).
  183 |  */
  184 | const ERROR_SELECTOR = [
  185 |   '.ant-message-error',
  186 |   '.ant-notification-notice-error',
  187 |   '.ant-form-item-explain-error',
  188 |   '.ant-form-item-has-error',
  189 |   '[class*="error-message"]',
  190 |   '[role="alert"]',
  191 | ].join(', ');
  192 | 
  193 | async function hasErrorMessage(page: Page): Promise<boolean> {
  194 |   try {
  195 |     await page.locator(ERROR_SELECTOR).first()
  196 |       .waitFor({ state: 'visible', timeout: 8000 });
  197 |     return true;
  198 |   } catch {
  199 |     return false;
  200 |   }
  201 | }
  202 | 
  203 | /** Returns true if the grid has no row matching `name` */
  204 | async function gridIsEmpty(page: Page, name: string): Promise<boolean> {
  205 |   const row        = page.getByRole('row', { name: new RegExp(name) });
  206 |   const emptyHint  = page.locator('.ant-empty, .ant-table-placeholder').first();
  207 |   const rowFound   = await row.isVisible({ timeout: 3000 }).catch(() => false);
  208 |   const emptyFound = await emptyHint.isVisible({ timeout: 3000 }).catch(() => false);
  209 |   return !rowFound || emptyFound;
  210 | }
  211 | 
  212 | // ─────────────────────────────────────────────────────────────────────────────
  213 | // SECTION A — Create
  214 | // ─────────────────────────────────────────────────────────────────────────────
  215 | test.describe('Section A — Create', () => {
  216 | 
  217 |   test('TC-SW001 | Create | Happy path — Status + Description + Business Process', async ({ page }) => {
  218 |     const name = uid('AutoCreate');
  219 |     await setup(page);
  220 | 
  221 |     await createStatus(page, name, `${name}_Desc`, BUSINESS_PROCESS);
  222 |     await snap(page, 'TC-SW001_after_save');
```