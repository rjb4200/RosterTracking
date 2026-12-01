import { expect, type Page, test } from "@playwright/test";
import { Pool } from "pg";

import { signIn } from "./support/auth";
import { e2eDatabaseUrl } from "./support/database";

const username = process.env.E2E_STAFF_USERNAME;
const password = process.env.E2E_STAFF_PASSWORD;

function connectionString(): string {
  const value = e2eDatabaseUrl();
  if (!value) throw new Error("E2E_DATABASE_URL is not set.");
  // Never let this suite reach a database other than the dedicated E2E one.
  expect(new URL(value).pathname).toBe("/roster_e2e");
  return value;
}

test.beforeEach(async ({ page }) => {
  test.setTimeout(150_000);
  test.skip(
    !username || !password || !e2eDatabaseUrl(),
    "Set E2E staff credentials and E2E_DATABASE_URL.",
  );
  if (!username || !password) return;
  connectionString();
  await signIn(page, username, password);
});

/** Waits for a server action submission to finish and the form to settle. */
async function save(page: Page, label = "Save changes") {
  const response = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      Boolean(response.request().headers()["next-action"]),
  );
  await page.getByRole("button", { name: label, exact: true }).click();
  const result = await response;
  expect(result.ok()).toBe(true);
  await result.finished();
  await expect(
    page.getByRole("button", { name: label, exact: true }),
  ).toBeEnabled();
}

test("training category edit dropdown retains the saved issuer before refresh", async ({
  page,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "Mutating dropdown coverage runs once on chromium.",
  );
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (/uncontrolled|controlled/i.test(message.text())) {
      warnings.push(message.text());
    }
  });
  const pool = new Pool({ connectionString: connectionString(), max: 1 });
  const suffix = crypto.randomUUID().slice(0, 8);
  const { rows } = await pool.query<{ id: string }>(
    `insert into training_codes (kind, code, title, source_revision)
     values ('fire', $1, $2, 'manual') returning id`,
    [`E2E-EDIT-${suffix}`, `E2E edit ${suffix}`],
  );
  const id = rows[0]?.id;
  if (!id) throw new Error("Training category fixture was not created.");
  try {
    await page.goto(`/staff/training-codes/${id}`);
    const issuer = page.getByRole("combobox", {
      name: "External certification",
    });
    await issuer.selectOption("naemt");
    await save(page);
    const stored = await pool.query(
      "select external_cert_issuer from training_codes where id = $1",
      [id],
    );
    await test.info().attach("issuer-after-save", {
      body: JSON.stringify({
        submitted: "naemt",
        persisted: stored.rows[0]?.external_cert_issuer,
        displayed: await issuer.inputValue(),
      }),
      contentType: "application/json",
    });
    expect(stored.rows[0]?.external_cert_issuer).toBe("naemt");
    await expect(issuer).toHaveValue("naemt");
    await page.reload();
    await expect(issuer).toHaveValue("naemt");
    for (const value of ["naemt", "aha", "other", ""]) {
      await issuer.selectOption(value);
      await save(page);
      await expect(issuer).toHaveValue(value);
      await save(page);
      await expect(issuer).toHaveValue(value);
      await page.reload();
      await expect(issuer).toHaveValue(value);
    }
    expect(warnings).toEqual([]);
  } finally {
    await pool.query("delete from training_codes where id = $1", [id]);
    await pool.end();
  }
});

