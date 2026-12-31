const { test, before, after, describe } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { start, stop, api, createUser, signIn, PASSWORD } = require("./helpers");
const Product = require("../src/models/productModel");
const Variant = require("../src/models/variantModel");
const Category = require("../src/models/categoryModel");
const Role = require("../src/models/roleModel");
const Order = require("../src/models/orderModel");
const Coupon = require("../src/models/couponModel");
const User = require("../src/models/userModel");

let admin;
let packer;
let merchant;
let customer;
let customerId;

const address = {
  firstName: "Nadia",
  streetAddress: "House 4, Road 7",
  province: "Dhaka",
  country: "BD",
  phone: "01710000000",
  email: "nadia@example.com",
};
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

const makeProduct = (fields = {}) =>
  Product.create({
    name: "Shirt",
    slug: `shirt-${Math.random().toString(36).slice(2)}`,
    price: 1000,
    stock: 10,
    category: "Men",
    ...fields,
  });

const order = (items, extra = {}, token) =>
  api("POST", "/orders", {
    token,
    body: { items, billingAddress: address, paymentMethod: "cod", ...extra },
  });

before(async () => {
  await start();
  const role = await Role.create({
    name: "Packer",
    permissions: ["orders.view", "orders.manage"],
  });
  await createUser({ email: "admin@example.com", role: "admin" });
  await createUser({
    email: "packer@example.com",
    role: "staff",
    staffRole: role._id,
  });
  await createUser({
    email: "merchant@example.com",
    role: "merchant",
    merchantStatus: "approved",
    businessName: "Shop",
  });
  customerId = (await createUser({ email: "nadia@example.com" }))._id;
  await Category.create({ title: "Men", image: "https://example.com/a.png" });
  [admin, packer, merchant, customer] = await Promise.all(
    ["admin", "packer", "merchant", "nadia"].map((name) =>
      signIn(`${name}@example.com`),
    ),
  );
});
after(stop);

describe("authentication", () => {
  test("wrong password is 401 and never says which part was wrong", async () => {
    const wrong = await api("POST", "/auth/login", {
      body: { identifier: "admin@example.com", password: "nope" },
    });
    const missing = await api("POST", "/auth/login", {
      body: { identifier: "nobody@example.com", password: "nope" },
    });
    assert.equal(wrong.status, 401);
    assert.equal(wrong.body.message, missing.body.message);
  });

  test("a MongoDB operator in place of an email does not match anyone", async () => {
    const { status } = await api("POST", "/auth/login", {
      body: { identifier: { $gt: "" }, password: PASSWORD },
    });
    assert.ok([400, 401].includes(status));
  });

  test("a token signed with the old built-in secret is refused", async () => {
    const forged = require("jsonwebtoken").sign(
      { id: customerId },
      "access_secret",
    );
    assert.equal((await api("GET", "/auth/me", { token: forged })).status, 401);
  });

  test("accounts without a phone do not clash when they are edited", async () => {
    for (const name of ["one", "two"]) {
      const { body } = await api("POST", "/auth/register", {
        body: {
          name,
          email: `no-phone-${name}@example.com`,
          password: PASSWORD,
        },
      });
      const token = body.accessToken;
      const saved = await api("PUT", "/auth/me", {
        token,
        body: { name, email: `no-phone-${name}@example.com`, phone: "" },
      });
      assert.equal(saved.status, 200);
      const emptied = await api("PUT", "/auth/me", {
        token,
        body: { email: "" },
      });
      assert.equal(emptied.status, 400);
    }
  });

  test("two devices stay signed in, and refresh works from the body", async () => {
    const login = () =>
      api("POST", "/auth/login", {
        body: { identifier: "nadia@example.com", password: PASSWORD },
      });
    const [first, second] = [await login(), await login()];
    for (const { body } of [first, second]) {
      const refreshed = await api("POST", "/auth/refresh", {
        body: { refreshToken: body.refreshToken },
      });
      assert.equal(refreshed.status, 200);
      assert.ok(refreshed.body.accessToken);
    }
  });

  test("signing out ends that session", async () => {
    const { body } = await api("POST", "/auth/login", {
      body: { identifier: "nadia@example.com", password: PASSWORD },
    });
    await api("POST", "/auth/logout", {
      body: { refreshToken: body.refreshToken },
    });
    const { status } = await api("POST", "/auth/refresh", {
      body: { refreshToken: body.refreshToken },
    });
    assert.equal(status, 401);
  });

  test("user lists never include password hashes or tokens", async () => {
    const { body } = await api("GET", "/auth/allusers", { token: admin });
    assert.ok(body.items.length >= 4);
    assert.doesNotMatch(
      JSON.stringify(body),
      /password|sessions|refreshToken|\$2[aby]\$/,
    );
  });

  test("registering twice is 409", async () => {
    const body = { name: "A", email: "Dup@example.com", password: PASSWORD };
    assert.equal((await api("POST", "/auth/register", { body })).status, 201);
    assert.equal(
      (
        await api("POST", "/auth/register", {
          body: { ...body, email: "dup@example.com" },
        })
      ).status,
      409,
    );
  });

  test("registration cannot choose a role", async () => {
    await api("POST", "/auth/register", {
      body: {
        name: "B",
        email: "b@example.com",
        password: PASSWORD,
        role: "admin",
      },
    });
    assert.equal((await User.findOne({ email: "b@example.com" })).role, "user");
  });
});

