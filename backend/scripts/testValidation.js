
require("dotenv").config();

const { connectDB, getClient } = require("../config/db");

const planetSchema = {
  $jsonSchema: {
    bsonType: "object",

    required: [
      "name",
      "type",
      "description"
    ],

    properties: {
      name: {
        bsonType: "string",
        minLength: 1,
        description: "Planet name must be a string"
      },

      type: {
        bsonType: "string",
        minLength: 1,
        description: "Planet type must be a string"
      },

      description: {
        bsonType: "string",
        minLength: 1,
        description: "Description is required"
      }
    }
  }
};

async function testValidation() {
  let collection;
  let validId;
  let invalidId;

  try {
    const db = await connectDB();

    console.log("MongoDB Connected Successfully");

    const collections = await db
      .listCollections({ name: "planets" })
      .toArray();

    if (collections.length === 0) {
      await db.createCollection("planets", {
        validator: planetSchema,
        validationLevel: "strict",
        validationAction: "error"
      });
    } else {
      await db.command({
        collMod: "planets",
        validator: planetSchema,
        validationLevel: "strict",
        validationAction: "error"
      });
    }

    console.log("JSON Schema Applied Successfully");

    collection = db.collection("planets");

    const validPlanet = {
      name: "Test Mars",
      type: "Rocky Planet",
      description: "A valid planet document"
    };

    const result = await collection.insertOne(validPlanet);

    validId = result.insertedId;

    console.log("\nTEST 1: PASSED");
    console.log("Valid document accepted");

    const invalidPlanet = {
      name: 12345,
      type: "Rocky Planet"
    };

    try {
      const result = await collection.insertOne(invalidPlanet);

      invalidId = result.insertedId;

      console.log("\nTEST 2: FAILED");
      console.log("Invalid document accepted");

      process.exitCode = 1;

    } catch (error) {
      if (error.code !== 121) {
        throw error;
      }

      console.log("\nTEST 2: PASSED");
      console.log("Invalid document rejected");
      console.log("Error Code:", error.code);
    }

  } catch (error) {
    console.error("Validation Error:", error.message);
    process.exitCode = 1;

  } finally {
    try {
      if (validId) {
        await collection.deleteOne({ _id: validId });
      }

      if (invalidId) {
        await collection.deleteOne({ _id: invalidId });
      }

    } finally {
      if (getClient()) {
        await getClient().close();
      }
    }
  }
}

testValidation();
