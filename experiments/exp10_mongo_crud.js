// Run: mongosh experiments/exp10_mongo_crud.js
db = db.getSiblingDB("studentDB");

// 1. Insert 5 records
printjson(db.students.insertMany([
  { name: "Asha", age: 19 },
  { name: "Ravi", age: 21 },
  { name: "Meena", age: 22 },
  { name: "Kabir", age: 20 },
  { name: "Zoya", age: 23 }
]));

// 2. Students older than 20
printjson(db.students.find({ age: { $gt: 20 } }).toArray());

// 3. Update an age
printjson(db.students.updateOne({ name: "Asha" }, { $set: { age: 20 } }));

// 4. Delete one student
printjson(db.students.deleteOne({ name: "Kabir" }));

printjson(db.students.find().toArray());
