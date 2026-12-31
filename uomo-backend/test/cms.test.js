const { test, before, after, describe } = require("node:test");
const assert = require("node:assert/strict");
const { execFile } = require("node:child_process");
const os = require("node:os");
const path = require("node:path");
const mongoose = require("mongoose");
const sharp = require("sharp");
const { start, stop, api, createUser, signIn, PASSWORD } = require("./helpers");
const Category = require("../src/models/categoryModel");
const Media = require("../src/models/mediaModel");
const Order = require("../src/models/orderModel");
const Page = require("../src/models/pageModel");
const Product = require("../src/models/productModel");
const Role = require("../src/models/roleModel");
const User = require("../src/models/userModel");
const ActivityLog = require("../src/models/activityLogModel");
const { DEFAULT_ROLES, ROLE_VERSION } = require("../src/utils/permissions");

const tokens = {};
const roles = {};
const STAFF = {
  manager: "Admin",
  content: "Content manager",
  editor: "Editor",
  media: "Media manager",
};

const as = (who, method, url, body) =>
  api(method, url, { token: tokens[who], body });
const status = async (...args) => (await as(...args)).status;

const picture = (width, height) => {
  const create = { width, height, channels: 3, background: "#c33" };
  return sharp({ create }).png().toBuffer();
};
const upload = (
  who,
  buffer,
  { name = "a.png", folder, url = "/media", field } = {},
) => {
  const form = new FormData();
  form.append(field || "files", new Blob([buffer]), name);
  if (folder) form.append("folder", folder);
  return api("POST", url, { token: tokens[who], form });
};

before(async () => {
  await start();
  const saved = await Role.insertMany(
    DEFAULT_ROLES.map((role) => ({ ...role, version: ROLE_VERSION })),
  );
  saved.forEach((role) => {
    roles[role.name] = String(role._id);
  });
  await createUser({ email: "owner@example.com", role: "admin" });
  for (const [who, name] of Object.entries(STAFF)) {
    await createUser({
      name: who,
      email: `${who}@example.com`,
      role: "staff",
      staffRole: roles[name],
    });
  }
  for (const who of ["owner", ...Object.keys(STAFF)]) {
    tokens[who] = await signIn(`${who}@example.com`);
  }
});
after(stop);

describe("granular permissions", () => {
  // path: who may read it, besides the owner and the "Admin" role
  const matrix = {
    "/cms/admin/home": ["content", "editor"],
    "/cms/admin/pages": ["content", "editor"],
    "/cms/admin/faqs": ["content", "editor"],
    "/cms/admin/seo": ["content"],
    "/staff": [],
    "/staff/activity": [],
    "/analytics/vitals": [],
    "/payments": [],
    "/analytics/website": ["content", "editor", "media"],
  };
  for (const [url, allowed] of Object.entries(matrix)) {
    test(`${url} opens only for the right roles`, async () => {
      for (const who of ["owner", ...Object.keys(STAFF)]) {
        const may = ["owner", "manager", ...allowed].includes(who);
        assert.equal(await status(who, "GET", url), may ? 200 : 403, who);
      }
    });
  }

  test("each group of settings needs its own permission", async () => {
    const save = (who, body) => status(who, "PUT", "/cms/admin/settings", body);
    assert.equal(await save("content", { footer: { copyright: "x" } }), 200);
    assert.equal(await save("content", { seo: { title: "Shop" } }), 200);
    assert.equal(await save("content", { store: { phone: "1" } }), 403);
    assert.equal(await save("content", { tracking: {} }), 403);
    // One forbidden group stops the whole request
    assert.equal(
      await save("content", { seo: { title: "No" }, store: { phone: "1" } }),
      403,
    );
    assert.equal(await save("editor", { footer: { copyright: "y" } }), 403);
    const { body } = await api("GET", "/cms/settings");
    assert.equal(body.seo.title, "Shop");
  });

  test("a role from an older version keeps what it could do", async () => {
    const old = await Role.create({
      name: "Old editor",
      permissions: ["content.manage", "products.manage"],
    });
    await createUser({
      email: "old@example.com",
      role: "staff",
      staffRole: old._id,
    });
    tokens.old = await signIn("old@example.com");
    for (const url of ["/cms/admin/home", "/cms/admin/pages"]) {
      assert.equal(await status("old", "GET", url), 200);
    }
    const create = await as("old", "POST", "/categories", {
      title: "Old way",
      image: "https://example.com/a.png",
    });
    assert.equal(create.status, 201);
    assert.equal(await status("old", "GET", "/staff"), 403);
    // Saving the role again makes the list exact
    await as("owner", "PUT", `/staff/roles/${old._id}`, {
      name: "Old editor",
      permissions: ["content.manage"],
    });
    assert.equal(await status("old", "GET", "/cms/admin/home"), 403);
  });
});