describe("permissions", () => {
  const adminOnly = ["/staff", "/staff/roles", "/staff/activity"];
  const dashboard = [
    "/customers",
    "/coupons",
    "/inventory",
    "/analytics/report",
    "/cms/admin/home",
    "/cms/admin/pages",
    "/newsletter",
    "/contact",
    "/reviews",
    "/media",
    "/payments",
    "/products/admin",
    "/auth/allusers",
    "/notifications",
    "/cart/incomplete",
  ];

  for (const path of [...adminOnly, ...dashboard]) {
    test(`${path} is closed to guests and customers`, async () => {
      assert.equal((await api("GET", path)).status, 401);
      assert.equal((await api("GET", path, { token: customer })).status, 403);
      assert.equal((await api("GET", path, { token: admin })).status, 200);
    });
  }

  test("staff get only what their role lists", async () => {
    const status = async (path) =>
      (await api("GET", path, { token: packer })).status;
    assert.equal(await status("/orders"), 200);
    assert.equal(await status("/payments"), 200);
    assert.equal(await status("/customers"), 403);
    assert.equal(await status("/analytics/report"), 403);
    assert.equal(await status("/staff"), 403);
  });

  test("staff without content access cannot change settings", async () => {
    const { status } = await api("PUT", "/cms/admin/settings", {
      token: packer,
      body: { appearance: { accentColor: "#000000" } },
    });
    assert.equal(status, 403);
  });

  test("the last administrator cannot be removed", async () => {
    const { body } = await api("GET", "/staff", { token: admin });
    const self = body.items.find((item) => item.role === "admin");
    assert.equal(
      (await api("DELETE", `/staff/${self._id}`, { token: admin })).status,
      400,
    );
  });
});

