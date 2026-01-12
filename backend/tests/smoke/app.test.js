const request = require("supertest");
const app = require("../../server"); // adjust if your server file name differs

describe("API smoke test", () => {
  it("boots and handles an unknown route", async () => {
    const res = await request(app).get("/__nonexistent__");
    expect([200, 401, 403, 404]).toContain(res.status);
  });
});