describe("staff", () => {
  const person = (extra) => ({
    name: "New Person",
    email: `p${Math.random().toString(36).slice(2)}@example.com`,
    password: PASSWORD,
    role: "staff",
    staffRole: roles.Editor,
    ...extra,
  });

  test("an Admin adds staff but cannot make or touch a super admin", async () => {
    assert.equal(await status("manager", "POST", "/staff", person()), 201);
    assert.equal(
      await status("manager", "POST", "/staff", person({ role: "admin" })),
      403,
    );
    const owner = await User.findOne({ role: "admin" }).lean();
    const url = `/staff/${owner._id}`;
    assert.equal(
      await status("manager", "PUT", url, { password: "Hacked123!" }),
      403,
    );
    assert.equal(await status("manager", "PUT", url, { isActive: false }), 403);
    assert.equal(await status("manager", "DELETE", url), 403);
    assert.equal(await status("manager", "POST", `${url}/password-reset`), 403);
    const self = await User.findOne({ email: "manager@example.com" }).lean();
    assert.equal(
      await status("manager", "PUT", `/staff/${self._id}`, { role: "admin" }),
      400,
    );
  });

  test("nobody hands out more access than they have", async () => {
    const limited = await Role.create({
      name: "Team lead",
      permissions: ["staff.manage", "pages.manage"],
      version: ROLE_VERSION,
    });
    await createUser({
      email: "lead@example.com",
      role: "staff",
      staffRole: limited._id,
    });
    tokens.lead = await signIn("lead@example.com");
    const role = (permissions) => ({ name: "Made up", permissions });
    assert.equal(
      await status("lead", "POST", "/staff/roles", role(["orders.manage"])),
      403,
    );
    assert.equal(
      await status("lead", "PUT", `/staff/roles/${limited._id}`, {
        name: "Team lead",
        permissions: ["staff.manage"],
      }),
      400,
    );
    assert.equal(
      await status("lead", "PUT", `/staff/roles/${roles.Editor}`, {
        name: "Editor",
        permissions: ["pages.manage"],
      }),
      403,
    );
    assert.equal(await status("lead", "POST", "/staff", person()), 403);
    const editor = await User.findOne({ email: "editor@example.com" }).lean();
    assert.equal(
      await status("lead", "PUT", `/staff/${editor._id}`, {
        password: "Changed123!",
      }),
      403,
    );
    const made = await as(
      "lead",
      "POST",
      "/staff/roles",
      role(["pages.manage"]),
    );
    assert.equal(made.status, 201);
    assert.equal(
      await status(
        "lead",
        "POST",
        "/staff",
        person({ staffRole: made.body._id }),
      ),
      201,
    );
  });

  test("turning an account off ends its access at once", async () => {
    const { body } = await as("owner", "POST", "/staff", person());
    tokens.temp = await signIn(body.email);
    assert.equal(await status("temp", "GET", "/cms/admin/pages"), 200);
    await as("owner", "PUT", `/staff/${body._id}`, { isActive: false });
    assert.equal(await status("temp", "GET", "/cms/admin/pages"), 401);
  });

  test("details can be edited, and a used email is refused", async () => {
    const { body } = await as("owner", "POST", "/staff", person());
    const edit = (changes) => as("owner", "PUT", `/staff/${body._id}`, changes);
    const saved = await edit({ name: "Renamed", phone: "01799" });
    assert.deepEqual([saved.body.name, saved.body.phone], ["Renamed", "01799"]);
    assert.equal((await edit({ phone: "" })).body.phone, undefined);
    assert.equal((await edit({ email: "owner@example.com" })).status, 409);
  });

  test("the log names what changed and records sign-ins", async () => {
    await api("POST", "/auth/login", {
      body: { identifier: "editor@example.com", password: "wrong-one" },
    });
    await as("content", "POST", "/cms/admin/pages", { title: "Logged page" });
    await new Promise((resolve) => setTimeout(resolve, 100));
    const editor = await User.findOne({ email: "editor@example.com" }).lean();
    const { body } = await as(
      "owner",
      "GET",
      `/staff/activity?user=${editor._id}&area=auth`,
    );
    assert.ok(body.items.some((item) => item.action === "Failed sign-in"));
    assert.ok(body.items.some((item) => item.action === "Signed in"));
    assert.ok(
      await ActivityLog.exists({ subject: "Logged page", userName: "content" }),
    );
  });
});