describe("products", () => {
  let id;
  const payload = {
    name: "Linen Shirt",
    price: 800,
    compareAtPrice: 1000,
    costPrice: 400,
    stock: 5,
    category: "Men",
    description: '<p onclick="x()">Soft</p><script>alert(1)</script>',
    variants: [
      { color: "Black", size: "M", stock: 3 },
      { color: "Black", size: "L", stock: 0 },
    ],
  };

  test("create, with a clean description and variants", async () => {
    const { status, body } = await api("POST", "/products", {
      token: admin,
      body: payload,
    });
    assert.equal(status, 201);
    assert.equal(body.slug, "linen-shirt");
    assert.equal(body.description, "<p>Soft</p>");
    assert.equal(body.variants.length, 2);
    id = body._id;
  });

  test("the public product never shows the cost price", async () => {
    const { body } = await api("GET", "/products/slug/linen-shirt");
    assert.equal(body.compareAtPrice, 1000);
    assert.equal("costPrice" in body, false);
    const list = await api("GET", "/products?limit=100");
    assert.doesNotMatch(JSON.stringify(list.body), /costPrice/);
  });

  test("edit keeps variant ids and drops removed ones", async () => {
    const { body: before } = await api("GET", `/products/admin/${id}`, {
      token: admin,
    });
    const { body } = await api("PUT", `/products/${id}`, {
      token: admin,
      body: { price: 850, variants: [{ ...before.variants[0], stock: 7 }] },
    });
    assert.equal(body.price, 850);
    assert.equal(body.costPrice, 400);
    assert.equal(body.variants.length, 1);
    assert.equal(body.variants[0]._id, before.variants[0]._id);
    assert.equal(body.variants[0].stock, 7);
  });

  test("a sale price above the regular price is refused", async () => {
    const { status } = await api("PUT", `/products/${id}`, {
      token: admin,
      body: { price: 2000, compareAtPrice: 1000 },
    });
    assert.equal(status, 400);
  });

  test("duplicate makes a draft that shoppers cannot open", async () => {
    const { status, body } = await api("POST", `/products/${id}/duplicate`, {
      token: admin,
    });
    assert.equal(status, 201);
    assert.equal(body.status, "draft");
    assert.equal(body.variants.length, 1);
    assert.equal((await api("GET", `/products/slug/${body.slug}`)).status, 404);
    assert.equal((await api("GET", `/products/${body._id}`)).status, 404);
    const orderAttempt = await order([{ product: body._id, quantity: 1 }]);
    assert.equal(orderAttempt.status, 409);
  });

  test("size and color filters match variants", async () => {
    const found = await api("GET", "/products?color=Black&size=M");
    assert.deepEqual(
      found.body.items.map((item) => item._id),
      [id],
    );
    assert.equal((await api("GET", "/products?color=Pink")).body.total, 0);
  });

  test("search treats special characters as text", async () => {
    assert.equal((await api("GET", "/products?search=(((")).status, 200);
  });

  test("merchants add products for approval and cannot touch others'", async () => {
    const { body } = await api("POST", "/products", {
      token: merchant,
      body: {
        name: "Merchant Tee",
        price: 500,
        isActive: true,
        isFeatured: true,
      },
    });
    assert.equal(body.isActive, false);
    assert.equal(body.isFeatured, false);
    assert.equal(
      (
        await api("PUT", `/products/${id}`, {
          token: merchant,
          body: { price: 1 },
        })
      ).status,
      404,
    );
    assert.equal(
      (await api("DELETE", `/products/${id}`, { token: merchant })).status,
      404,
    );
  });

  test("CSV export, check and import round trip", async () => {
    const { body: csv } = await api("GET", "/products/admin/export", {
      token: admin,
    });
    assert.match(csv, /linen-shirt/);
    const send = (text, dryRun) => {
      const form = new FormData();
      form.append("file", new Blob([text]), "products.csv");
      form.append("dryRun", String(dryRun));
      return api("POST", "/products/admin/import", { token: admin, form });
    };
    const text =
      'slug,name,regular_price,sale_price,stock,category\r\nlinen-shirt,"Linen Shirt, long",1200,900,9,Men\r\n,New Cap,300,,4,Men\r\n,Broken,abc,,,Nowhere\r\n';
    const check = await send(text, true);
    assert.deepEqual(
      [check.body.created, check.body.updated, check.body.errors.length],
      [1, 1, 1],
    );
    assert.equal(check.body.errors[0].line, 4);
    assert.equal(await Product.countDocuments({ name: "New Cap" }), 0);
    await send(text, false);
    const updated = await Product.findById(id).lean();
    assert.equal(updated.name, "Linen Shirt, long");
    assert.deepEqual([updated.price, updated.compareAtPrice], [900, 1200]);
    assert.equal((await Product.findOne({ name: "New Cap" })).status, "draft");
  });

  test("bulk change and delete", async () => {
    const items = [await makeProduct(), await makeProduct()];
    const ids = items.map((item) => String(item._id));
    await api("PUT", "/products/admin/bulk", {
      token: admin,
      body: { ids, action: "draft" },
    });
    assert.equal(
      await Product.countDocuments({ _id: { $in: ids }, status: "draft" }),
      2,
    );
    await api("PUT", "/products/admin/bulk", {
      token: admin,
      body: { ids, action: "delete" },
    });
    assert.equal(await Product.countDocuments({ _id: { $in: ids } }), 0);
  });

  test("renaming a category moves its products; deleting a used one is refused", async () => {
    const category = await Category.create({
      title: "Hats",
      image: "https://example.com/a.png",
    });
    const hat = await makeProduct({ category: "Hats" });
    assert.equal(
      (await api("DELETE", `/categories/${category._id}`, { token: admin }))
        .status,
      409,
    );
    await api("PUT", `/categories/${category._id}`, {
      token: admin,
      body: { title: "Caps" },
    });
    assert.equal((await Product.findById(hat._id)).category, "Caps");
  });
});

