const { MongoClient } = require("mongodb");

let client;
let db;

async function connectDB() {
  if (db) return db;

  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    client = new MongoClient(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000
    });

    await client.connect();

    db = client.db(process.env.DB_NAME || "cosmos3d");

    await db.command({ ping: 1 });

    console.log("MongoDB Connected Successfully");
    console.log(`Database: ${db.databaseName}`);

    return db;

  } catch (error) {

    console.error("MongoDB Connection Failed");
    console.error("Error Type:", error.name);
    console.error("Error Code:", error.code);
    console.error("Error Message:", error.message);

    if (client) await client.close();

    db = null;

    throw error;
  }
}

function getDB() {
  if (!db) {
    throw new Error("Database is not connected");
  }

  return db;
}

function getClient() {
  return client;
}

module.exports = {
  connectDB,
  getDB,
  getClient
};