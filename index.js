const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, ".")));

const db = new sqlite3.Database("attendance.db", (err) => {
    if (err) console.error(err.message);
    console.log("Connected to the SQLite database.");
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        phone TEXT,
        email TEXT UNIQUE,
        password TEXT,
        institutionType TEXT,
        school TEXT,
        class TEXT,
        section TEXT,
        college TEXT,
        year TEXT,
        branch TEXT,
        role TEXT,
        numStudents INTEGER,
        startRoll TEXT,
        numPeriods INTEGER,
        subjects TEXT
    )`);

    // Add missing columns if they don't exist
    db.run(`ALTER TABLE users ADD COLUMN numStudents INTEGER`, (err) => {
        if (err && !err.message.includes("duplicate column name")) {
            console.error("Error adding numStudents column:", err.message);
        }
    });

    db.run(`ALTER TABLE users ADD COLUMN startRoll TEXT`, (err) => {
        if (err && !err.message.includes("duplicate column name")) {
            console.error("Error adding startRoll column:", err.message);
        }
    });

    db.run(`ALTER TABLE users ADD COLUMN numPeriods INTEGER`, (err) => {
        if (err && !err.message.includes("duplicate column name")) {
            console.error("Error adding numPeriods column:", err.message);
        }
    });

    db.run(`ALTER TABLE users ADD COLUMN subjects TEXT`, (err) => {
        if (err && !err.message.includes("duplicate column name")) {
            console.error("Error adding subjects column:", err.message);
        }
    });

    db.run(`CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        rollNumber TEXT,
        name TEXT,
        orderIndex INTEGER,
        FOREIGN KEY(userId) REFERENCES users(id)
    )`);

    // Add missing orderIndex column if it doesn't exist
    db.run(`ALTER TABLE students ADD COLUMN orderIndex INTEGER`, (err) => {
        if (err && !err.message.includes("duplicate column name")) {
            console.error("Error adding orderIndex column:", err.message);
        }
    });

    db.run(`CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        studentId INTEGER,
        date TEXT,
        period INTEGER,
        subject TEXT,
        status TEXT,
        FOREIGN KEY(studentId) REFERENCES students(id)
    )`);

    // Add missing columns to attendance table
    db.run(`ALTER TABLE attendance ADD COLUMN period INTEGER`, (err) => {
        if (err && !err.message.includes("duplicate column name")) {
            console.error("Error adding period column:", err.message);
        }
    });

    db.run(`ALTER TABLE attendance ADD COLUMN subject TEXT`, (err) => {
        if (err && !err.message.includes("duplicate column name")) {
            console.error("Error adding subject column:", err.message);
        }
    });
});

app.post("/register", (req, res) => {
    const {
        name,
        phone,
        email,
        password,
        institutionType,
        school,
        class: className,
        section,
        college,
        year,
        branch,
        role,
    } = req.body;
    db.get("SELECT email FROM users WHERE email = ?", [email], (err, row) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Database error" });
        }
        if (row) {
            return res
                .status(400)
                .json({ error: "This email is already registered." });
        }
        db.run(
            `INSERT INTO users (name, phone, email, password, institutionType, school, class, section, college, year, branch, role)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                phone,
                email,
                password,
                institutionType,
                school,
                className,
                section,
                college,
                year,
                branch,
                role,
            ],
            function (err) {
                if (err) {
                    console.error(err);
                    return res
                        .status(500)
                        .json({ error: "Failed to register user" });
                }
                res.json({ id: this.lastID });
            },
        );
    });
});

app.post("/login", (req, res) => {
    const { email, password } = req.body;
    db.get(
        "SELECT * FROM users WHERE email = ? AND password = ?",
        [email, password],
        (err, user) => {
            if (err || !user) {
                return res
                    .status(401)
                    .json({ error: "Invalid email or password" });
            }
            res.json({
                userId: user.id,
                institutionType: user.institutionType,
            });
        },
    );
});