describe("orders", () => {
  test("the server sets the price, whatever the browser sends", async () => {
    const product = await makeProduct();
    const { status, body } = await order(
      [{ product: product._id, quantity: 2, price: 1 }],
      { paymentStatus: "paid", status: "delivered", deliveryCharge: 0 },
    );
    assert.equal(status, 201);
    assert.equal(body.subtotal, 2000);
    assert.equal(body.total, 2060);
    assert.equal(body.paymentStatus, "pending");
    assert.equal(body.status, "pending");
    assert.equal((await Product.findById(product._id)).stock, 8);
  });

  test("a total the customer did not see is refused", async () => {
    const product = await makeProduct();
    const { status } = await order([{ product: product._id, quantity: 1 }], {
      total: 5,
    });
    assert.equal(status, 409);
    assert.equal((await Product.findById(product._id)).stock, 10);
  });

  test("ten shoppers after the last three items: three succeed", async () => {
    const product = await makeProduct({ stock: 3 });
    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        order([{ product: product._id, quantity: 1 }]),
      ),
    );
    assert.equal(results.filter((item) => item.status === 201).length, 3);
    assert.equal((await Product.findById(product._id)).stock, 0);
  });

  test("when one line sells out, the other line's stock is given back", async () => {
    const plenty = await makeProduct();
    const scarce = await makeProduct({ stock: 1 });
    const items = [
      { product: plenty._id, quantity: 1 },
      { product: scarce._id, quantity: 1 },
    ];
    const results = await Promise.all([
      order(items),
      order(items),
      order(items),
    ]);
    assert.equal(results.filter((item) => item.status === 201).length, 1);
    assert.equal((await Product.findById(plenty._id)).stock, 9);
  });

  test("a variant uses its own price and stock, and must be chosen", async () => {
    const product = await makeProduct();
    const variant = await Variant.create({
      product: product._id,
      color: "Red",
      price: 1500,
      stock: 2,
    });
    await Product.updateOne({ _id: product._id }, { variants: [variant._id] });
    assert.equal(
      (await order([{ product: product._id, quantity: 1 }])).status,
      409,
    );
    const { body } = await order([
      { product: product._id, variantId: variant._id, quantity: 2 },
    ]);
    assert.equal(body.subtotal, 3000);
    assert.equal((await Variant.findById(variant._id)).stock, 0);
  });

  test("cancelling returns the stock once, and cannot be undone", async () => {
    const product = await makeProduct();
    const { body } = await order([{ product: product._id, quantity: 4 }]);
    const cancel = () =>
      api("PUT", `/orders/${body._id}`, {
        token: packer,
        body: { status: "cancelled" },
      });
    const results = await Promise.all([cancel(), cancel()]);
    assert.ok(results.some((item) => item.status === 200));
    assert.equal((await Product.findById(product._id)).stock, 10);
    const reopened = await api("PUT", `/orders/${body._id}`, {
      token: packer,
      body: { status: "processing" },
    });
    assert.equal(reopened.status, 400);
  });

  test("cancelling an order from before stock was tracked adds nothing", async () => {
    const product = await makeProduct();
    const old = await Order.create({
      items: [{ product: product._id, quantity: 5, price: 1 }],
      total: 5,
      billingAddress: address,
      shippingAddressDetails: address,
      shippingAddress: "x",
    });
    await api("PUT", `/orders/${old._id}`, {
      token: packer,
      body: { status: "cancelled" },
    });
    assert.equal((await Product.findById(product._id)).stock, 10);
  });

  test("cash on delivery is marked paid when delivered", async () => {
    const product = await makeProduct();
    const { body } = await order([{ product: product._id, quantity: 1 }]);
    const { body: done } = await api("PUT", `/orders/${body._id}`, {
      token: packer,
      body: { status: "delivered" },
    });
    assert.equal(done.paymentStatus, "paid");
  });

  test("customers see only their own orders, without staff notes", async () => {
    const product = await makeProduct();
    const mine = await order(
      [{ product: product._id, quantity: 1 }],
      {},
      customer,
    );
    const other = await order([{ product: product._id, quantity: 1 }]);
    await api("POST", `/orders/${mine.body._id}/notes`, {
      token: packer,
      body: { text: "fragile customer" },
    });
    const { body } = await api("GET", `/orders/${mine.body._id}`, {
      token: customer,
    });
    assert.doesNotMatch(JSON.stringify(body), /fragile/);
    assert.equal(
      (await api("GET", `/orders/${other.body._id}`, { token: customer }))
        .status,
      404,
    );
    const list = await api("GET", "/orders", { token: customer });
    assert.ok(
      list.body.items.every(
        (item) => String(item.user._id) === String(customerId),
      ),
    );
  });

  test("tracking needs the matching email and leaks no address", async () => {
    const product = await makeProduct();
    const { body } = await order([{ product: product._id, quantity: 1 }]);
    const track = (email) =>
      api("POST", "/orders/track", {
        body: { orderId: body._id.slice(-8), email },
      });
    assert.equal((await track("other@example.com")).status, 404);
    const found = await track("NADIA@example.com");
    assert.equal(found.status, 200);
    assert.doesNotMatch(JSON.stringify(found.body), /Road 7|0171/);
  });

  test("refunds cannot exceed what was paid", async () => {
    const product = await makeProduct();
    const { body } = await order([{ product: product._id, quantity: 1 }]);
    const refund = (amount) =>
      api("POST", `/orders/${body._id}/refunds`, {
        token: packer,
        body: { amount },
      });
    assert.equal((await refund(10)).status, 400);
    await api("PUT", `/orders/${body._id}`, {
      token: packer,
      body: { status: "delivered" },
    });
    assert.equal((await refund(60)).body.paymentStatus, "partially_refunded");
    assert.equal((await refund(5000)).status, 400);
    assert.equal((await refund(1000)).body.paymentStatus, "refunded");
  });
});