describe("pages", () => {
  const section = (id, type, settings) => ({ id, type, settings });

  test("sections, banner and hidden sections", async () => {
    const { body, status: code } = await as(
      "owner",
      "POST",
      "/cms/admin/pages",
      {
        title: "Our story",
        status: "published",
        banner: { image: "https://example.com/b.jpg", text: "Since 2010" },
        sections: [
          section("s", "stats", { items: [{ value: "12", label: "Shops" }] }),
          section("t", "testimonials", {
            items: [{ quote: "Lovely", name: "Nadia", rating: 5 }],
          }),
          { ...section("h", "richText", { html: "secret" }), visible: false },
        ],
      },
    );
    assert.equal(code, 201);
    const live = await api("GET", `/cms/pages/slug/${body.slug}`);
    assert.deepEqual(
      live.body.sections.map((item) => item.type),
      ["stats", "testimonials"],
    );
    assert.equal(live.body.banner.text, "Since 2010");
    assert.ok(!JSON.stringify(live.body).includes("secret"));
  });

  test("an editor drafts changes to a live page; someone else publishes", async () => {
    const { body: page } = await as("owner", "POST", "/cms/admin/pages", {
      title: "Care guide",
      content: "<p>Old</p>",
      status: "published",
    });
    const url = `/cms/admin/pages/${page._id}`;
    const live = async () =>
      (await api("GET", "/cms/pages/slug/care-guide")).body;

    assert.equal(await status("editor", "PUT", url, { title: "X" }), 403);
    assert.equal(await status("editor", "DELETE", url), 403);
    const draft = await as("editor", "PUT", `${url}/draft`, {
      content: "<p>New</p><script>1</script>",
    });
    assert.equal(draft.body.draft.content, "<p>New</p>");
    assert.equal((await live()).content, "<p>Old</p>");
    assert.equal((await live()).draft, undefined);
    assert.equal(
      await status("editor", "PUT", url, { status: "published" }),
      403,
    );
    await as("content", "PUT", url, { status: "published" });
    assert.equal((await live()).content, "<p>New</p>");
    assert.equal((await Page.findById(page._id).lean()).draft, null);
  });

  test("discarding a draft leaves the live page alone", async () => {
    const { body } = await as("owner", "POST", "/cms/admin/pages", {
      title: "Discard me",
      content: "<p>Live</p>",
      status: "published",
    });
    const url = `/cms/admin/pages/${body._id}/draft`;
    await as("editor", "PUT", url, { content: "<p>No</p>" });
    const { body: after } = await as("editor", "DELETE", url);
    assert.equal(after.draft, null);
    assert.equal(after.content, "<p>Live</p>");
  });

  test("an old address leads to the page's new one", async () => {
    const { body } = await as("owner", "POST", "/cms/admin/pages", {
      title: "Size guide",
      status: "published",
    });
    await as("owner", "PUT", `/cms/admin/pages/${body._id}`, { slug: "sizes" });
    const old = await api("GET", "/cms/pages/slug/size-guide");
    assert.equal(old.body.slug, "sizes");
  });

  test("built-in pages can be edited, but not moved or listed", async () => {
    assert.equal((await api("GET", "/cms/pages/slug/contact")).status, 404);
    const { body } = await as(
      "content",
      "POST",
      "/cms/admin/pages/builtin/contact",
    );
    assert.equal(body.title, "Contact us");
    await as("content", "PUT", `/cms/admin/pages/${body._id}`, {
      title: "Talk to us",
      slug: "elsewhere",
      status: "published",
    });
    const live = await api("GET", "/cms/pages/slug/contact");
    assert.equal(live.body.title, "Talk to us");
    const { body: listed } = await api("GET", "/cms/pages");
    assert.ok(!listed.items.some((item) => item.slug === "contact"));
    const { body: admin } = await as("content", "GET", "/cms/admin/pages");
    assert.ok(!admin.items.some((item) => item.kind === "builtin"));
    assert.equal(
      await status("content", "POST", "/cms/admin/pages/builtin/nope"),
      404,
    );
  });
});