app.get("/class-details/:userId", (req, res) => {
    const { userId } = req.params;
    db.get("SELECT * FROM users WHERE id = ?", [userId], (err, user) => {
        if (err || !user) {
            return res.status(404).json({ error: "User not found" });
        }
        db.all(
            "SELECT rollNumber, name FROM students WHERE userId = ?",
            [userId],
            (err, students) => {
                if (err) {
                    return res
                        .status(500)
                        .json({ error: "Failed to fetch students" });
                }
                res.json({ userDetails: user, students });
            },
        );
    });
});

function generateRollNumber(startRoll, index) {
    // Extract the numeric part from the end of the roll number
    const match = startRoll.match(/^(.*)(\d+)$/);
    if (!match) {
        // If no numeric part found, just append the index
        return startRoll + (index + 1);
    }

    const prefix = match[1];
    const numericPart = parseInt(match[2]);
    const newNumber = numericPart + index;

    // Maintain the same number of digits as the original
    const paddedNumber = newNumber.toString().padStart(match[2].length, "0");

    return prefix + paddedNumber;
}

app.post("/save-students", (req, res) => {
    const { userId, students, startRoll, numPeriods, subjects } = req.body;

    // First, delete existing students for this user
    db.run("DELETE FROM students WHERE userId = ?", [userId], (err) => {
        if (err) {
            console.error(err);
            return res
                .status(500)
                .json({ error: "Failed to clear existing students" });
        }

        // Update user's class details
        db.run(
            "UPDATE users SET numStudents = ?, startRoll = ?, numPeriods = ?, subjects = ? WHERE id = ?",
            [
                students.length,
                startRoll,
                numPeriods,
                JSON.stringify(subjects),
                userId,
            ],
            (err) => {
                if (err) {
                    console.error(err);
                    return res
                        .status(500)
                        .json({ error: "Failed to update user details" });
                }

                // Save new students
                const queries = students.map((student, index) => {
                    const rollNumber = generateRollNumber(startRoll, index);
                    return new Promise((resolve, reject) => {
                        db.run(
                            "INSERT INTO students (userId, rollNumber, name, orderIndex) VALUES (?, ?, ?, ?)",
                            [userId, rollNumber, student.name, index],
                            function (err) {
                                if (err) reject(err);
                                resolve(this.lastID);
                            },
                        );
                    });
                });

                Promise.all(queries)
                    .then(() => res.json({ message: "Students saved" }))
                    .catch((err) => {
                        console.error(err);
                        res.status(500).json({
                            error: "Failed to save students",
                        });
                    });
            },
        );
    });
});

app.post("/save-attendance", (req, res) => {
    const { date, attendanceData, userId } = req.body;

    // Get the periods and subject being updated
    const periods = [...new Set(attendanceData.map((data) => data.period))];
    const subject = attendanceData[0]?.subject;

    // First delete existing attendance for this date, subject, and specific periods only
    const periodPlaceholders = periods.map(() => "?").join(",");
    db.run(
        `
        DELETE FROM attendance 
        WHERE studentId IN (SELECT id FROM students WHERE userId = ?) 
        AND date = ? 
        AND subject = ? 
        AND period IN (${periodPlaceholders})
    `,
        [userId, date, subject, ...periods],
        (err) => {
            if (err) {
                console.error(err);
                return res
                    .status(500)
                    .json({ error: "Failed to clear existing attendance" });
            }

            db.all(
                "SELECT id, rollNumber FROM students WHERE userId = ?",
                [userId],
                (err, students) => {
                    if (err) {
                        console.error(err);
                        return res
                            .status(500)
                            .json({ error: "Failed to fetch students" });
                    }
                    const queries = attendanceData.map((data) => {
                        const student = students.find(
                            (s) => s.rollNumber === data.rollNumber,
                        );
                        if (!student) return Promise.resolve();
                        return new Promise((resolve, reject) => {
                            db.run(
                                "INSERT INTO attendance (studentId, date, period, subject, status) VALUES (?, ?, ?, ?, ?)",
                                [
                                    student.id,
                                    date,
                                    data.period,
                                    data.subject,
                                    data.status,
                                ],
                                function (err) {
                                    if (err) reject(err);
                                    resolve();
                                },
                            );
                        });
                    });
                    Promise.all(queries)
                        .then(() => res.json({ message: "Attendance saved" }))
                        .catch((err) => {
                            console.error(err);
                            res.status(500).json({
                                error: "Failed to save attendance",
                            });
                        });
                },
            );
        },
    );
});

