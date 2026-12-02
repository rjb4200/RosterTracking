import { expect, type Page, test } from "@playwright/test";
import { Pool } from "pg";

import { signIn } from "./support/auth";
import { e2eDatabaseUrl } from "./support/database";

const username = process.env.E2E_STAFF_USERNAME;
const password = process.env.E2E_STAFF_PASSWORD;

function connectionString(): string {
  const value = e2eDatabaseUrl();
  if (!value) throw new Error("E2E_DATABASE_URL is not set.");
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

test("training category edit keeps text and checkbox values", async ({
  page,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "Mutating field coverage runs once on chromium.",
  );
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (/controlled input|uncontrolled input/i.test(message.text())) {
      warnings.push(message.text());
    }
  });
  const pool = new Pool({ connectionString: connectionString(), max: 1 });
  const suffix = crypto.randomUUID().slice(0, 8);
  const originalTitle = `E2E old title ${suffix}`;
  const newTitle = `E2E new title ${suffix}`;
  const { rows } = await pool.query<{ id: string }>(
    `insert into training_codes (kind, code, title, source_revision)
     values ('fire', $1, $2, 'manual') returning id`,
    [`E2E-FIELD-${suffix}`, originalTitle],
  );
  const id = rows[0]?.id;
  if (!id) throw new Error("Training category fixture was not created.");
  try {
    await page.goto(`/staff/training-codes/${id}`);
    const title = page.getByLabel("Title", { exact: true });
    const pin = page.getByLabel(/Pin to top/);
    await title.fill(newTitle);
    await pin.check();
    await save(page);
    const stored = await pool.query(
      "select title, is_pinned from training_codes where id = $1",
      [id],
    );
    await test.info().attach("field-after-save", {
      body: JSON.stringify({
        submittedTitle: newTitle,
        submittedPin: true,
        persistedTitle: stored.rows[0]?.title,
        persistedPin: stored.rows[0]?.is_pinned,
        displayedTitle: await title.inputValue(),
        displayedPin: await pin.isChecked(),
      }),
      contentType: "application/json",
    });
    expect(stored.rows[0]?.title).toBe(newTitle);
    expect(stored.rows[0]?.is_pinned).toBe(true);
    await expect(title).toHaveValue(newTitle);
    await expect(pin).toBeChecked();
    await save(page);
    await expect(title).toHaveValue(newTitle);
    await expect(pin).toBeChecked();
    await page.reload();
    await expect(title).toHaveValue(newTitle);
    await expect(pin).toBeChecked();
    expect(warnings).toEqual([]);
  } finally {
    await pool.query("delete from training_codes where id = $1", [id]);
    await pool.end();
  }
});

test("rejected edit keeps typed text and checkbox state", async ({ page }) => {
  test.skip(
    test.info().project.name !== "chromium",
    "Mutating field coverage runs once on chromium.",
  );
  const pool = new Pool({ connectionString: connectionString(), max: 1 });
  const suffix = crypto.randomUUID().slice(0, 8);
  const code = `E2E-KEEP-${suffix}`;
  const duplicate = `E2E-TAKEN-${suffix}`;
  const originalTitle = `E2E rejected old ${suffix}`;
  const typedTitle = `E2E rejected new ${suffix}`;
  const { rows } = await pool.query<{ id: string }>(
    `insert into training_codes (kind, code, title, source_revision)
     values ('fire', $1, $2, 'manual'), ('fire', $3, $3, 'manual') returning id`,
    [code, originalTitle, duplicate],
  );
  const id = rows[0]?.id;
  if (!id) throw new Error("Training category fixtures were not created.");
  try {
    await page.goto(`/staff/training-codes/${id}`);
    const title = page.getByLabel("Title", { exact: true });
    const codeField = page.getByLabel("Code", { exact: true });
    const pin = page.getByLabel(/Pin to top/);
    await title.fill(typedTitle);
    await pin.check();
    await codeField.fill(duplicate);
    await save(page);
    await expect(page.locator(".form-error")).toContainText("already exists");
    await expect(title).toHaveValue(typedTitle);
    await expect(pin).toBeChecked();
    const rejected = await pool.query(
      "select title, is_pinned from training_codes where id = $1",
      [id],
    );
    expect(rejected.rows[0]?.title).toBe(originalTitle);
    expect(rejected.rows[0]?.is_pinned).toBe(false);

    await codeField.fill(code);
    await save(page);
    await expect(page.locator(".form-error")).toHaveCount(0);
    await expect(title).toHaveValue(typedTitle);
    await expect(pin).toBeChecked();
    await page.reload();
    await expect(title).toHaveValue(typedTitle);
    await expect(pin).toBeChecked();
  } finally {
    await pool.query("delete from training_codes where id = any($1::uuid[])", [
      rows.map((row) => row.id),
    ]);
    await pool.end();
  }
});