describe("publishing", () => {
  test("editors save hidden records only", async () => {
    const faq = { question: "Q?", answer: "A", isActive: true };
    const { body } = await as("editor", "POST", "/cms/admin/faqs", faq);
    assert.equal(body.isActive, false);
    const url = `/cms/admin/faqs/${body._id}`;
    assert.equal(await status("editor", "PUT", url, { answer: "B" }), 200);
    assert.equal(await status("editor", "PUT", url, { isActive: true }), 403);
    assert.equal(await status("content", "PUT", url, { isActive: true }), 200);
    assert.equal(await status("editor", "PUT", url, { answer: "C" }), 403);
    assert.equal(await status("editor", "DELETE", url), 403);

    const post = await as("editor", "POST", "/journals", {
      title: "Draft post",
      content: "<p>x</p>",
      coverImage: "https://example.com/c.jpg",
      isActive: true,
    });
    assert.equal(post.body.isActive, false);
    assert.equal(
      await status("editor", "POST", "/cms/admin/home/publish", {
        sections: [],
      }),
      403,
    );
    assert.equal(
      await status("editor", "PUT", "/cms/admin/home/draft", { sections: [] }),
      200,
    );
  });

  test("a post dated in the future waits for its day", async () => {
    const { body } = await as("owner", "POST", "/journals", {
      title: "Tomorrow",
      content: "<p>x</p>",
      coverImage: "https://example.com/c.jpg",
      publishedAt: new Date(Date.now() + 86400000).toISOString(),
    });
    const { body: list } = await api("GET", "/journals");
    assert.ok(!list.items.some((item) => item._id === body._id));
    assert.equal((await api("GET", `/journals/slug/${body.slug}`)).status, 404);
    assert.equal(await status("owner", "GET", `/journals/${body._id}`), 200);
  });
});

describe("categories", () => {
  const image = "https://example.com/a.png";
  const create = (body) =>
    as("content", "POST", "/categories", { image, ...body });

  test("addresses are made, kept unique, and old ones redirect", async () => {
    const { body } = await create({
      title: "Winter Coats",
      description: "Warm",
      imageAlt: "A coat",
      seo: { title: "Coats", description: "Buy coats" },
    });
    assert.equal(body.slug, "winter-coats");
    assert.equal(
      (await create({ title: "Winter coats" })).body.slug,
      "winter-coats-2",
    );
    assert.equal(
      (await create({ title: "Other", slug: "winter-coats" })).status,
      409,
    );
    await as("content", "PUT", `/categories/${body._id}`, { slug: "coats" });
    const old = await api("GET", "/categories/slug/winter-coats");
    assert.equal(old.body.slug, "coats");
    assert.equal(old.body.description, "Warm");
  });

  test("a category from before addresses still opens", async () => {
    await Category.collection.insertOne({
      title: "Old Hats",
      image,
      isActive: true,
    });
    const { body, status: code } = await api(
      "GET",
      "/categories/slug/old-hats",
    );
    assert.equal(code, 200);
    assert.equal(body.title, "Old Hats");
    const hidden = await create({ title: "Hidden one", isActive: false });
    assert.equal(
      (await api("GET", `/categories/slug/${hidden.body.slug}`)).status,
      404,
    );
  });
});

