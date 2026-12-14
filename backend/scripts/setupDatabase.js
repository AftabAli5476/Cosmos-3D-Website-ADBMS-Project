
require("dotenv").config();

const { connectDB, getClient } = require("../config/db");

const schemas = {

  users: {
    name: {
      bsonType: "string",
      minLength: 2,
      maxLength: 60,
      pattern: "^[A-Za-z]+(?: +[A-Za-z]+)*$",
      description: "Name must contain letters and spaces only"
    },

    email: {
      bsonType: "string",
      pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
      description: "Email must be valid"
    },

    password: {
      bsonType: "string",
      minLength: 8
    },

    role: {
      enum: ["admin", "user"]
    }
  },

  planets: {
    name: { bsonType: "string" },
    type: { bsonType: "string" },
    description: { bsonType: "string" }
  },

  missions: {
    title: { bsonType: "string" },
    destination: { bsonType: "string" },
    availableSeats: {
      bsonType: "int",
      minimum: 0
    }
  },

  reservations: {
    userId: { bsonType: "objectId" },
    missionId: { bsonType: "objectId" },
    createdAt: { bsonType: "date" }
  },

  quizzes: {
    question: { bsonType: "string" },
    options: {
      bsonType: "array",
      minItems: 2,
      items: { bsonType: "string" }
    },
    answer: {
      bsonType: "int",
      minimum: 0
    }
  },

  quizResults: {
    userId: { bsonType: "objectId" },
    score: {
      bsonType: "int",
      minimum: 0
    }
  },

  celestialObjects: {
    name: { bsonType: "string" },
    type: { bsonType: "string" },
    distance: {
      bsonType: ["double", "int", "long"],
      minimum: 0
    }
  },

  explorationHistory: {
    userId: { bsonType: "objectId" },
    planetId: { bsonType: "objectId" },
    exploredAt: { bsonType: "date" }
  }
};

async function setupDatabase() {
  try {

    const db = await connectDB();

    console.log("MongoDB Connected Successfully");

    const existing = await db.listCollections().toArray();

    const names = existing.map(item => item.name);

    for (const [name, properties] of Object.entries(schemas)) {

      const validator = {
        $jsonSchema: {
          bsonType: "object",
          required: Object.keys(properties),
          properties
        }
      };

      if (names.includes(name)) {

        await db.command({
          collMod: name,
          validator,
          validationLevel: "strict",
          validationAction: "error"
        });

        console.log(`Updated: ${name}`);

      } else {

        await db.createCollection(name, {
          validator,
          validationLevel: "strict",
          validationAction: "error"
        });

        console.log(`Created: ${name}`);
      }
    }

    console.log("JSON Schema validation applied successfully!");
    console.log("Database setup completed!");

  } catch (error) {

    console.error("Setup failed:", error.message);
    process.exitCode = 1;

  } finally {

    if (getClient()) {
      await getClient().close();
    }
  }
}

setupDatabase();