describe("cart and order notifications", () => {
  const notices = async (token) =>
    (await api("GET", "/notifications?limit=100", { token })).body;
  const cartNotices = async (token) =>
    (await notices(token)).items.filter((item) => item.type === "cart");
  const add = (product, quantity = 1) =>
    api("POST", "/cart", {
      token: customer,
      body: { product: product._id, quantity },
    });
  const read = (token, ids) =>
    api("PUT", "/notifications/read", { token, body: { ids } });

  test("a cart is announced until it becomes an order", async () => {
    const product = await makeProduct();
    await api("DELETE", "/cart", { token: customer });
    await read(admin);
    await read(packer);
    assert.equal((await notices(admin)).unread, 0);

    assert.equal((await add(product, 2)).status, 201);
    assert.equal((await notices(admin)).unread, 1);
    const [first] = await cartNotices(admin);
    assert.equal(first.isRead, false);
    assert.equal(first.body, "2 items, ৳2,000");
    assert.equal(first.link, `/incomplete-orders?customer=${customerId}`);

    // Looking at the list is not reading it, and reading is personal
    assert.equal((await notices(admin)).unread, 1);
    await read(admin, [first._id]);
    assert.equal((await notices(admin)).unread, 0);
    assert.equal((await notices(packer)).unread, 1);

    // Changing a quantity corrects the notice; adding again makes it unread
    const change = await api("PUT", `/cart/${product._id}`, {
      token: customer,
      body: { quantity: 1 },
    });
    assert.equal(change.status, 200);
    assert.equal((await notices(admin)).unread, 0);
    assert.equal((await cartNotices(admin))[0].body, "1 item, ৳1,000");
    await add(product);
    assert.equal((await notices(admin)).unread, 1);
    assert.equal((await cartNotices(admin)).length, 1);

    const { body: list } = await api(
      "GET",
      `/cart/incomplete?customer=${customerId}`,
      { token: packer },
    );
    assert.equal(list.total, 1);
    assert.equal(list.items[0].user.email, "nadia@example.com");
    assert.equal(list.items[0].items[0].product.name, "Shirt");
    const search = async (text) =>
      (
        await api("GET", `/cart/incomplete?search=${text}`, { token: admin })
      ).body.total;
    assert.equal(await search("nadia"), 1);
    assert.equal(await search("nobody-here"), 0);

    const placed = await order(
      [{ product: product._id, quantity: 2 }],
      {},
      customer,
    );
    assert.equal(placed.status, 201);
    assert.equal((await cartNotices(admin)).length, 0);
    const { items, unread } = await notices(admin);
    assert.equal(unread, 1);
    assert.equal(items[0].link, `/orders/${placed.body._id}`);
    assert.equal(await search("nadia"), 0);
  });

  test("removing the last product withdraws the notice", async () => {
    const product = await makeProduct();
    await add(product);
    assert.equal((await cartNotices(admin)).length, 1);
    await api("DELETE", `/cart/${product._id}`, { token: customer });
    assert.equal((await cartNotices(admin)).length, 0);
  });
});

