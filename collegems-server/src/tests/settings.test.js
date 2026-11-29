import assert from "node:assert/strict";
import test from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../app.js";
import User from "../models/User.model.js";

test("settings API reads defaults and allows HODs to update academic labels", async () => {
  const mongoServer = await MongoMemoryServer.create();
  const previousJwtSecret = process.env.JWT_SECRET;
  const jwtSecret = "settings-test-secret";
  process.env.JWT_SECRET = jwtSecret;

  try {
    await mongoose.connect(mongoServer.getUri());
    const hod = await User.create({
      name: "Settings HOD",
      email: "settings-hod@example.com",
      password: "Password123!",
      role: "hod",
    });
    const token = jwt.sign({ id: hod._id.toString(), role: hod.role }, jwtSecret);

    const initialResponse = await request(app)
      .get("/api/settings")
      .set("Authorization", `Bearer ${token}`);

    assert.equal(initialResponse.status, 200);
    assert.equal(initialResponse.body.data.academicLabels.student, "Student");

    const updateResponse = await request(app)
      .put("/api/settings")
      .set("Authorization", `Bearer ${token}`)
      .send({ academicLabels: { student: "Learner" } });

    assert.equal(updateResponse.status, 200);
    assert.equal(updateResponse.body.data.academicLabels.student, "Learner");
    assert.equal(updateResponse.body.data.academicLabels.course, "Course");
  } finally {
    await mongoose.disconnect();
    await mongoServer.stop();
    if (previousJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousJwtSecret;
    }
  }
});