test("training category edit dropdown preserves rejected drafts and mapping rules", async ({
  page,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "Mutating dropdown coverage runs once on chromium.",
  );
  const pool = new Pool({ connectionString: connectionString(), max: 1 });
  const suffix = crypto.randomUUID().slice(0, 8);
  const code = `E2E-DRAFT-${suffix}`;
  const duplicate = `E2E-DUP-${suffix}`;
  const { rows } = await pool.query<{ id: string }>(
    `insert into training_codes (kind, code, title, source_revision)
     values ('fire', $1, $1, 'manual'), ('fire', $2, $2, 'manual'),
            ('ems', $3, $3, 'manual') returning id`,
    [code, duplicate, `E2E-MAP-${suffix}`],
  );
  const [record, other, mapped] = rows;
  if (!record || !other || !mapped) {
    throw new Error("Training category fixtures were not created.");
  }
  try {
    await pool.query(
      "update training_codes set maps_to_id = $2 where id = $1",
      [record.id, mapped.id],
    );
    await pool.query(
      "update training_codes set maps_to_id = $2 where id = $1",
      [mapped.id, record.id],
    );
    await page.goto(`/staff/training-codes/${record.id}`);
    const issuer = page.getByRole("combobox", {
      name: "External certification",
    });
    const kind = page.getByRole("combobox", { name: "Category type" });
    const mapping = page.getByRole("combobox", { name: /Maps to/ });
    await expect(mapping).toHaveValue(mapped.id);
    await issuer.selectOption("naemt");
    await page.getByLabel("Code", { exact: true }).fill(duplicate);
    await save(page);
    await expect(page.locator(".form-error")).toContainText("already exists");
    await expect(issuer).toHaveValue("naemt");
    await expect(kind).toHaveValue("fire");
    await expect(mapping).toHaveValue(mapped.id);
    const stored = await pool.query(
      "select external_cert_issuer from training_codes where id = $1",
      [record.id],
    );
    expect(stored.rows[0]?.external_cert_issuer).toBeNull();
    await page.getByLabel("Code", { exact: true }).fill(code);
    await save(page);
    await expect(page.locator(".form-error")).toHaveCount(0);
    await expect(issuer).toHaveValue("naemt");
    await expect(mapping).toHaveValue(mapped.id);
    await page.reload();
    await expect(issuer).toHaveValue("naemt");
    await expect(mapping).toHaveValue(mapped.id);

    await kind.selectOption("ems");
    await expect(mapping).toHaveValue("");
    await expect(mapping.locator(`option[value="${mapped.id}"]`)).toHaveCount(
      0,
    );
    await expect(mapping.locator(`option[value="${other.id}"]`)).toHaveCount(1);
    await save(page);
    await expect(kind).toHaveValue("ems");
    await expect(mapping).toHaveValue("");
    await page.reload();
    await expect(kind).toHaveValue("ems");
    await expect(mapping).toHaveValue("");

    // Client navigation to a different record must not reuse the old draft.
    await page.getByRole("link", { name: "Back", exact: true }).click();
    await page.getByRole("link", { name: duplicate, exact: true }).click();
    await expect(issuer).toHaveValue("");
    await expect(kind).toHaveValue("fire");
  } finally {
    await pool.query("delete from training_codes where id = any($1::uuid[])", [
      rows.map((row) => row.id),
    ]);
    await pool.end();
  }
});

test("MTU catalog item edit keeps its dropdown selections", async ({
  page,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "Mutating dropdown coverage runs once on chromium.",
  );
  const pool = new Pool({ connectionString: connectionString(), max: 1 });
  const name = `E2E MTU ${crypto.randomUUID().slice(0, 8)}`;
  let id: string | undefined;
  try {
    await page.goto("/staff/mtu-catalog/new");
    await page.getByRole("combobox", { name: "Kind" }).selectOption("supplies");
    await page.getByLabel("Name").fill(name);
    await page.getByLabel("Unit label").fill("each");
    await page.getByRole("button", { name: "Create item" }).click();
    await expect(page).toHaveURL(/\/staff\/mtu-catalog$/);

    await page.getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
    const created = await pool.query<{ id: string }>(
      "select id from mtu_catalog_items where name = $1",
      [name],
    );
    id = created.rows[0]?.id;
    if (!id) throw new Error("MTU catalog item id is missing.");

    const kind = page.getByRole("combobox", { name: "Kind" });
    const rounding = page.getByRole("combobox", { name: "Rounding" });
    await expect(kind).toHaveValue("supplies");
    await expect(rounding).toHaveValue("ceil");
    await rounding.selectOption("exact");
    await save(page);
    await expect(rounding).toHaveValue("exact");
    await expect(kind).toHaveValue("supplies");
    await save(page);
    await expect(rounding).toHaveValue("exact");
    await page.reload();
    await expect(rounding).toHaveValue("exact");
    await expect(kind).toHaveValue("supplies");
  } finally {
    if (id) {
      await pool.query("delete from mtu_catalog_items where id = $1", [id]);
    }
    await pool.end();
  }
});

