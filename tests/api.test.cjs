const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

// Load the real API modules with isolated fetch/Firebase mocks; no live services are used.
function setup({ baseUrl = "https://backend.example/", user = null } = {}) {
  const calls = [];
  const uploads = [];
  let response = () => Response.json({});
  const modules = new Map();
  const storage = {};
  const mocks = {
    "firebase/auth": { getAuth: () => ({ currentUser: user }) },
    "firebase/storage": {
      ref: (target, storagePath) => ({ target, storagePath }),
      uploadBytes: async (...args) => { uploads.push(args); },
      getDownloadURL: async () => "https://images.example/uploaded.png",
    },
  };
  const context = vm.createContext({
    Headers, URLSearchParams,
    process: { env: { NEXT_PUBLIC_URL: baseUrl } },
    fetch: async (url, options) => {
      calls.push({ url, ...options });
      return response();
    },
    console,
  });

  function load(filename) {
    if (modules.has(filename)) return modules.get(filename).exports;
    const loadedModule = { exports: {} };
    modules.set(filename, loadedModule);
    const source = ts.transpileModule(readFileSync(filename, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
      fileName: filename,
    }).outputText;
    const localRequire = (specifier) => {
      if (mocks[specifier]) return mocks[specifier];
      const resolved = path.resolve(path.dirname(filename), `${specifier}.ts`);
      if (resolved === path.resolve(__dirname, "../src/lib/firebase.ts")) return { storage };
      return load(resolved);
    };
    vm.runInContext(`(function(require, module, exports) {${source}\n})`, context, { filename })(
      localRequire, loadedModule, loadedModule.exports
    );
    return loadedModule.exports;
  }

  return {
    api: (name) => load(path.resolve(__dirname, `../src/api/${name}.ts`)),
    respond: (body, init) => { response = () => Response.json(body, init); },
    rawResponse: (body, init) => { response = () => new Response(body, init); },
    calls, uploads, storage,
  };
}

test("client resolves backend URLs and preserves cookie auth, headers, signals, and raw bodies", async () => {
  const env = setup();
  const { fetchWithSessionAuth, apiRequest } = env.api("client");
  const signal = new AbortController().signal;
  await fetchWithSessionAuth("/api/users", {
    method: "POST", headers: { "X-Trace": "trace" }, body: '{"name":"Ada"}', signal,
  });
  assert.equal(env.calls[0].url, "https://backend.example/api/users");
  assert.equal(env.calls[0].credentials, "include");
  assert.equal(env.calls[0].headers.get("X-Trace"), "trace");
  assert.equal(env.calls[0].body, '{"name":"Ada"}');
  assert.equal(env.calls[0].signal, signal);
  await apiRequest("https://other.example/health");
  assert.equal(env.calls[1].url, "https://other.example/health");

  // An unset backend URL uses a same-origin path.
  const sameOrigin = setup({ baseUrl: "" });
  await sameOrigin.api("client").apiRequest("/api/users");
  assert.equal(sameOrigin.calls[0].url, "/api/users");
});

test("client JSON-encodes explicit bodies and handles empty, JSON, and text responses", async () => {
  const env = setup();
  const { apiRequest } = env.api("client");
  env.respond({ saved: true });
  assert.equal((await apiRequest("/save", { method: "POST" }, { count: 0, active: false })).saved, true);
  assert.deepEqual(JSON.parse(env.calls[0].body), { count: 0, active: false });
  assert.equal(env.calls[0].headers.get("Content-Type"), "application/json");
  for (const status of [200, 204, 205]) {
    env.rawResponse(null, { status });
    assert.equal(await apiRequest("/empty"), undefined);
  }
  env.rawResponse("healthy", { headers: { "Content-Type": "text/plain" } });
  assert.equal(await apiRequest("/health"), "healthy");
});

test("client surfaces backend errors and safely handles non-JSON failures", async () => {
  const env = setup();
  const { apiRequest } = env.api("client");
  env.respond({ error: "Session expired" }, { status: 401 });
  await assert.rejects(apiRequest("/private"), /Session expired/);
  env.respond({ message: "Invalid quantity" }, { status: 400 });
  await assert.rejects(apiRequest("/cart"), /Invalid quantity/);
  env.rawResponse("Bad gateway", { status: 502 });
  await assert.rejects(apiRequest("/private"), /Request failed/);
});

test("token requests require a Firebase identity and attach its token", async () => {
  const anonymous = setup();
  await assert.rejects(anonymous.api("client").fetchWithTokenAuth("/private"), /User not authenticated/);
  assert.equal(anonymous.calls.length, 0);

  const env = setup({ user: { getIdToken: async () => "test-token" } });
  await env.api("users").createNewUser({ uid: "u1", email: "a@example.com", role: "user" });
  assert.equal(env.calls[0].headers.get("Authorization"), "Bearer test-token");
  assert.equal(JSON.parse(env.calls[0].body).uid, "u1");
});

