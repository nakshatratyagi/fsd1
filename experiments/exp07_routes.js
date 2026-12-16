const express = require("express");
const app = express();
app.use(express.json());

let items = [{ id: 1, name: "Pen" }];
let nextId = 2;

app.get("/items", (req, res) => res.json(items));

app.post("/items", (req, res) => {
  const item = { id: nextId++, name: req.body?.name };
  items.push(item);
  res.status(201).json(item);
});

app.put("/items/:id", (req, res) => {
  const item = items.find((i) => i.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: "Not found" });
  item.name = req.body?.name;
  res.json(item);
});

app.delete("/items/:id", (req, res) => {
  const index = items.findIndex((i) => i.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Not found" });
  res.json(items.splice(index, 1)[0]);
});

app.listen(3000, () => console.log("http://localhost:3000/items"));