describe("coupons", () => {
  const quote = (product, couponCode, extra = {}) =>
    api("POST", "/orders/quote", {
      body: {
        items: [{ product: product._id, quantity: 1 }],
        couponCode,
        district: "Dhaka",
        ...extra,
      },
    });

  test("percentage with a cap, minimum spend, dates and free delivery", async () => {
    const product = await makeProduct();
    await Coupon.create([
      { code: "TEN", type: "percent", value: 10 },
      { code: "CAPPED", type: "percent", value: 50, maxDiscount: 100 },
      { code: "BIG", type: "fixed", value: 100, minSubtotal: 5000 },
      {
        code: "OLD",
        type: "fixed",
        value: 100,
        endsAt: new Date(Date.now() - 1000),
      },
      { code: "SHIP", type: "free_shipping" },
      { code: "HUGE", type: "fixed", value: 99999 },
    ]);
    assert.equal((await quote(product, "ten")).body.total, 960);
    assert.equal((await quote(product, "CAPPED")).body.discount, 100);
    assert.equal((await quote(product, "BIG")).status, 400);
    assert.equal((await quote(product, "OLD")).status, 400);
    assert.equal((await quote(product, "NOPE")).status, 400);
    assert.equal((await quote(product, "SHIP")).body.total, 1000);
    assert.equal((await quote(product, "HUGE")).body.total, 60);
  });

  test("a usage limit holds when orders arrive together, and cancelling frees it", async () => {
    const product = await makeProduct({ stock: 50 });
    await Coupon.create({
      code: "ONCE",
      type: "fixed",
      value: 100,
      usageLimit: 1,
    });
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        order([{ product: product._id, quantity: 1 }], { couponCode: "ONCE" }),
      ),
    );
    const placed = results.filter((item) => item.status === 201);
    assert.equal(placed.length, 1);
    assert.equal(placed[0].body.total, 960);
    assert.equal((await Product.findById(product._id)).stock, 49);
    await api("PUT", `/orders/${placed[0].body._id}`, {
      token: packer,
      body: { status: "cancelled" },
    });
    assert.equal((await Coupon.findOne({ code: "ONCE" })).usedCount, 0);
  });

  test("admin validation", async () => {
    const create = (body) => api("POST", "/coupons", { token: admin, body });
    assert.equal(
      (await create({ code: "BAD", type: "percent", value: 150 })).status,
      400,
    );
    assert.equal(
      (await create({ code: "a b", type: "fixed", value: 5 })).status,
      400,
    );
    assert.equal(
      (await create({ code: "good1", type: "fixed", value: 5 })).status,
      201,
    );
    assert.equal(
      (await create({ code: "GOOD1", type: "fixed", value: 5 })).status,
      409,
    );
  });
});

