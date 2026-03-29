const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(bodyParser.json());

// ✅ FORCE OPEN index.html FIRST
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ✅ SERVE ALL FILES
app.use(express.static(path.join(__dirname, "public")));

// 🔗 CONNECT DATABASE
mongoose.connect("mongodb://127.0.0.1:27017/attendanceDB")
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.log(err));

// 📦 MODEL
const Attendance = require("./models/Attendance");

// 📝 SAVE ATTENDANCE
app.post("/attendance", async (req, res) => {

    const { studentName, status, subject, section, date } = req.body;

    try {

        // 🔍 CHECK IF ALREADY EXISTS
        const existing = await Attendance.findOne({
            studentName,
            subject,
            date
        });

        if(existing){
            // 🔁 UPDATE STATUS
            existing.status = status;
            await existing.save();

            return res.json({ message: "Updated" });
        }

        // 🆕 CREATE NEW
        const newAttendance = new Attendance({
            studentName,
            status,
            subject,
            section,
            date
        });

        await newAttendance.save();

        res.json({ message: "Created" });

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Server error" });
    }
});

// 📊 GET ATTENDANCE
app.get("/attendance", async (req, res) => {
    const data = await Attendance.find();
    res.json(data);
});

// 🚀 START SERVER
app.listen(3000, () => {
    console.log("🔥 Server running on http://localhost:3000");
});