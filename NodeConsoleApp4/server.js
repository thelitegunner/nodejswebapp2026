require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");
const cors = require("cors");

const Student = require("./models/Student");
const Course = require("./models/Course");

const app = express();

app.use(express.json());
app.use(express.static("public"));
app.use(cors());

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));


// REGISTER

app.post("/api/register", async (req, res) => {

    try {

        const { name, email, password } = req.body;

        let student = await Student.findOne({ email });

        if (student) {
            return res.status(400).json({
                message: "Email already exists"
            });
        }

        const hashedPassword =
            await bcrypt.hash(password, 10);

        student = new Student({
            name,
            email,
            password: hashedPassword
        });

        await student.save();

        res.json({
            message: "Registration successful"
        });

    } catch (error) {
        res.status(500).json(error);
    }

});


// LOGIN

app.post("/api/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        const student =
            await Student.findOne({ email });

        if (!student) {
            return res.status(400).json({
                message: "Student not found"
            });
        }

        const match =
            await bcrypt.compare(
                password,
                student.password
            );

        if (!match) {
            return res.status(400).json({
                message: "Wrong password"
            });
        }

        const token = jwt.sign(
            { id: student._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            token,
            name: student.name
        });

    }
    catch (error) {
        res.status(500).json(error);
    }

});


// AUTH MIDDLEWARE

function auth(req, res, next) {

    const token =
        req.headers.authorization;

    if (!token) {
        return res.status(401).json({
            message: "Access denied"
        });
    }

    try {

        const verified =
            jwt.verify(
                token,
                process.env.JWT_SECRET
            );

        req.student = verified;

        next();

    }
    catch (error) {

        res.status(401).json({
            message: "Invalid Token"
        });

    }
}


// GET COURSES

app.get("/api/courses", async (req, res) => {

    const courses =
        await Course.find();

    res.json(courses);

});


// REGISTER COURSE

app.post(
    "/api/register-course",
    auth,
    async (req, res) => {

        const { courseId } = req.body;

        const student =
            await Student.findById(
                req.student.id
            );

        if (
            !student.registeredCourses.includes(
                courseId
            )
        ) {

            student.registeredCourses.push(
                courseId
            );

            await student.save();
        }

        res.json({
            message: "Course Registered"
        });

    });

app.post("/api/add-course", auth, async (req, res) => {

    try {

        const { code, name } = req.body;

        if (!code || !name) {
            return res.status(400).json({
                message: "Code and name required"
            });
        }

        const existing = await Course.findOne({ code });

        if (existing) {
            return res.status(400).json({
                message: "Course already exists"
            });
        }

        const course = new Course({
            code,
            name
        });

        await course.save();

        res.json({
            message: "Course added successfully",
            course
        });

    } catch (error) {
        res.status(500).json(error);
    }

});

// VIEW REGISTERED COURSES

app.get(
    "/api/mycourses",
    auth,
    async (req, res) => {

        const student =
            await Student.findById(
                req.student.id
            ).populate("registeredCourses");

        res.json(
            student.registeredCourses
        );

    });


// CREATE SAMPLE COURSES

app.get("/seed", async (req, res) => {

    await Course.deleteMany();

    await Course.insertMany([
        {
            code: "ICT101",
            name: "Programming Fundamentals"
        },
        {
            code: "MAT101",
            name: "Engineering Mathematics"
        },
        {
            code: "EEE101",
            name: "Electrical Principles"
        },
        {
            code: "ENG101",
            name: "Communication Skills"
        }
    ]);

    res.send("Courses Seeded");
});


app.listen(
    process.env.PORT,
    () => {
        console.log(
            `Server Running on Port ${process.env.PORT}`
        );
    });