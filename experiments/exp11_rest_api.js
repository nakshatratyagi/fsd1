const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const app = express();
app.use(express.json());

async function start() {
  const client = new MongoClient(uri);
  await client.connect();
  const students = client.db("studentDB").collection("students");

  app.post("/students", async (req, res) => {
    const { name, age } = req.body || {};
    if (!name || typeof age !== "number") {
      return res.status(400).json({ error: "name and numeric age are required" });
    }
    const result = await students.insertOne({ name, age });
    res.status(201).json({ _id: result.insertedId, name, age });
  });

  app.get("/students", async (req, res) => {
    res.json(await students.find().toArray());
  });

  app.put("/students/:id", async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: "Invalid id" });
    const { name, age } = req.body || {};
    const changes = {};
    if (name) changes.name = name;
    if (typeof age === "number") changes.age = age;
    if (!Object.keys(changes).length) return res.status(400).json({ error: "Nothing to update" });
    const result = await students.updateOne({ _id: new ObjectId(req.params.id) }, { $set: changes });
    if (!result.matchedCount) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Updated" });
  });

  app.delete("/students/:id", async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: "Invalid id" });
    const result = await students.deleteOne({ _id: new ObjectId(req.params.id) });
    if (!result.deletedCount) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  });

  app.listen(3002, () => console.log("http://localhost:3002/students"));
}

start().catch((err) => console.error("MongoDB connection failed:", err.message));
