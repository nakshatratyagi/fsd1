const express = require("express");
const app = express();

app.use(express.json());

let courses = [
    { id: 1, name: "DBMS" },
    { id: 2, name: "Operating System" },
    { id: 3, name: "Web Development" }
];

// Display all courses
app.get("/courses", (req, res) => {
    res.json(courses);
});

// Add course
app.post("/courses", (req, res) => {
    const course = {
        id: courses.length + 1,
        name: req.body.name
    };

    courses.push(course);
    res.send("Course added");
});

// Update course
app.put("/courses/:id", (req, res) => {
    let course = courses.find(c => c.id == req.params.id);

    if (!course) return res.send("Course not found");

    course.name = req.body.name;
    res.send("Course updated");
});

// Delete course
app.delete("/courses/:id", (req, res) => {
    courses = courses.filter(c => c.id != req.params.id);
    res.send("Course deleted");
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});