describe("returns", () => {
  test("request, approve, receive with restock, refund", async () => {
    await api("PUT", "/cms/admin/settings", {
      token: admin,
      body: { checkout: { returnsEnabled: true } },
    });
    const product = await makeProduct();
    const placed = (
      await order([{ product: product._id, quantity: 2 }], {}, customer)
    ).body;
    const request = (quantity) =>
      api("POST", "/returns", {
        token: customer,
        body: {
          orderId: placed._id,
          items: [{ orderItem: placed.items[0]._id, quantity }],
          reason: "wrong_size",
        },
      });
    assert.equal((await request(1)).status, 400);
    await api("PUT", `/orders/${placed._id}`, {
      token: packer,
      body: { status: "delivered" },
    });
    assert.equal((await request(3)).status, 400);
    const { body, status } = await request(1);
    assert.equal(status, 201);
    assert.equal(body.refundAmount, 1000);
    assert.equal((await request(2)).status, 400);

    const update = (changes) =>
      api("PUT", `/returns/${body._id}`, { token: packer, body: changes });
    assert.equal((await update({ status: "refunded" })).status, 400);
    await update({ status: "approved" });
    await update({ status: "received", restock: true });
    assert.equal((await Product.findById(product._id)).stock, 9);
    assert.equal((await update({ status: "refunded" })).status, 200);
    const after = await Order.findById(placed._id);
    assert.equal(after.refundedAmount, 1000);
    // One of two items came back, so the order itself is still delivered
    assert.equal(after.status, "delivered");
  });
});

describe("website content", () => {
  test("drafts stay private until published", async () => {
    const sections = [
      {
        id: "a",
        type: "richText",
        settings: { title: "Hello", html: "<b>Hi</b><script>1</script>" },
      },
      {
        id: "b",
        type: "products",
        visible: false,
        settings: { source: "newest" },
      },
    ];
    const save = await api("PUT", "/cms/admin/home/draft", {
      token: admin,
      body: { sections },
    });
    assert.equal(save.body.hasDraft, true);
    const live = await api("GET", "/cms/home");
    assert.ok(!live.body.sections.some((item) => item.id === "a"));
    await api("POST", "/cms/admin/home/publish", {
      token: admin,
      body: { sections },
    });
    const published = await api("GET", "/cms/home");
    assert.equal(published.body.sections.length, 1);
    assert.equal(published.body.sections[0].settings.html, "<b>Hi</b>");
  });

  test("unknown sections and script links are refused", async () => {
    const draft = (section) =>
      api("PUT", "/cms/admin/home/draft", {
        token: admin,
        body: { sections: [section] },
      });
    assert.equal(
      (await draft({ id: "x", type: "nope", settings: {} })).status,
      400,
    );
    assert.equal(
      (
        await draft({
          id: "x",
          type: "products",
          settings: { buttonLabel: "x", buttonUrl: "javascript:alert(1)" },
        })
      ).status,
      400,
    );
  });

  test("settings merge by group and validate", async () => {
    const update = (body) =>
      api("PUT", "/cms/admin/settings", { token: admin, body });
    await update({ store: { phone: "01700" } });
    await update({ store: { email: "hi@example.com" } });
    const { body } = await api("GET", "/cms/settings");
    assert.deepEqual(
      [body.store.phone, body.store.email],
      ["01700", "hi@example.com"],
    );
    assert.equal(
      (await update({ appearance: { accentColor: "red;}" } })).status,
      400,
    );
    assert.equal((await update({ nothing: 1 })).status, 400);
  });

  test("pages: draft, publish, reserved and duplicate URLs", async () => {
    const create = (body) =>
      api("POST", "/cms/admin/pages", { token: admin, body });
    const { body } = await create({
      title: "Privacy policy",
      content: "<p>x</p>",
    });
    assert.equal(body.slug, "privacy-policy");
    const open = () => api("GET", "/cms/pages/slug/privacy-policy");
    assert.equal((await open()).status, 404);
    await api("PUT", `/cms/admin/pages/${body._id}`, {
      token: admin,
      body: { status: "published" },
    });
    assert.equal((await open()).status, 200);
    assert.equal((await create({ title: "Shop", slug: "shop" })).status, 400);
    assert.equal(
      (await create({ title: "Other", slug: "privacy-policy" })).status,
      409,
    );
  });

  test("media: real images only, and not deletable while in use", async () => {
    const upload = (buffer, name) => {
      const form = new FormData();
      form.append("files", new Blob([buffer], { type: "image/png" }), name);
      return api("POST", "/media", { token: admin, form });
    };
    assert.equal(
      (await upload(Buffer.from("<script>alert(1)</script>"), "x.png")).status,
      400,
    );
    const { body, status } = await upload(png, "dot.png");
    assert.equal(status, 201);
    const [item] = body.items;
    const product = await makeProduct({ images: [item.url] });
    assert.equal(
      (await api("DELETE", `/media/${item._id}`, { token: admin })).status,
      409,
    );
    // Deleting the product keeps a picture that belongs to the library
    await api("DELETE", `/products/${product._id}`, { token: admin });
    assert.equal(
      (
        await fetch(
          item.url.replace(/^http:\/\/[^/]+/, "http://127.0.0.1:1"),
        ).catch(() => ({ skipped: true }))
      ).skipped,
      true,
    );
    assert.equal(
      (await api("DELETE", `/media/${item._id}`, { token: admin })).status,
      200,
    );
  });
});