test("MTU catalog item edit keeps name and mileage checkbox", async ({
  page,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "Mutating field coverage runs once on chromium.",
  );
  const pool = new Pool({ connectionString: connectionString(), max: 1 });
  const suffix = crypto.randomUUID().slice(0, 8);
  const createdName = `E2E MTU transport ${suffix}`;
  const renamed = `E2E MTU transport renamed ${suffix}`;
  let id: string | undefined;
  try {
    await page.goto("/staff/mtu-catalog/new");
    await page
      .getByRole("combobox", { name: "Kind" })
      .selectOption("transport");
    await page.getByLabel("Name").fill(createdName);
    await page.getByRole("button", { name: "Create item" }).click();
    await expect(page).toHaveURL(/\/staff\/mtu-catalog$/);

    await page.getByRole("link", { name: createdName }).click();
    await expect(
      page.getByRole("heading", { name: createdName, level: 1 }),
    ).toBeVisible();
    const created = await pool.query<{ id: string }>(
      "select id from mtu_catalog_items where name = $1",
      [createdName],
    );
    id = created.rows[0]?.id;
    if (!id) throw new Error("MTU catalog item id is missing.");

    const name = page.getByLabel("Name");
    const mileage = page.getByLabel(/Requires a mileage estimate/);
    await name.fill(renamed);
    await mileage.check();
    await save(page);
    await expect(name).toHaveValue(renamed);
    await expect(mileage).toBeChecked();
    await save(page);
    await expect(name).toHaveValue(renamed);
    await expect(mileage).toBeChecked();
    await page.reload();
    await expect(name).toHaveValue(renamed);
    await expect(mileage).toBeChecked();
  } finally {
    if (id) {
      await pool.query("delete from mtu_catalog_items where id = $1", [id]);
    }
    await pool.end();
  }
});

test("class edit keeps details and still clears the add-subject form", async ({
  page,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "Mutating field coverage runs once on chromium.",
  );
  const pool = new Pool({ connectionString: connectionString(), max: 1 });
  const suffix = crypto.randomUUID().slice(0, 8);
  const courseName = `E2E Field Course ${suffix}`;
  const description = `Objective text ${suffix}`;
  const subjectTitle = `Subject title ${suffix}`;
  const lessonPlan = `Lesson plan ${suffix}`;
  let classId: string | undefined;
  try {
    const site = await pool.query<{ id: string }>(
      "insert into training_sites (name) values ($1) returning id",
      [`E2E Field Site ${suffix}`],
    );
    const agency = await pool.query<{ id: string }>(
      "insert into agencies (name) values ($1) returning id",
      [`E2E Field Agency ${suffix}`],
    );
    const staff = await pool.query<{ id: string }>(
      "select id from users where username = $1",
      [username],
    );
    const siteId = site.rows[0]?.id;
    const agencyId = agency.rows[0]?.id;
    const userId = staff.rows[0]?.id;
    if (!siteId || !agencyId || !userId) {
      throw new Error("Class browser fixtures were not created.");
    }
    const created = await pool.query<{ id: string }>(
      `insert into classes (name, training_site_id, created_by_user_id, delivery_method, status, sign_in_token_hash, host_agency_id, course_type, course_number)
       values ($1, $2, $3, 'classroom', 'open', $4, $5, 'continuing_education', 'CE-1') returning id`,
      [courseName, siteId, userId, suffix, agencyId],
    );
    classId = created.rows[0]?.id;
    if (!classId) throw new Error("Class fixture was not created.");

    await page.goto(`/staff/classes/${classId}/edit`);

    const objectives = page.getByLabel("Course description or objectives");
    const className = page.locator("input#name");
    const courseNumber = page.locator("input#courseNumber");
    const accessPin = page.locator('input[name="accessPinEnabled"]');
    await objectives.fill("");
    await objectives.fill(description);
    await className.fill(`Renamed class ${suffix}`);
    await courseNumber.fill(`CN-${suffix}`);
    await accessPin.check();
    await expect(objectives).toHaveValue(description);
    await save(page, "Save class details");
    await expect(objectives).toHaveValue(description);
    await expect(className).toHaveValue(`Renamed class ${suffix}`);
    await expect(courseNumber).toHaveValue(`CN-${suffix}`);
    await expect(accessPin).toBeChecked();

    // With no subjects yet, the add form stays open after adding one.
    const addForm = page
      .locator("form")
      .filter({ has: page.getByRole("button", { name: "Add subject" }) });
    const addTitle = addForm.locator('input[name="title"]');
    const addPlan = addForm.locator('textarea[name="lessonPlan"]');
    await addTitle.fill(subjectTitle);
    await addPlan.fill(lessonPlan);
    await expect(addTitle).toHaveValue(subjectTitle);
    await save(page, "Add subject");
    await expect(addForm.locator('input[name="title"]')).toHaveValue("");
    await expect(addForm.locator('textarea[name="lessonPlan"]')).toHaveValue(
      "",
    );

    // The subject just added is editable and keeps its values.
    const subject = page.locator('input[name="title"]').first();
    const plan = page.locator('textarea[name="lessonPlan"]').first();
    await expect(subject).toHaveValue(subjectTitle);
    await subject.fill("");
    await subject.fill(`Edited ${subjectTitle}`);
    await save(page, "Update subject");
    await expect(subject).toHaveValue(`Edited ${subjectTitle}`);
    await expect(plan).toHaveValue(lessonPlan);

    await page.reload();
    await expect(objectives).toHaveValue(description);
    await expect(className).toHaveValue(`Renamed class ${suffix}`);
    await expect(accessPin).toBeChecked();
    await expect(subject).toHaveValue(`Edited ${subjectTitle}`);
    await expect(plan).toHaveValue(lessonPlan);
  } finally {
    if (classId) {
      await pool.query("delete from class_components where class_id = $1", [
        classId,
      ]);
      await pool.query("delete from classes where id = $1", [classId]);
    }
    await pool.end();
  }
});

