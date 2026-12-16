// Run: mongosh experiments/exp09_mongo_setup.js
// For Atlas: mongosh "<your connection string>" experiments/exp09_mongo_setup.js
db = db.getSiblingDB("studentDB");
if (!db.getCollectionNames().includes("students")) {
  db.createCollection("students");
}
printjson(db.getCollectionNames());
