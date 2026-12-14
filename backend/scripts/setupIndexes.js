require("dotenv").config();

const { connectDB, getClient } = require("../config/db");

async function setupIndexes() {
  try {
    const db = await connectDB();

    const objects = db.collection("celestialObjects");
    const users = db.collection("users");
    const reservations = db.collection("reservations");

    const total = await objects.countDocuments();

    if (total < 10000) {
      throw new Error("Run the seeding script first.");
    }

    const query = { name: "Nebula-5001" };
    // Performance before indexing
    const before = await objects
      .find(query)
      .hint({ $natural: 1 })
      .explain("executionStats");

    console.log("\n--- BEFORE INDEXING ---");

    console.log(
      "Documents Examined:",
      before.executionStats.totalDocsExamined
    );

    console.log(
      "Execution Time:",
      before.executionStats.executionTimeMillis,
      "ms"
    );

    // Single-field index
    await objects.createIndex(
      { name: 1 },
      { name: "object_name_index" }
    );

    console.log("\nSingle-field index created.");

    // Compound index
    await objects.createIndex(
      { type: 1, distance: 1 },
      { name: "type_distance_index" }
    );

    console.log("Compound index created.");

    // Unique index for email
    await users.createIndex(
      { email: 1 },
      { unique: true }
    );

    console.log("Unique email index created.");

    // Prevent duplicate mission reservations
    await reservations.createIndex(
      { userId: 1, missionId: 1 },
      { unique: true }
    );

    console.log("Unique reservation index created.");

    // Performance after indexing
    const after = await objects
      .find(query)
      .hint("object_name_index")
      .explain("executionStats");

    console.log("\n--- AFTER INDEXING ---");

    console.log(
      "Documents Examined:",
      after.executionStats.totalDocsExamined
    );

    console.log(
      "Execution Time:",
      after.executionStats.executionTimeMillis,
      "ms"
    );

    console.log(
      "Matching Records:",
      after.executionStats.nReturned
    );

    console.log("\nIndex setup completed!");

  } catch (error) {

    console.error("Index setup failed:", error.message);
    process.exitCode = 1;

  } finally {

    if (getClient()) {
      await getClient().close();
    }
  }
}

setupIndexes();