test("product requests preserve zero/false filters, repeated brands, cursor, and cancellation", async () => {
  const env = setup();
  const products = env.api("products");
  const signal = new AbortController().signal;
  await products.fetchProductPage({ minPrice: 0, inStock: false, brand: ["A & B", "C"], category: "" }, "next/1", signal);
  const url = new URL(env.calls[0].url);
  assert.equal(url.pathname, "/api/products");
  assert.equal(url.searchParams.get("minPrice"), "0");
  assert.equal(url.searchParams.get("inStock"), "false");
  assert.deepEqual(url.searchParams.getAll("brand"), ["A & B", "C"]);
  assert.equal(url.searchParams.get("cursor"), "next/1");
  assert.equal(url.searchParams.get("limit"), "8");
  assert.equal(url.searchParams.has("category"), false);
  assert.equal(env.calls[0].signal, signal);
  await products.fetchProductById("A/B ?", signal);
  assert.equal(env.calls[1].url, "https://backend.example/api/products/A%2FB%20%3F");
  assert.equal(env.calls[1].signal, signal);
});

test("cart endpoints retain methods, payloads, response shapes, and merge IDs", async () => {
  const env = setup();
  const cart = env.api("cart");
  env.respond({ cart: [{ id: "p1", quantity: 1 }] });
  assert.equal((await cart.fetchUserCart()).cart[0].id, "p1");
  env.respond({ cart: { items: [{ id: "p1", quantity: 2 }] } });
  await cart.addUserCartItem("p1", 2);
  await cart.removeUserCartItems(["p1"]);
  const merge = { mergeRequestId: "stable-id", items: [{ id: "p1", quantity: 2 }] };
  assert.equal((await cart.mergeUserCart(merge)).cart.items[0].quantity, 2);
  assert.deepEqual(env.calls.map((call) => [new URL(call.url).pathname, call.method ?? "GET"]), [
    ["/api/user/getCart", "GET"], ["/api/user/addCart", "POST"],
    ["/api/user/removeCart", "DELETE"], ["/api/user/mergeCart", "POST"],
  ]);
  assert.deepEqual(JSON.parse(env.calls[1].body), { id: "p1", quantity: 2 });
  assert.deepEqual(JSON.parse(env.calls[2].body), { ids: ["p1"] });
  assert.deepEqual(JSON.parse(env.calls[3].body), merge);
  assert.ok(env.calls.every((call) => call.credentials === "include"));
});

test("auth endpoints retain session cookies and token authentication", async () => {
  const env = setup({ user: { getIdToken: async () => "test-token" } });
  const auth = env.api("auth");
  await auth.fetchSession();
  await auth.loginSession("id-token");
  await auth.logoutSession();
  await auth.createUserProfile("Ada");
  await auth.verifyUserEmail();
  assert.deepEqual(env.calls.map((call) => [new URL(call.url).pathname, call.method ?? "GET"]), [
    ["/api/auth/me", "GET"], ["/api/auth/sessionLogin", "POST"],
    ["/api/auth/sessionLogout", "POST"], ["/api/auth/newUser", "POST"],
    ["/api/auth/verification", "PATCH"],
  ]);
  assert.deepEqual(JSON.parse(env.calls[1].body), { idToken: "id-token" });
  assert.deepEqual(JSON.parse(env.calls[3].body), { username: "Ada" });
  assert.ok(env.calls.slice(0, 3).every((call) => call.credentials === "include"));
  assert.equal(env.calls[4].headers.get("Authorization"), "Bearer test-token");
});

test("admin list envelopes are normalised and writes preserve document IDs", async () => {
  const env = setup();
  const admin = env.api("admin");
  const rows = [{ id: "u1" }];
  for (const body of [rows, { data: rows }, { items: rows }, { users: rows }, {}]) {
    env.respond(body);
    const result = await admin.fetchAdminEntities("/api/admin/users");
    assert.equal(JSON.stringify(result), JSON.stringify(Object.keys(body).length === 0 ? [] : rows));
  }
  const payload = { id: "new", originalDocumentId: "old", values: { active: false, price: 0 } };
  await admin.createAdminEntity("/api/admin/products/", payload);
  await admin.updateAdminEntity("/api/admin/products/new", payload);
  await admin.deleteAdminEntity("/api/admin/products/new/hard");
  const [create, update, remove] = env.calls.slice(-3);
  assert.equal(create.method, "POST");
  assert.deepEqual(JSON.parse(create.body), { id: "new", active: false, price: 0 });
  assert.equal(update.method, "PATCH");
  assert.deepEqual(JSON.parse(update.body), { id: "new", originalDocumentId: "old", active: false, price: 0 });
  assert.equal(remove.method, "DELETE");
  assert.equal(remove.body, undefined);
});

test("storage uploads retain sanitised admin paths, metadata, and the download URL", async () => {
  const env = setup();
  const file = { name: "my photo.png", type: "image/png" };
  const url = await env.api("storage").uploadImageAndGetUrl({
    parentPath: "/products/", entityId: "A B", fieldName: "images", file,
  });
  const [reference, uploaded, metadata] = env.uploads[0];
  assert.equal(reference.target, env.storage);
  assert.match(reference.storagePath, /^admin\/products\/A-B\/images\/\d+-my-photo\.png$/);
  assert.equal(uploaded, file);
  assert.equal(metadata.contentType, "image/png");
  assert.equal(url, "https://images.example/uploaded.png");
});