// Get user profile
app.get("/profile/:userId", (req, res) => {
    const { userId } = req.params;
    db.get("SELECT * FROM users WHERE id = ?", [userId], (err, user) => {
        if (err) {
            console.error("Profile fetch error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Parse subjects if they exist
        let subjects = [];
        if (user.subjects) {
            try {
                subjects = JSON.parse(user.subjects);
            } catch (e) {
                // Handle comma-separated string format
                if (typeof user.subjects === "string") {
                    subjects = user.subjects
                        .split(",")
                        .map((s) => s.trim())
                        .filter((s) => s);
                }
            }
        }

        const profileData = {
            id: user.id,
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
            institutionType: user.institutionType || "",
            school: user.school || "",
            class: user.class || "",
            section: user.section || "",
            college: user.college || "",
            year: user.year || "",
            branch: user.branch || "",
            role: user.role || "",
            numStudents: user.numStudents || 0,
            numPeriods: user.numPeriods || 0,
            startRoll: user.startRoll || "",
            subjects: subjects,
        };

        res.json({ userDetails: profileData });
    });
});

// Update user profile
app.post("/update-profile", (req, res) => {
    const {
        userId,
        name,
        phone,
        branch,
        section,
        school,
        college,
        year,
        role,
        class: className,
        numStudents,
        startRoll,
        numPeriods,
        subjects,
    } = req.body;

    const updateFields = [];
    const updateValues = [];

    if (name !== undefined) {
        updateFields.push("name = ?");
        updateValues.push(name);
    }
    if (phone !== undefined) {
        updateFields.push("phone = ?");
        updateValues.push(phone);
    }
    if (branch !== undefined) {
        updateFields.push("branch = ?");
        updateValues.push(branch);
    }
    if (section !== undefined) {
        updateFields.push("section = ?");
        updateValues.push(section);
    }
    if (school !== undefined) {
        updateFields.push("school = ?");
        updateValues.push(school);
    }
    if (college !== undefined) {
        updateFields.push("college = ?");
        updateValues.push(college);
    }
    if (year !== undefined) {
        updateFields.push("year = ?");
        updateValues.push(year);
    }
    if (role !== undefined) {
        updateFields.push("role = ?");
        updateValues.push(role);
    }
    if (className !== undefined) {
        updateFields.push("class = ?");
        updateValues.push(className);
    }
    if (numStudents !== undefined) {
        updateFields.push("numStudents = ?");
        updateValues.push(numStudents);
    }
    if (startRoll !== undefined) {
        updateFields.push("startRoll = ?");
        updateValues.push(startRoll);
    }
    if (numPeriods !== undefined) {
        updateFields.push("numPeriods = ?");
        updateValues.push(numPeriods);
    }
    if (subjects !== undefined) {
        updateFields.push("subjects = ?");
        updateValues.push(JSON.stringify(subjects));
    }

    if (updateFields.length === 0) {
        return res.status(400).json({ error: "No fields to update" });
    }

    updateValues.push(userId);
    const query = `UPDATE users SET ${updateFields.join(", ")} WHERE id = ?`;

    db.run(query, updateValues, function (err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Failed to update profile" });
        }
        res.json({ success: true });
    });
});

// Get available attendance dates for a user
app.get("/available-dates/:userId", (req, res) => {
    const { userId } = req.params;
    db.all(
        `
        SELECT DISTINCT a.date 
        FROM attendance a 
        JOIN students s ON a.studentId = s.id 
        WHERE s.userId = ? 
        ORDER BY a.date DESC
    `,
        [userId],
        (err, rows) => {
            if (err) {
                console.error(err);
                return res
                    .status(500)
                    .json({ error: "Failed to fetch available dates" });
            }
            const dates = rows.map((row) => row.date);
            res.json({ dates });
        },
    );
});

// Get available subjects for a user on a specific date
app.get("/available-subjects/:userId/:date", (req, res) => {
    const { userId, date } = req.params;
    db.all(
        `
        SELECT DISTINCT a.subject 
        FROM attendance a 
        JOIN students s ON a.studentId = s.id 
        WHERE s.userId = ? AND a.date = ?
        ORDER BY a.subject
    `,
        [userId, date],
        (err, rows) => {
            if (err) {
                console.error(err);
                return res
                    .status(500)
                    .json({ error: "Failed to fetch available subjects" });
            }
            const subjects = rows.map((row) => row.subject);
            res.json({ subjects });
        },
    );
});

// Get attendance details for a user on a specific date and subject
app.get("/attendance-details-by-subject/:userId/:date/:subject", (req, res) => {
    const { userId, date, subject } = req.params;
    db.all(
        `
        SELECT s.rollNumber, s.name, a.date, a.period, a.subject, a.status 
        FROM students s 
        LEFT JOIN attendance a ON s.id = a.studentId AND a.date = ? AND a.subject = ?
        WHERE s.userId = ? 
        ORDER BY s.orderIndex, a.period
    `,
        [date, subject, userId],
        (err, rows) => {
            if (err) {
                console.error(err);
                return res
                    .status(500)
                    .json({ error: "Failed to fetch attendance details" });
            }
            res.json({ attendanceData: rows });
        },
    );
});

// Get attendance for a specific student
app.get("/student-attendance/:userId/:rollNumber", (req, res) => {
    const { userId, rollNumber } = req.params;
    db.all(
        `
        SELECT s.rollNumber, s.name, a.date, a.period, a.subject, a.status 
        FROM students s 
        LEFT JOIN attendance a ON s.id = a.studentId 
        WHERE s.userId = ? AND s.rollNumber = ?
        ORDER BY a.date DESC, a.period ASC
    `,
        [userId, rollNumber],
        (err, rows) => {
            if (err) {
                console.error(err);
                return res
                    .status(500)
                    .json({ error: "Failed to fetch student attendance" });
            }
            res.json({ attendanceData: rows });
        },
    );
});

// Add new student
app.post("/add-student", (req, res) => {
    const { userId, name, rollNumber } = req.body;
    db.get(
        "SELECT MAX(orderIndex) as maxIndex FROM students WHERE userId = ?",
        [userId],
        (err, result) => {
            if (err) {
                console.error(err);
                return res
                    .status(500)
                    .json({ error: "Failed to get order index" });
            }
            const newOrderIndex = (result.maxIndex || -1) + 1;
            db.run(
                "INSERT INTO students (userId, rollNumber, name, orderIndex) VALUES (?, ?, ?, ?)",
                [userId, rollNumber, name, newOrderIndex],
                function (err) {
                    if (err) {
                        console.error(err);
                        return res
                            .status(500)
                            .json({ error: "Failed to add student" });
                    }
                    res.json({ success: true });
                },
            );
        },
    );
});

// Get monthly attendance data for all students
app.get("/monthly-attendance/:userId/:year/:month", (req, res) => {
    const { userId, year, month } = req.params;
    const startDate = `${year}-${month.padStart(2, "0")}-01`;
    const nextMonth = parseInt(month) === 12 ? 1 : parseInt(month) + 1;
    const nextYear =
        parseInt(month) === 12 ? parseInt(year) + 1 : parseInt(year);
    const endDate = `${nextYear}-${nextMonth.toString().padStart(2, "0")}-01`;

    db.all(
        `
        SELECT s.rollNumber, s.name, a.date, a.period, a.subject, a.status 
        FROM students s 
        LEFT JOIN attendance a ON s.id = a.studentId 
            AND a.date >= ? AND a.date < ?
        WHERE s.userId = ? 
        ORDER BY s.orderIndex, a.date, a.period
    `,
        [startDate, endDate, userId],
        (err, rows) => {
            if (err) {
                console.error(err);
                return res
                    .status(500)
                    .json({ error: "Failed to fetch monthly attendance" });
            }
            const attendanceData = rows.filter((row) => row.date !== null);
            res.json({ attendanceData });
        },
    );
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on port ${port}`);
});