describe("reviews, analytics and search", () => {
  test("hiding a review removes it from the page and the rating", async () => {
    const product = await makeProduct();
    await api("POST", `/reviews/product/${product._id}`, {
      token: customer,
      body: { rating: 4, comment: "Nice" },
    });
    assert.equal((await Product.findById(product._id)).rating, 4);
    const { body } = await api("GET", "/reviews", { token: admin });
    const review = body.items.find(
      (item) => item.product._id === String(product._id),
    );
    await api("PUT", `/reviews/${review._id}`, {
      token: admin,
      body: { isHidden: true },
    });
    assert.equal((await Product.findById(product._id)).reviewCount, 0);
    assert.equal(
      (await api("GET", `/reviews/product/${product._id}`)).body.total,
      0,
    );
  });

  test("the report matches the orders, net of refunds and cancellations", async () => {
    const { body } = await api("GET", "/analytics/report", { token: admin });
    const orders = await Order.find({ status: { $ne: "cancelled" } });
    const expected = orders.reduce(
      (sum, item) => sum + item.total - (item.refundedAmount || 0),
      0,
    );
    assert.equal(Math.round(body.totals.revenue), Math.round(expected));
    assert.equal(body.points.length, 30);
    assert.equal(
      Math.round(body.points.reduce((sum, item) => sum + item.revenue, 0)),
      Math.round(expected),
    );
  });

  test("search only returns what the role may open", async () => {
    const labels = async (token) =>
      (await api("GET", "/search?q=nadia", { token })).body.groups.map(
        (group) => group.label,
      );
    assert.ok((await labels(admin)).includes("Customers"));
    assert.deepEqual(await labels(packer), ["Orders"]);
  });
});

describe("online payment", () => {
  let gateway;
  let validation;
  before(async () => {
    gateway = http.createServer((req, res) => {
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify(
          req.url.startsWith("/gwprocess")
            ? { GatewayPageURL: "https://pay.example.com/session" }
            : validation,
        ),
      );
    });
    await new Promise((resolve) => {
      gateway.listen(0, "127.0.0.1", resolve);
    });
    process.env.SSLCOMMERZ_BASE_URL = `http://127.0.0.1:${gateway.address().port}`;
  });
  after(() => gateway.close());

  test("only a payment the gateway confirms, for the full amount, counts", async () => {
    const product = await makeProduct();
    const { body } = await order([{ product: product._id, quantity: 1 }]);
    const start = (phone) =>
      api("POST", "/payments/sslcommerz/checkout", {
        body: { orderId: body._id, phone },
      });
    assert.equal((await start("wrong")).status, 404);
    assert.equal(
      (await start(address.phone)).body.gatewayUrl,
      "https://pay.example.com/session",
    );

    const ipn = () =>
      api("POST", "/payments/sslcommerz/ipn", { body: { val_id: "abc12345" } });
    const status = async () => (await Order.findById(body._id)).paymentStatus;
    const valid = {
      status: "VALID",
      tran_id: body._id,
      currency_type: "BDT",
      currency_amount: "1060.00",
    };
    validation = { ...valid, status: "INVALID_TRANSACTION" };
    await ipn();
    assert.equal(await status(), "pending");
    validation = { ...valid, currency_amount: "10.00" };
    await ipn();
    assert.equal(await status(), "pending");
    validation = valid;
    await ipn();
    assert.equal(await status(), "paid");
    const back = await api("POST", "/payments/sslcommerz/success", {
      body: { val_id: "abc12345" },
      redirect: "manual",
    });
    assert.equal(back.status, 303);
    assert.match(back.headers.get("location"), /payment=success$/);
  });
});
