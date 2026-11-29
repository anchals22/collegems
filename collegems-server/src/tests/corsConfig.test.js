import assert from "node:assert/strict";
import test from "node:test";
import request from "supertest";
import app from "../app.js";
import { getAllowedOrigins, isAllowedOrigin } from "../config/cors.js";

test("CORS allowlist includes the deployed client and configured origins", async () => {
  const previousNodeEnv = process.env.NODE_ENV;
  const previousAllowedOrigins = process.env.ALLOWED_ORIGINS;
  process.env.NODE_ENV = "production";
  process.env.ALLOWED_ORIGINS = " https://admin.example.com/path , http://localhost:5173 ";

  try {
    const allowedOrigins = getAllowedOrigins();
    assert.ok(allowedOrigins.includes("https://collegems-zeta.vercel.app"));
    assert.ok(allowedOrigins.includes("https://admin.example.com"));
    assert.ok(!allowedOrigins.includes("http://localhost:5173"));
    assert.ok(isAllowedOrigin("https://collegems-zeta.vercel.app"));
    assert.equal(isAllowedOrigin("https://untrusted.example"), false);

    const response = await request(app)
      .options("/api/auth/register")
      .set("Origin", "https://collegems-zeta.vercel.app")
      .set("Access-Control-Request-Method", "POST")
      .set(
        "Access-Control-Request-Headers",
        "authorization,content-type,x-correlation-id,x-tenant-id",
      );

    assert.equal(response.status, 204);
    assert.equal(
      response.headers["access-control-allow-origin"],
      "https://collegems-zeta.vercel.app",
    );
    assert.equal(response.headers["access-control-allow-credentials"], "true");
  } finally {
    if (previousNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = previousNodeEnv;
    }
    if (previousAllowedOrigins === undefined) {
      delete process.env.ALLOWED_ORIGINS;
    } else {
      process.env.ALLOWED_ORIGINS = previousAllowedOrigins;
    }
  }
});