describe("media library", () => {
  test("large photos are made smaller and lose their location data", async () => {
    const photo = await sharp({
      create: { width: 4000, height: 1000, channels: 3, background: "#393" },
    })
      .withExif({ IFD0: { Copyright: "secret-place" } })
      .jpeg()
      .toBuffer();
    const { body } = await upload("media", photo, {
      name: "big.jpg",
      folder: "Summer 2027",
    });
    const [item] = body.items;
    assert.deepEqual([item.width, item.height], [2560, 640]);
    assert.equal(item.mimeType, "image/webp");
    assert.equal(item.folder, "Summer 2027");
    const { body: folders } = await as("media", "GET", "/media/folders");
    assert.ok(folders.items.some((row) => row.name === "Summer 2027"));
  });

  test("PDFs are kept as files; scripts are refused", async () => {
    const pdf = Buffer.from("%PDF-1.4\n%fake\n");
    const { body } = await upload("media", pdf, { name: "guide.pdf" });
    assert.equal(body.items[0].kind, "file");
    const { body: files } = await as("media", "GET", "/media?kind=file");
    assert.equal(files.total, 1);
    assert.equal(
      (await upload("media", Buffer.from("<svg onload=alert(1)>"))).status,
      400,
    );
    // A picture's place cannot be taken by a PDF
    const image = (await upload("media", await picture(5, 5))).body.items[0];
    assert.equal(
      (
        await upload("media", pdf, {
          url: `/media/${image._id}/replace`,
          field: "file",
        })
      ).status,
      400,
    );
  });

  test("replacing changes every place at once, drafts and past orders aside", async () => {
    const [item] = (await upload("owner", await picture(20, 10))).body.items;
    const old = item.url;
    const product = await Product.create({
      name: "Bag",
      slug: "bag",
      price: 10,
      images: ["https://example.com/first.png", old],
      description: `<img src="${old}">`,
    });
    const page = await Page.create({
      title: "With image",
      slug: "with-image",
      sections: [{ id: "a", type: "imageText", settings: { image: old } }],
      draft: { banner: { image: old } },
    });
    await as("owner", "PUT", "/cms/admin/settings", {
      store: { logoUrl: old },
    });
    const { body: usage } = await as(
      "owner",
      "GET",
      `/media/${item._id}/usage`,
    );
    assert.deepEqual(usage.usage.sort(), [
      "Page: With image",
      "Product: Bag",
      "Store settings",
    ]);
    assert.equal(await status("owner", "DELETE", `/media/${item._id}`), 409);
    assert.equal(
      (
        await upload("editor", await picture(3, 3), {
          url: `/media/${item._id}/replace`,
          field: "file",
        })
      ).status,
      403,
    );

    const { body: after } = await upload("owner", await picture(40, 30), {
      url: `/media/${item._id}/replace`,
      field: "file",
    });
    assert.notEqual(after.url, old);
    assert.equal(after.width, 40);
    const [newProduct, newPage, settings] = await Promise.all([
      Product.findById(product._id).lean(),
      Page.findById(page._id).lean(),
      api("GET", "/cms/settings"),
    ]);
    assert.deepEqual(newProduct.images, [
      "https://example.com/first.png",
      after.url,
    ]);
    assert.ok(newProduct.description.includes(after.url));
    assert.equal(newPage.sections[0].settings.image, after.url);
    assert.equal(newPage.draft.banner.image, after.url);
    assert.equal(settings.body.store.logoUrl, after.url);
    assert.ok(!(await Order.exists({ "items.image": after.url })));
  });

  test("descriptions reach the website by themselves", async () => {
    const [item] = (await upload("owner", await picture(20, 10))).body.items;
    await as("media", "PUT", `/media/${item._id}`, { alt: "Red wall" });
    const { body } = await as("owner", "POST", "/cms/admin/pages", {
      title: "Described",
      status: "published",
      banner: { image: item.url },
      content: `<p><img src="${item.url}"></p>`,
    });
    assert.match(body.content, /alt="Red wall"/);
    assert.match(body.content, /width="20" height="10"/);
    const live = await api("GET", "/cms/pages/slug/described");
    assert.equal(live.body.alts[item.url], "Red wall");
    const { body: missing } = await as("media", "GET", "/media?missing=alt");
    assert.ok(!missing.items.some((row) => row._id === item._id));
    assert.ok(await Media.exists({ alt: "Red wall" }));
  });
});

