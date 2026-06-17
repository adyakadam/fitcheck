const { MongoClient } = require("mongodb");

// client is created lazily inside connectDB so that dotenv has already
// loaded process.env.MONGODB_URI before we try to read it
let client;
let db;

async function connectDB() {
  if (db) return db; // already connected — reuse it

  client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  db = client.db("fitcheck"); // creates the database if it doesn't exist
  console.log("Connected to MongoDB Atlas");
  return db;
}

module.exports = { connectDB };
