const express = require("express");
const app = express();

app.use(express.json());

let courses = [
    { id: 101, coursename: "FULL Stack Development", coursecode: "FSD301", department: "CSE-DS" }
];

// GET
app.get("/courses", (req, res) => {
    res.json(courses);
});

// POST
app.post("/courses", (req, res) => {
    const course = {
        id: courses.length + 1,
        coursename: req.body.coursename,
        coursecode: req.body.coursecode,
        department: req.body.department
    };

    courses.push(course);
    res.send("Course added successfully");
});

// PUT
app.put("/courses/:id", (req, res) => {
    let course = courses.find(c => c.id == req.params.id);

    if (!course) return res.send("Course not found");

    course.coursename = req.body.coursename;
    course.coursecode = req.body.coursecode;
    course.department = req.body.department;

    res.send("Course updated successfully");
});

// DELETE
app.delete("/courses/:id", (req, res) => {
    courses = courses.filter(c => c.id != req.params.id);
    res.send("Course deleted successfully");
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