describe("search engines, tracking and speed", () => {
  test("texts can be changed without the right to edit the record", async () => {
    const product = await Product.create({
      name: "Hat",
      slug: "hat",
      price: 5,
    });
    const body = { title: "Hats", description: "A hat for every day." };
    const url = `/cms/admin/seo/product/${product._id}`;
    assert.equal(await status("editor", "PUT", url, body), 403);
    assert.equal(await status("content", "PUT", url, body), 200);
    const saved = await Product.findById(product._id).lean();
    assert.deepEqual({ ...saved.seo }, body);
    assert.equal(saved.price, 5);

    assert.equal(
      await status("content", "PUT", "/cms/admin/seo/builtin/faq", body),
      200,
    );
    assert.equal(
      (await api("GET", "/cms/pages/slug/faq")).body.seo.title,
      "Hats",
    );
    const { body: list } = await as(
      "content",
      "GET",
      "/cms/admin/seo?limit=200",
    );
    const faq = list.items.find((item) => item.path === "/faq");
    assert.ok(faq.issues.includes("Same title as another page"));
    assert.equal(
      await status("content", "PUT", "/cms/admin/seo/user/1", body),
      404,
    );
  });

  test("tracking ids have to look like tracking ids", async () => {
    const save = (tracking) =>
      as("owner", "PUT", "/cms/admin/settings", { tracking });
    assert.equal(
      (await save({ googleAnalyticsId: "G-1';alert(1)//" })).status,
      400,
    );
    assert.equal(
      (await save({ googleAnalyticsId: "G-ABC123DEF4" })).status,
      200,
    );
  });

  test("speed is the value three out of four visits stay under", async () => {
    const send = (body) => api("POST", "/analytics/vitals", { body });
    for (const LCP of [900, 1500, 2050, 9000]) {
      const { status: code } = await send({
        page: "home",
        device: "mobile",
        metrics: { LCP, CLS: 0 },
      });
      assert.equal(code, 204);
    }
    assert.equal(
      (await send({ page: "$where", device: "mobile", metrics: {} })).status,
      400,
    );
    const { body } = await as("owner", "GET", "/analytics/vitals");
    assert.deepEqual(body.all.LCP, { value: 2100, visits: 4, rating: "good" });
    assert.equal(body.pages[0].page, "home");
  });
});

describe("migration", () => {
  const migrate = (...args) =>
    new Promise((resolve, reject) => {
      const { host, port, name } = mongoose.connection;
      execFile(
        process.execPath,
        [path.resolve(__dirname, "../scripts/migrate.js"), ...args],
        {
          env: {
            ...process.env,
            BACKUP_DIR: os.tmpdir(),
            MONGO_URI: `mongodb://${host}:${port}/${name}?directConnection=true`,
          },
        },
        (error, stdout) => (error ? reject(error) : resolve(stdout)),
      );
    });

  test("a trial run changes nothing; applying twice is safe", async () => {
    await Category.collection.insertOne({
      title: "Before Slugs",
      image: "https://example.com/a.png",
      isActive: true,
    });
    await Role.collection.insertOne({
      name: "Before split",
      permissions: ["content.manage"],
    });
    const find = () => Category.findOne({ title: "Before Slugs" }).lean();
    assert.match(await migrate(), /Nothing was changed/);
    assert.equal((await find()).slug, undefined);
    await migrate("--apply");
    assert.equal((await find()).slug, "before-slugs");
    const role = await Role.findOne({ name: "Before split" }).lean();
    assert.ok(role.permissions.includes("content.publish"));
    assert.match(await migrate("--apply"), /up to date/);
  });
});