test("class details edit keeps training site and host agency", async ({
  page,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "Mutating dropdown coverage runs once on chromium.",
  );
  const pool = new Pool({ connectionString: connectionString(), max: 1 });
  const suffix = crypto.randomUUID();
  const site = await pool.query<{ id: string }>(
    "insert into training_sites (name) values ($1) returning id",
    [`E2E Dropdown Site ${suffix}`],
  );
  const system = await pool.query<{ id: string; name: string }>(
    `select rs.id, rs.name from reporting_systems rs
     join reporting_requirement_sets rrs
       on rrs.reporting_system_id = rs.id and rrs.is_active = true
     where rs.is_active = true and rs.code = 'mtu'
     limit 1`,
  );
  const siteId = site.rows[0]?.id;
  const systemName = system.rows[0]?.name;
  let classId: string | undefined;
  try {
    if (!siteId || !systemName) {
      throw new Error("Class browser fixtures were not created.");
    }
    await page.goto("/staff/classes/new");
    await page.getByLabel(systemName).check();
    await page.getByLabel("KBEMS / KEMSIS").check();
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page
      .getByRole("combobox", { name: "Category" })
      .selectOption({ label: "Airway" });
    await page.getByLabel("EMS course name").fill(`E2E Dropdown ${suffix}`);
    await page.getByLabel("Course type").selectOption("continuing_education");
    await page
      .getByLabel("Course description or objectives")
      .fill("Airway management");
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page
      .getByRole("combobox", { name: "Training site" })
      .selectOption(siteId);
    const agency = page.getByRole("combobox", { name: "Host agency" });
    const agencyOptions = await agency
      .locator("option:not([value=''])")
      .evaluateAll((options) =>
        options.map((option) => (option as HTMLOptionElement).value),
      );
    const currentAgency = await agency.inputValue();
    const agencyId = agencyOptions.find((value) => value !== currentAgency);
    if (!agencyId) throw new Error("A second host agency is required.");
    await agency.selectOption(agencyId);
    await page.getByLabel("Date and start time").fill("2026-09-10T09:00");
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page.getByRole("button", { name: "Create & open" }).click();
    await expect(page.getByText("Class is open")).toBeVisible();
    const createdClass = await pool.query<{ id: string }>(
      "select id from classes where name = $1",
      [`E2E Dropdown ${suffix}`],
    );
    classId = createdClass.rows[0]?.id;
    if (!classId) throw new Error("Created class id is missing.");

    await page.goto(`/staff/classes/${classId}/edit`);
    const siteSelect = page.getByRole("combobox", { name: "Training site" });
    const agencySelect = page.getByRole("combobox", { name: "Host agency" });
    await expect(siteSelect).toHaveValue(siteId);
    await siteSelect.selectOption(siteId);
    await agencySelect.selectOption(agencyId);
    await save(page, "Save class details");
    await expect(siteSelect).toHaveValue(siteId);
    await expect(agencySelect).toHaveValue(agencyId);
    await save(page, "Save class details");
    await expect(siteSelect).toHaveValue(siteId);
    await expect(agencySelect).toHaveValue(agencyId);
    await page.reload();
    await expect(siteSelect).toHaveValue(siteId);
    await expect(agencySelect).toHaveValue(agencyId);

    // The class carries one subject; its category dropdown must survive a save.
    const subjectCategory = page
      .locator('select[name="trainingCodeId"]')
      .first();
    const categoryOptions = await subjectCategory
      .locator("option:not([value=''])")
      .evaluateAll((options) =>
        options.map((option) => (option as HTMLOptionElement).value),
      );
    const currentCategory = await subjectCategory.inputValue();
    const nextCategory = categoryOptions.find(
      (value) => value !== currentCategory,
    );
    if (!nextCategory)
      throw new Error("A subject category option is required.");
    await subjectCategory.selectOption(nextCategory);
    await save(page, "Update subject");
    await expect(subjectCategory).toHaveValue(nextCategory);
    await save(page, "Update subject");
    await expect(subjectCategory).toHaveValue(nextCategory);
    await page.reload();
    await expect(subjectCategory).toHaveValue(nextCategory);
  } finally {
    await pool.end();
  }
});

test("account edit keeps role, status, and instructor level", async ({
  page,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "Mutating dropdown coverage runs once on chromium.",
  );
  const pool = new Pool({ connectionString: connectionString(), max: 1 });
  const accountName = `e2e-dropdown-${crypto.randomUUID().slice(0, 8)}`;
  const displayName = `E2E Dropdown ${crypto.randomUUID().slice(0, 8)}`;
  try {
    await page.goto("/staff/accounts/new");
    await page.getByLabel("Username").fill(accountName);
    await page.getByLabel("Display name").fill(displayName);
    await page.getByLabel("Initial password").fill("E2E-temporary-pass-9");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText("Staff account updated.")).toBeVisible();

    await page.goto("/staff/accounts");
    await page.getByRole("link", { name: displayName }).click();
    const role = page.getByRole("combobox", { name: "Account level" });
    const status = page.getByRole("combobox", { name: "Status" });
    const level = page.getByRole("combobox", { name: "Fire Instructor level" });
    await role.selectOption("training-major");
    await status.selectOption("false");
    await save(page);
    await expect(role).toHaveValue("training-major");
    await expect(status).toHaveValue("false");
    await save(page);
    await expect(role).toHaveValue("training-major");
    await expect(status).toHaveValue("false");
    await level.selectOption("2");
    await save(page, "Save profile");
    await expect(level).toHaveValue("2");
    await save(page, "Save profile");
    await expect(level).toHaveValue("2");
    await page.reload();
    await expect(role).toHaveValue("training-major");
    await expect(status).toHaveValue("false");
    await expect(level).toHaveValue("2");
  } finally {
    const created = await pool.query<{ id: string }>(
      "select id from users where username = $1",
      [accountName],
    );
    const userId = created.rows[0]?.id;
    if (userId) {
      await pool.query("delete from user_roles where user_id = $1", [userId]);
      await pool.query("delete from users where id = $1", [userId]);
    }
    await pool.end();
  }
});
