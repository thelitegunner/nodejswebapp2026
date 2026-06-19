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

// MONGODB CONNECTION
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("💾 MongoDB Connected Successfully"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err));


// ==========================================
// REGISTER ENDPOINT
// ==========================================
app.post("/api/register", async (req, res) => {
    const { name, email, password } = req.body;
    console.log(`\n➡️ [POST] /api/register - Attempting registration for: ${email}`);

    try {
        let student = await Student.findOne({ email });

        if (student) {
            console.warn(`⚠️ [Register Failed] Email already exists in DB: ${email}`);
            return res.status(400).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        student = new Student({
            name,
            email,
            password: hashedPassword
        });

        await student.save();
        console.log(`✅ [Register Success] Saved new student: ${name} (${email})`);

        res.json({
            message: "Registration successful"
        });

    } catch (error) {
        console.error("❌ [Register Error] Internal server error:", error);
        res.status(500).json(error);
    }
});


// ==========================================
// LOGIN ENDPOINT
// ==========================================
app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    console.log(`\n➡️ [POST] /api/login - Incoming login attempt for: ${email}`);

    try {
        const student = await Student.findOne({ email });

        if (!student) {
            console.warn(`⚠️ [Login Failed] Student record not found for: ${email}`);
            return res.status(400).json({
                message: "Student not found"
            });
        }

        const match = await bcrypt.compare(password, student.password);

        if (!match) {
            console.warn(`⚠️ [Login Failed] Incorrect password entered for: ${email}`);
            return res.status(400).json({
                message: "Wrong password"
            });
        }

        const token = jwt.sign(
            { id: student._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        console.log(`✅ [Login Success] Authenticated: ${student.name}. JWT Generated.`);
        res.json({
            token,
            name: student.name
        });

    } catch (error) {
        console.error("❌ [Login Error] Internal server error:", error);
        res.status(500).json(error);
    }
});


// ==========================================
// AUTH MIDDLEWARE
// ==========================================
function auth(req, res, next) {
    const token = req.headers.authorization;
    console.log("🔒 [Middleware] Intercepted protected route. Verifying Authorization Token...");

    if (!token) {
        console.warn("⚠️ [Auth Failed] Blocked request: No token provided in headers.");
        return res.status(401).json({
            message: "Access denied"
        });
    }

    try {
        // Checking if token has 'Bearer ' prefix and extracting it
        const tokenString = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
        const verified = jwt.verify(tokenString, process.env.JWT_SECRET);

        req.student = verified;
        console.log(`🔓 [Auth Success] Token valid. Student verified ID: ${verified.id}`);
        next();

    } catch (error) {
        console.error("❌ [Auth Failed] Token is invalid or expired.");
        res.status(401).json({
            message: "Invalid Token"
        });
    }
}


// ==========================================
// PROTECTED COURSE ENDPOINTS
// ==========================================
app.get("/api/courses", async (req, res) => {
    console.log("➡️ [GET] /api/courses - Fetching list of all available courses");
    const courses = await Course.find();
    res.json(courses);
});

app.post("/api/register-course", auth, async (req, res) => {
    const { courseId } = req.body;
    console.log(`➡️ [POST] /api/register-course - Request from Student [${req.student.id}] to enroll in Course [${courseId}]`);

    try {
        const student = await Student.findById(req.student.id);

        if (!student.registeredCourses.includes(courseId)) {
            student.registeredCourses.push(courseId);
            await student.save();
            console.log(`✅ Course [${courseId}] successfully linked to Student [${student.name}]`);
        } else {
            console.log(`ℹ️ Student already registered for course [${courseId}]. Skipping duplicate entries.`);
        }

        res.json({ message: "Course Registered" });
    } catch (error) {
        console.error("❌ Error registering course:", error);
        res.status(500).json(error);
    }
});

app.post("/api/add-course", auth, async (req, res) => {
    const { code, name } = req.body;
    console.log(`➡️ [POST] /api/add-course - Administrative request to create course: ${code} - ${name}`);

    try {
        if (!code || !name) {
            console.warn("⚠️ Course addition rejected: Missing code or name parameters.");
            return res.status(400).json({ message: "Code and name required" });
        }

        const existing = await Course.findOne({ code });
        if (existing) {
            console.warn(`⚠️ Course creation aborted: Code [${code}] already exists.`);
            return res.status(400).json({ message: "Course already exists" });
        }

        const course = new Course({ code, name });
        await course.save();
        console.log(`✅ New course created successfully in system: ${code}`);

        res.json({ message: "Course added successfully", course });
    } catch (error) {
        console.error("❌ Error adding course:", error);
        res.status(500).json(error);
    }
});

app.get("/api/mycourses", auth, async (req, res) => {
    console.log(`➡️ [GET] /api/mycourses - Retrieving course profile for Student ID: ${req.student.id}`);
    try {
        const student = await Student.findById(req.student.id).populate("registeredCourses");
        res.json(student.registeredCourses);
    } catch (error) {
        console.error("❌ Error fetching student courses:", error);
        res.status(500).json(error);
    }
});


// ==========================================
// SEED DATA & SYSTEM STARTUP
// ==========================================
app.get("/seed", async (req, res) => {
    console.log("\n🌱 [GET] /seed - Initiating system core database wipe and reset...");
    await Course.deleteMany();
    await Course.insertMany([
        { code: "ICT101", name: "Programming Fundamentals" },
        { code: "MAT101", name: "Engineering Mathematics" },
        { code: "EEE101", name: "Electrical Principles" },
        { code: "ENG101", name: "Communication Skills" }
    ]);
    console.log("✅ Catalog refresh complete: 4 core courses generated.");
    res.send("Courses Seeded");
});

app.listen(process.env.PORT || 3000, () => {
    console.log(`🚀 Server Engine Online & Running on Port ${process.env.PORT || 3000}`);
});