test("account and profile edits keep text and checkbox values", async ({
  page,
}) => {
  test.skip(
    test.info().project.name !== "chromium",
    "Mutating field coverage runs once on chromium.",
  );
  const pool = new Pool({ connectionString: connectionString(), max: 1 });
  const suffix = crypto.randomUUID().slice(0, 8);
  const accountName = `e2e-field-${suffix}`;
  const displayName = `E2E Field ${suffix}`;
  const renamed = `E2E Field Renamed ${suffix}`;
  const accountEmail = `account-${suffix}@example.com`;
  const profileEmail = `profile-${suffix}@example.com`;
  try {
    await page.goto("/staff/accounts/new");
    await page.getByLabel("Username").fill(accountName);
    await page.getByLabel("Display name").fill(displayName);
    await page.getByLabel("Initial password").fill("E2E-temporary-pass-9");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText("Staff account updated.")).toBeVisible();

    await page.goto("/staff/accounts");
    await page.getByRole("link", { name: displayName }).click();
    const name = page.getByLabel("Display name");
    const email = page.getByLabel("Email (optional)");
    const mtu = page.getByLabel("MTU instructor");
    const password = page.getByLabel("New password (optional)");
    await name.fill(renamed);
    await email.fill(accountEmail);
    await mtu.check();
    await save(page);
    await expect(name).toHaveValue(renamed);
    await expect(email).toHaveValue(accountEmail);
    await expect(mtu).toBeChecked();
    await expect(password).toHaveValue("");
    await save(page);
    await expect(name).toHaveValue(renamed);
    await expect(mtu).toBeChecked();

    const profileEmailField = page.getByLabel("Email", { exact: true });
    const ffn = page.getByLabel("Firefighter number (FFN)");
    const ems = page.getByLabel("State EMS provider number");
    await profileEmailField.fill(profileEmail);
    await ffn.fill("1234-5678");
    await ems.fill(`EMS-${suffix}`);
    await save(page, "Save profile");
    await expect(profileEmailField).toHaveValue(profileEmail);
    await expect(ffn).toHaveValue("1234-5678");
    await expect(ems).toHaveValue(`EMS-${suffix}`);
    await save(page, "Save profile");
    await expect(profileEmailField).toHaveValue(profileEmail);

    await page.reload();
    await expect(name).toHaveValue(renamed);
    // The account and profile forms edit the same email column.
    await expect(email).toHaveValue(profileEmail);
    await expect(mtu).toBeChecked();
    await expect(profileEmailField).toHaveValue(profileEmail);
    await expect(ffn).toHaveValue("1234-5678");
    await expect(ems).toHaveValue(`EMS-${suffix}`);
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
