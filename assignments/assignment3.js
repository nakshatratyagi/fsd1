const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

const schema = buildSchema(`
  type Student { id: ID!, name: String!, age: Int! }
  type Query { students: [Student!]!, student(id: ID!): Student }
  type Mutation { addStudent(name: String!, age: Int!): Student! }
`);

const students = [{ id: "1", name: "Asha", age: 20 }];

const root = {
  students: () => students,
  student: ({ id }) => students.find((s) => s.id === id),
  addStudent: ({ name, age }) => {
    const s = { id: String(students.length + 1), name, age };
    students.push(s);
    return s;
  },
};

const app = express();

// Middleware: logs every request
function logger(req, res, next) {
  console.log(`${new Date().toLocaleTimeString()} ${req.method} ${req.originalUrl}`);
  next();
}

app.use(logger);
app.use("/graphql", graphqlHTTP({ schema, rootValue: root, graphiql: true }));

app.listen(4000, () => console.log("http://localhost:4000/graphql"));