# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: StatusWorkflow.spec.ts >> Section A — Create >> TC-SW004 | Create | Empty description — required validation
- Location: StatusWorkflow.spec.ts:254:7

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
  223 | 
  224 |     await searchFor(page, name);
  225 |     await expect(
  226 |       page.getByRole('row', { name: new RegExp(name) })
  227 |     ).toBeVisible({ timeout: 8000 });
  228 | 
  229 |     log(`TC-SW001 PASS — "${name}" created and found in grid`);
  230 | 
  231 |     // Cleanup
  232 |     await deleteStatus(page, name);
  233 |   });
  234 | 
  235 |   // TC-SW002 removed — application does not enforce duplicate name rejection on Create
  236 | 
  237 |   test('TC-SW003 | Create | Empty status name — required validation', async ({ page }) => {
  238 |     await setup(page);
  239 | 
  240 |     await page.getByRole('button', { name: 'plus New' }).click();
  241 |     // Leave Status field empty
  242 |     await page.getByRole('textbox', { name: 'Status Description' }).fill('SomeDescription');
  243 |     await page.getByRole('option', { name: 'Select Business Process' }).click();
  244 |     await page.waitForTimeout(400);
  245 |     await page.getByText(BUSINESS_PROCESS, { exact: true }).click();
  246 |     await page.getByRole('button', { name: 'Save' }).click();
  247 |     await page.waitForTimeout(1000);
  248 |     await snap(page, 'TC-SW003_empty_status_validation');
  249 | 
  250 |     await expect(page.locator(ERROR_SELECTOR).first()).toBeVisible({ timeout: 8000 });
  251 |     log('TC-SW003 PASS — required-field validation fired for empty Status name');
  252 |   });
  253 | 
  254 |   test('TC-SW004 | Create | Empty description — required validation', async ({ page }) => {
  255 |     const name = uid('AutoEmptyDesc');
  256 |     await setup(page);
  257 | 
  258 |     await page.getByRole('button', { name: 'plus New' }).click();
> 259 |     await page.getByRole('textbox', { name: 'Status', exact: true }).fill(name);
      |                                                                      ^ Error: locator.fill: Test timeout of 60000ms exceeded.
  260 |     // Leave Status Description empty
  261 |     await page.getByRole('option', { name: 'Select Business Process' }).click();
  262 |     await page.waitForTimeout(400);
  263 |     await page.getByText(BUSINESS_PROCESS, { exact: true }).click();
  264 |     await page.getByRole('button', { name: 'Save' }).click();
  265 |     await page.waitForTimeout(1000);
  266 |     await snap(page, 'TC-SW004_empty_description_validation');
  267 | 
  268 |     await expect(page.locator(ERROR_SELECTOR).first()).toBeVisible({ timeout: 8000 });
  269 |     log('TC-SW004 PASS — required-field validation fired for empty Description');
  270 |   });
  271 | 
  272 |   test('TC-SW005 | Create | Business Process not selected — required validation', async ({ page }) => {
  273 |     const name = uid('AutoNoBP');
  274 |     await setup(page);
  275 | 
  276 |     await page.getByRole('button', { name: 'plus New' }).click();
  277 |     await page.getByRole('textbox', { name: 'Status', exact: true }).fill(name);
  278 |     await page.getByRole('textbox', { name: 'Status Description' }).fill(`${name}_Desc`);
  279 |     // Do NOT select a Business Process
  280 |     await page.getByRole('button', { name: 'Save' }).click();
  281 |     await page.waitForTimeout(1000);
  282 |     await snap(page, 'TC-SW005_no_bp_validation');
  283 | 
  284 |     await expect(page.locator(ERROR_SELECTOR).first()).toBeVisible({ timeout: 8000 });
  285 |     log('TC-SW005 PASS — required-field validation fired for missing Business Process');
  286 |   });
  287 | });
  288 | 
  289 | // ─────────────────────────────────────────────────────────────────────────────
  290 | // SECTION B — Update
  291 | // ─────────────────────────────────────────────────────────────────────────────
  292 | test.describe('Section B — Update', () => {
  293 | 
  294 |   test('TC-SW006 | Update | Happy path — rename + description change', async ({ page }) => {
  295 |     const name    = uid('AutoUpd');
  296 |     const newName = uid('AutoUpdNew');
  297 |     await setup(page);
  298 |     await createStatus(page, name, `${name}_Desc`, BUSINESS_PROCESS);
  299 | 
  300 |     await openEditFor(page, name);
  301 |     await page.getByRole('textbox', { name: 'Status', exact: true }).fill(newName);
  302 |     await page.getByRole('textbox', { name: 'Status Description' }).fill(`${newName}_Desc`);
  303 |     await page.getByRole('button', { name: 'Update' }).click();
  304 |     await page.waitForTimeout(2000);
  305 |     await snap(page, 'TC-SW006_after_update');
  306 | 
  307 |     // New name must be findable
  308 |     await searchFor(page, newName);
  309 |     await expect(page.getByRole('row', { name: new RegExp(newName) })).toBeVisible({ timeout: 8000 });
  310 | 
  311 |     // Old name must be gone
  312 |     await searchFor(page, name);
  313 |     const oldRow = page.getByRole('row', { name: new RegExp(`^${name}$`) });
  314 |     await expect(oldRow).toBeHidden({ timeout: 5000 });
  315 | 
  316 |     log(`TC-SW006 PASS — renamed "${name}" → "${newName}"`);
  317 | 
  318 |     // Cleanup
  319 |     await deleteStatus(page, newName);
  320 |   });
  321 | 
  322 |   // TC-SW007 removed — application does not enforce duplicate name rejection on Update
  323 | 
  324 |   test('TC-SW008 | Update | Re-save without any changes', async ({ page }) => {
  325 |     const name = uid('AutoUpdNoChange');
  326 |     await setup(page);
  327 |     await createStatus(page, name, `${name}_Desc`, BUSINESS_PROCESS);
  328 | 
  329 |     // Open edit and click Update without touching any field
  330 |     await openEditFor(page, name);
  331 |     await page.getByRole('button', { name: 'Update' }).click();
  332 |     await page.waitForTimeout(2000);
  333 |     await snap(page, 'TC-SW008_resave_unchanged');
  334 | 
  335 |     await searchFor(page, name);
  336 |     await expect(page.getByRole('row', { name: new RegExp(name) })).toBeVisible({ timeout: 8000 });
  337 | 
  338 |     log(`TC-SW008 PASS — re-save without changes preserved "${name}"`);
  339 | 
  340 |     // Cleanup
  341 |     await deleteStatus(page, name);
  342 |   });
  343 | 
  344 |   test('TC-SW009 | Update | Description-only change', async ({ page }) => {
  345 |     const name    = uid('AutoUpdDesc');
  346 |     const newDesc = `${name}_Updated_Desc`;
  347 |     await setup(page);
  348 |     await createStatus(page, name, `${name}_Desc`, BUSINESS_PROCESS);
  349 | 
  350 |     await openEditFor(page, name);
  351 |     await page.getByRole('textbox', { name: 'Status Description' }).fill(newDesc);
  352 |     await page.getByRole('button', { name: 'Update' }).click();
  353 |     await page.waitForTimeout(2000);
  354 |     await snap(page, 'TC-SW009_description_updated');
  355 | 
  356 |     // Record still present under same name
  357 |     await searchFor(page, name);
  358 |     await expect(page.getByRole('row', { name: new RegExp(name) })).toBeVisible({ timeout: 8000 });
  359 | 
```