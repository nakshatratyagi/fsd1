const fs = require("fs/promises");
const path = require("path");

const file = path.join(__dirname, "crud_demo.txt");

async function main() {
  try {
    await fs.writeFile(file, "Welcome to Full Stack Development"); // Create
    console.log("Created");

    console.log("Read:", await fs.readFile(file, "utf8")); // Read

    await fs.appendFile(file, "\nSemester: 3"); // Update
    console.log("Updated:", await fs.readFile(file, "utf8"));

    await fs.unlink(file); // Delete
    console.log("Deleted");
  } catch (err) {
    console.error("Error:", err.message);
  }
}

main();
