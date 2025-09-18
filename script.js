let currentUserId = localStorage.getItem("userId");
let currentInstitutionType = localStorage.getItem("institutionType");
let studentsData = [];
let userClassDetails = {};

// Analytics functionality
function showAnalyticsDashboard() {
    hideAllScreens();
    document
        .getElementById("analytics-dashboard-screen")
        .classList.remove("hidden");
    loadAnalyticsData();
}

async function loadAnalyticsData() {
    try {
        const response = await fetch(`/analytics-data/${currentUserId}`);
        const result = await response.json();

        if (response.ok) {
            displayAnalytics(result);
        } else {
            console.error("Failed to load analytics data");
        }
    } catch (error) {
        console.error("Error loading analytics:", error);
    }
}

function displayAnalytics(data) {
    const container = document.getElementById("analytics-content");

    // Calculate analytics
    const totalClasses = data.totalClasses || 0;
    const averageAttendance = data.averageAttendance || 0;
    const mostAbsentStudents = data.mostAbsentStudents || [];
    const subjectWiseAttendance = data.subjectWiseAttendance || [];

    container.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 30px;">
            <div style="background: rgba(255, 255, 255, 0.1); padding: 20px; border-radius: 12px; text-align: center;">
                <h3 style="color: #4CAF50; margin: 0 0 10px;">Total Classes</h3>
                <p style="color: white; font-size: 24px; font-weight: bold; margin: 0;">${totalClasses}</p>
            </div>
            <div style="background: rgba(255, 255, 255, 0.1); padding: 20px; border-radius: 12px; text-align: center;">
                <h3 style="color: #2196F3; margin: 0 0 10px;">Average Attendance</h3>
                <p style="color: white; font-size: 24px; font-weight: bold; margin: 0;">${averageAttendance.toFixed(1)}%</p>
            </div>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div style="background: rgba(255, 255, 255, 0.1); padding: 20px; border-radius: 12px;">
                <h3 style="color: white; margin: 0 0 15px;">Most Absent Students</h3>
                <div style="max-height: 200px; overflow-y: auto;">
                    ${mostAbsentStudents
                        .map(
                            (student) => `
                        <div style="display: flex; justify-content: space-between; margin-bottom: 8px; padding: 8px; background: rgba(255, 255, 255, 0.05); border-radius: 6px;">
                            <span style="color: white;">${student.name} (${student.rollNumber})</span>
                            <span style="color: #ff6b6b; font-weight: bold;">${student.absentDays} days</span>
                        </div>
                    `,
                        )
                        .join("")}
                </div>
            </div>
            
            <div style="background: rgba(255, 255, 255, 0.1); padding: 20px; border-radius: 12px;">
                <h3 style="color: white; margin: 0 0 15px;">Subject-wise Attendance</h3>
                <div style="max-height: 200px; overflow-y: auto;">
                    ${subjectWiseAttendance
                        .map(
                            (subject) => `
                        <div style="margin-bottom: 10px;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                <span style="color: white;">${subject.name}</span>
                                <span style="color: white;">${subject.percentage.toFixed(1)}%</span>
                            </div>
                            <div style="background: rgba(255, 255, 255, 0.2); height: 8px; border-radius: 4px;">
                                <div style="background: ${subject.percentage >= 75 ? "#4CAF50" : subject.percentage >= 50 ? "#ff9800" : "#f44336"}; height: 100%; width: ${subject.percentage}%; border-radius: 4px;"></div>
                            </div>
                        </div>
                    `,
                        )
                        .join("")}
                </div>
            </div>
        </div>
    `;
}

function showBulkImport() {
    hideAllScreens();
    document.getElementById("bulk-import-screen").classList.remove("hidden");
}

// Show splash screen for 3.5 seconds
setTimeout(() => {
    document.getElementById("splash-screen").style.display = "none";

    // Check for QR attendance first
    checkForQRAttendance();

    // Only proceed with normal flow if not handling QR attendance
    const hash = window.location.hash;
    if (!hash.includes("#qr-attendance")) {
        if (currentUserId) {
            loadClassDetails();
        } else {
            showRegister();
        }
    }
}, 3500);

function showRegister() {
    hideAllScreens();
    document.getElementById("user-details-screen").classList.remove("hidden");
}

function showLogin() {
    hideAllScreens();
    document.getElementById("login-screen").classList.remove("hidden");
}

function showForgotPassword() {
    hideAllScreens();
    document.getElementById("forgot-password").classList.remove("hidden");
}

function hideAllScreens() {
    const screens = document.querySelectorAll(
        ".form-container, #attendance-page",
    );
    screens.forEach((screen) => screen.classList.add("hidden"));
}

// Handle institution type change
document
    .getElementById("institution-type")
    .addEventListener("change", function () {
        const institutionType = this.value;
        const schoolDetails = document.getElementById("school-details");
        const collegeDetails = document.getElementById("college-details");

        if (institutionType === "school") {
            schoolDetails.classList.remove("hidden");
            collegeDetails.classList.add("hidden");
        } else if (institutionType === "college") {
            schoolDetails.classList.add("hidden");
            collegeDetails.classList.remove("hidden");
        }
    });

// Registration form handler
document
    .getElementById("userDetailsForm")
    .addEventListener("submit", async function (e) {
        e.preventDefault();

        const institutionType =
            document.getElementById("institution-type").value;

        const userData = {
            name: document.getElementById("name").value,
            phone: document.getElementById("phone").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value,
            institutionType: institutionType,
            school:
                institutionType === "school"
                    ? document.getElementById("school-name").value || ""
                    : "",
            class:
                institutionType === "school"
                    ? document.getElementById("class").value || ""
                    : "",
            section:
                institutionType === "school"
                    ? document.getElementById("school-section")
                        ? document.getElementById("school-section").value || ""
                        : ""
                    : document.getElementById("college-section")
                      ? document.getElementById("college-section").value || ""
                      : "",
            college:
                institutionType === "college"
                    ? document.getElementById("college-name").value || ""
                    : "",
            year:
                institutionType === "college"
                    ? document.getElementById("year").value || ""
                    : "",
            branch:
                institutionType === "college"
                    ? document.getElementById("branch").value || ""
                    : "",
            role:
                institutionType === "college"
                    ? document.getElementById("role").value || ""
                    : "",
            numStudents: 0,
            startRoll: "",
            students: [],
        };

        try {
            const response = await fetch("/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(userData),
            });

            const result = await response.json();

            if (response.ok) {
                currentUserId = result.id;
                currentInstitutionType = institutionType;
                localStorage.setItem("userId", currentUserId);
                localStorage.setItem("institutionType", institutionType);
                showClassDetails();
            } else {
                alert(result.error || "Registration failed");
            }
        } catch (error) {
            console.error("Registration error:", error);
            alert("Registration failed. Please try again.");
        }
    });

// Login form handler
document
    .getElementById("loginForm")
    .addEventListener("submit", async function (e) {
        e.preventDefault();

        const loginData = {
            email: document.getElementById("login-email").value,
            password: document.getElementById("login-password").value,
        };

        try {
            const response = await fetch("/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(loginData),
            });

            const result = await response.json();

            if (response.ok) {
                currentUserId = result.userId;
                currentInstitutionType = result.institutionType;
                localStorage.setItem("userId", currentUserId);
                localStorage.setItem("institutionType", currentInstitutionType);
                loadClassDetails();
            } else {
                alert(result.error || "Login failed");
            }
        } catch (error) {
            console.error("Login error:", error);
            alert("Login failed. Please try again.");
        }
    });

async function showClassDetails() {
    hideAllScreens();
    document.getElementById("class-details-screen").classList.remove("hidden");
    document.getElementById("back-to-attendance").style.display =
        "inline-block";

    if (currentInstitutionType === "school") {
        document.getElementById("school-details").classList.remove("hidden");
        document.getElementById("college-details").classList.add("hidden");
    } else {
        document.getElementById("school-details").classList.add("hidden");
        document.getElementById("college-details").classList.remove("hidden");
    }

    // Load existing class details if user is editing
    if (currentUserId) {
        try {
            const response = await fetch(`/profile/${currentUserId}`);
            const result = await response.json();

            if (response.ok) {
                const userDetails = result.userDetails;

                // Populate form fields with existing data
                if (userDetails.institutionType === "school") {
                    if (userDetails.school)
                        document.getElementById("school-name").value =
                            userDetails.school;
                    if (userDetails.class)
                        document.getElementById("class").value =
                            userDetails.class;
                    if (
                        userDetails.section &&
                        document.getElementById("school-section")
                    ) {
                        document.getElementById("school-section").value =
                            userDetails.section;
                    }
                } else {
                    if (userDetails.college)
                        document.getElementById("college-name").value =
                            userDetails.college;
                    if (userDetails.year)
                        document.getElementById("year").value =
                            userDetails.year;
                    if (userDetails.branch)
                        document.getElementById("branch").value =
                            userDetails.branch;
                    if (
                        userDetails.section &&
                        document.getElementById("college-section")
                    ) {
                        document.getElementById("college-section").value =
                            userDetails.section;
                    }
                    if (userDetails.role)
                        document.getElementById("role").value =
                            userDetails.role;
                }

                if (userDetails.numPeriods)
                    document.getElementById("num-periods").value =
                        userDetails.numPeriods;
                if (userDetails.numStudents)
                    document.getElementById("num-students").value =
                        userDetails.numStudents;
                if (userDetails.startRoll)
                    document.getElementById("start-roll").value =
                        userDetails.startRoll;

                // Handle subjects
                if (userDetails.subjects) {
                    try {
                        // Handle both JSON array and comma-separated string formats
                        let subjects;
                        if (typeof userDetails.subjects === "string") {
                            try {
                                subjects = JSON.parse(userDetails.subjects);
                            } catch (e) {
                                subjects = userDetails.subjects
                                    .split(",")
                                    .map((s) => s.trim())
                                    .filter((s) => s);
                            }
                        } else if (Array.isArray(userDetails.subjects)) {
                            subjects = userDetails.subjects;
                        } else {
                            subjects = [];
                        }

                        if (subjects.length > 0) {
                            document.getElementById("num-subjects").value =
                                subjects.length;

                            // Generate subject fields
                            const subjectsEntry =
                                document.getElementById("subjects-entry");
                            let html =
                                '<h3 style="color: white;">Enter Subject Names:</h3>';
                            for (let i = 0; i < subjects.length; i++) {
                                html += `<input type="text" data-subject="${i}" placeholder="Subject ${i + 1} Name" value="${subjects[i]}" required style="width: 90%; padding: 10px; margin: 5px 0; border: none; border-radius: 25px; background: rgba(255, 255, 255, 0.2); color: white;">`;
                            }
                            subjectsEntry.innerHTML = html;
                        }
                    } catch (e) {
                        console.error(
                            "Error parsing subjects in class details:",
                            e,
                        );
                    }
                }
            }
        } catch (error) {
            console.error("Error loading class details for editing:", error);
        }
    }
}

async function loadClassDetails() {
    try {
        const response = await fetch(`/class-details/${currentUserId}`);
        const result = await response.json();

        if (response.ok && result.students && result.students.length > 0) {
            studentsData = result.students;
            userClassDetails = result.userDetails;
            showAttendancePage();
            displayCollegeInfo(result.userDetails);
        } else {
            // Try to get user profile data even if no students exist yet
            try {
                const profileResponse = await fetch(
                    `/profile/${currentUserId}`,
                );
                const profileResult = await profileResponse.json();

                if (profileResponse.ok) {
                    userClassDetails = profileResult.userDetails;
                    // If user has class details but no students, show class details screen
                    if (
                        userClassDetails.numStudents > 0 ||
                        userClassDetails.numPeriods > 0
                    ) {
                        showClassDetails();
                    } else {
                        showClassDetails();
                    }
                } else {
                    showClassDetails();
                }
            } catch (profileError) {
                console.error("Error loading user profile:", profileError);
                showClassDetails();
            }
        }
    } catch (error) {
        console.error("Error loading class details:", error);
        showClassDetails();
    }
}

function displayCollegeInfo(userDetails) {
    const collegeInfo = document.getElementById("college-info");

    if (userDetails.institutionType === "college") {
        collegeInfo.innerHTML = `
            <div style="font-weight: bold; font-size: 24px; margin-bottom: 10px;">${userDetails.college || "College Name"}</div>
            <div style="font-size: 16px; line-height: 1.4;">
                <div><strong>Year:</strong> ${userDetails.year || "Not set"} | <strong>Branch:</strong> ${userDetails.branch || "Not set"}</div>
                <div><strong>Section:</strong> ${userDetails.section || "Not set"} | <strong>Role:</strong> ${userDetails.role || "Not set"}</div>
                <div><strong>Total Students:</strong> ${userDetails.numStudents || 0} | <strong>Periods:</strong> ${userDetails.numPeriods || 0}</div>
            </div>
        `;
    } else {
        collegeInfo.innerHTML = `
            <div style="font-weight: bold; font-size: 24px; margin-bottom: 10px;">${userDetails.school || "School Name"}</div>
            <div style="font-size: 16px; line-height: 1.4;">
                <div><strong>Class:</strong> ${userDetails.class || "Not set"} | <strong>Section:</strong> ${userDetails.section || "Not set"}</div>
                <div><strong>Total Students:</strong> ${userDetails.numStudents || 0} | <strong>Periods:</strong> ${userDetails.numPeriods || 0}</div>
            </div>
        `;
    }
}

function showAttendancePage() {
    hideAllScreens();
    document.getElementById("attendance-page").classList.remove("hidden");

    // Set today's date
    const today = new Date().toISOString().split("T")[0];
    document.getElementById("attendance-date").value = today;

    loadPeriodsAndSubjects();
    loadStudentsForAttendance();
}

function loadPeriodsAndSubjects() {
    // Load periods selection
    const periodsContainer = document.getElementById("periods-selection");
    periodsContainer.innerHTML = "";

    const numPeriods = userClassDetails.numPeriods || 1;
    for (let i = 1; i <= numPeriods; i++) {
        const label = document.createElement("label");
        label.style.color = "black";
        label.style.fontWeight = "bold";
        label.innerHTML = `
            <input type="checkbox" value="${i}" style="margin-right: 5px;"> Period ${i}
        `;
        periodsContainer.appendChild(label);
    }

    // Load subjects dropdown
    const subjectSelect = document.getElementById("subject-select");
    subjectSelect.innerHTML =
        '<option value="" disabled selected>-- Select Subject --</option>';

    if (userClassDetails.subjects) {
        try {
            // Handle both JSON array and comma-separated string formats
            let subjects;
            if (typeof userClassDetails.subjects === "string") {
                try {
                    subjects = JSON.parse(userClassDetails.subjects);
                } catch (e) {
                    subjects = userClassDetails.subjects
                        .split(",")
                        .map((s) => s.trim())
                        .filter((s) => s);
                }
            } else if (Array.isArray(userClassDetails.subjects)) {
                subjects = userClassDetails.subjects;
            } else {
                subjects = [];
            }

            subjects.forEach((subject) => {
                const option = document.createElement("option");
                option.value = subject;
                option.textContent = subject;
                subjectSelect.appendChild(option);
            });
        } catch (e) {
            console.error("Error loading subjects:", e);
        }
    }
}

function loadStudentsForAttendance() {
    const container = document.getElementById("container");
    container.innerHTML = "";

    studentsData.forEach((student, index) => {
        const studentBox = document.createElement("div");
        studentBox.className = "attendance-box";
        studentBox.id = `student-${index}`;
        studentBox.innerHTML = `
            <div class="student-info">
                <strong>${student.rollNumber}</strong><br>
                <span style="font-size: 14px;">${student.name}</span>
            </div>
            <div class="attendance-buttons">
                <div class="attendance-button absent" data-roll="${student.rollNumber}" data-status="absent" onclick="markAttendance('${student.rollNumber}', 'absent')">A</div>
                <div class="attendance-button present" data-roll="${student.rollNumber}" data-status="present" onclick="markAttendance('${student.rollNumber}', 'present')">P</div>
            </div>
        `;
        container.appendChild(studentBox);
    });

    // Add keyboard navigation for mobile
    addKeyboardNavigation();
}

function addKeyboardNavigation() {
    // Auto-scroll when virtual keyboard appears on mobile
    const inputs = document.querySelectorAll("input, select, textarea");
    inputs.forEach((input) => {
        input.addEventListener("focus", function () {
            setTimeout(() => {
                this.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 300);
        });
    });
}

function markAttendance(rollNumber, status) {
    const buttons = document.querySelectorAll(`[data-roll="${rollNumber}"]`);
    buttons.forEach((btn) => btn.classList.remove("selected"));

    const selectedButton = document.querySelector(
        `[data-roll="${rollNumber}"][data-status="${status}"]`,
    );
    selectedButton.classList.add("selected");

    // Add haptic feedback for mobile devices
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }

    // Visual feedback for touch
    selectedButton.style.transform = "scale(1.2)";
    setTimeout(() => {
        selectedButton.style.transform = "";
    }, 150);
}

function handleBulkAttendance() {
    const bulkOption = document.getElementById("bulk-attendance").value;

    if (bulkOption === "all-present") {
        studentsData.forEach((student) => {
            markAttendance(student.rollNumber, "present");
        });
    } else if (bulkOption === "all-absent") {
        studentsData.forEach((student) => {
            markAttendance(student.rollNumber, "absent");
        });
    }

    // Reset select
    document.getElementById("bulk-attendance").value = "";
}

async function saveAttendance() {
    const date = document.getElementById("attendance-date").value;
    const subject = document.getElementById("subject-select").value;

    if (!date) {
        alert("Please select a date");
        return;
    }

    if (!subject) {
        alert("Please select a subject");
        return;
    }

    // Get selected periods
    const selectedPeriods = [];
    const periodCheckboxes = document.querySelectorAll(
        '#periods-selection input[type="checkbox"]:checked',
    );
    periodCheckboxes.forEach((checkbox) => {
        selectedPeriods.push(parseInt(checkbox.value));
    });

    if (selectedPeriods.length === 0) {
        alert("Please select at least one period");
        return;
    }

    const attendanceData = [];
    const absentees = [];

    studentsData.forEach((student) => {
        const selectedButton = document.querySelector(
            `[data-roll="${student.rollNumber}"].selected`,
        );
        const status = selectedButton
            ? selectedButton.dataset.status
            : "absent";

        selectedPeriods.forEach((period) => {
            attendanceData.push({
                rollNumber: student.rollNumber,
                status: status,
                period: period,
                subject: subject,
            });
        });

        if (status === "absent") {
            absentees.push(student);
        }
    });

    // Store data for proceed action
    window.pendingAttendanceData = { date, attendanceData };

    // Show absentees confirmation before saving
    showAbsenteesConfirmation(
        absentees,
        date,
        attendanceData,
        selectedPeriods,
        subject,
    );
}

function showAbsenteesConfirmation(
    absentees,
    date,
    attendanceData,
    periods,
    subject,
) {
    hideAllScreens();
    document.getElementById("absentees-screen").classList.remove("hidden");

    const title = document.querySelector("#absentees-screen h2");
    title.textContent = "Absentees Confirmation";

    const absenteesList = document.getElementById("absentees-list");

    if (absentees.length === 0) {
        absenteesList.innerHTML =
            '<h3 style="color: white;">ALL ARE PRESENT</h3>';
    } else if (absentees.length === studentsData.length) {
        absenteesList.innerHTML =
            '<h3 style="color: white;">ALL ARE ABSENT</h3>';
    } else {
        let html = `<h3 style="color: white;">Absentees on ${date} - Periods: ${periods.join(", ")} - Subject: ${subject}:</h3>`;

        html += `<table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                    <thead>
                        <tr style="background: #ff6b6b;">
                            <th style="border: 1px solid white; color: white; padding: 10px; text-align: left;">Roll Number</th>
                            <th style="border: 1px solid white; color: white; padding: 10px; text-align: left;">Name</th>
                        </tr>
                    </thead>
                    <tbody>`;

        absentees.forEach((student) => {
            html += `<tr style="background: rgba(255, 255, 255, 0.1);">
                        <td style="border: 1px solid #ff6b6b; color: #ff6b6b; padding: 8px;">${student.rollNumber}</td>
                        <td style="border: 1px solid #ff6b6b; color: #ff6b6b; padding: 8px;">${student.name}</td>
                     </tr>`;
        });

        html += "</tbody></table>";
        absenteesList.innerHTML = html;
    }

    // Show proceed button to allow user to save attendance
    const proceedButton = document.querySelector(
        '#absentees-screen button[onclick="proceedToSaveAttendance()"]',
    );
    if (proceedButton) {
        proceedButton.style.display = "inline-block";
    }
}

function proceedToSaveAttendance() {
    if (!window.pendingAttendanceData) {
        console.error("No pending attendance data found");
        alert(
            "No attendance data to save. Please go back and mark attendance first.",
        );
        return;
    }

    const { date, attendanceData } = window.pendingAttendanceData;

    if (!currentUserId) {
        alert("User not logged in. Please login again.");
        return;
    }

    fetch("/save-attendance", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            date: date,
            attendanceData: attendanceData,
            userId: currentUserId,
        }),
    })
        .then((response) => response.json())
        .then((result) => {
            if (result.message) {
                alert("Attendance saved successfully!");
                window.pendingAttendanceData = null; // Clear pending data
                showAttendancePage();
            } else {
                alert(result.error || "Failed to save attendance");
            }
        })
        .catch((error) => {
            console.error("Error saving attendance:", error);
            alert("Failed to save attendance. Please try again.");
        });
}

async function saveClassDetails() {
    const numPeriods = parseInt(document.getElementById("num-periods").value);
    const numSubjects = parseInt(document.getElementById("num-subjects").value);
    const numStudents = parseInt(document.getElementById("num-students").value);
    const startRoll = document.getElementById("start-roll").value;

    if (!numPeriods || !numSubjects || !numStudents || !startRoll) {
        alert("Please fill in all required fields");
        return;
    }

    // Get subjects
    const subjects = [];
    for (let i = 0; i < numSubjects; i++) {
        const subjectInput = document.querySelector(
            `input[data-subject="${i}"]`,
        );
        if (subjectInput && subjectInput.value.trim()) {
            subjects.push(subjectInput.value.trim());
        }
    }

    if (subjects.length !== numSubjects) {
        alert("Please enter all subject names");
        return;
    }

    // Get students
    const students = [];
    for (let i = 0; i < numStudents; i++) {
        const nameInput = document.querySelector(`input[data-student="${i}"]`);
        if (nameInput && nameInput.value.trim()) {
            students.push({ name: nameInput.value.trim() });
        }
    }

    if (students.length === 0) {
        alert("Please enter student names");
        return;
    }

    try {
        const response = await fetch("/save-students", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                userId: currentUserId,
                students: students,
                startRoll: startRoll,
                numPeriods: numPeriods,
                subjects: subjects,
            }),
        });

        const result = await response.json();

        if (response.ok) {
            loadClassDetails();
        } else {
            alert(result.error || "Failed to save class details");
        }
    } catch (error) {
        console.error("Error saving class details:", error);
        alert("Failed to save class details. Please try again.");
    }
}

// Generate subject entry fields when number of subjects changes
document.getElementById("num-subjects").addEventListener("input", function () {
    const numSubjects = parseInt(this.value);
    const subjectsEntry = document.getElementById("subjects-entry");

    if (numSubjects > 0) {
        let html = '<h3 style="color: white;">Enter Subject Names:</h3>';
        for (let i = 0; i < numSubjects; i++) {
            html += `<input type="text" data-subject="${i}" placeholder="Subject ${i + 1} Name" required style="width: 90%; padding: 10px; margin: 5px 0; border: none; border-radius: 25px; background: rgba(255, 255, 255, 0.2); color: white;">`;
        }
        subjectsEntry.innerHTML = html;
    } else {
        subjectsEntry.innerHTML = "";
    }
});

// Generate manual entry fields when number of students changes
document.getElementById("num-students").addEventListener("input", function () {
    const numStudents = parseInt(this.value);
    const manualEntry = document.getElementById("manual-entry");

    if (numStudents > 0) {
        let html = '<h3 style="color: white;">Enter Student Names:</h3>';
        for (let i = 0; i < numStudents; i++) {
            html += `<input type="text" data-student="${i}" placeholder="Student ${i + 1} Name" required style="width: 90%; padding: 10px; margin: 5px 0; border: none; border-radius: 25px; background: rgba(255, 255, 255, 0.2); color: white;">`;
        }
        manualEntry.innerHTML = html;
    } else {
        manualEntry.innerHTML = "";
    }
});

function toggleMenu() {
    const dropdown = document.getElementById("menu-dropdown");
    dropdown.style.display =
        dropdown.style.display === "block" ? "none" : "block";
}

function logout() {
    localStorage.removeItem("userId");
    localStorage.removeItem("institutionType");
    currentUserId = null;
    currentInstitutionType = null;
    showLogin();
}

function goBackToAttendance() {
    showAttendancePage();
}

// Close menu when clicking outside
document.addEventListener("click", function (event) {
    const menu = document.getElementById("menu-dropdown");
    const menuButton = document.querySelector(".menu-button");

    if (!menu.contains(event.target) && !menuButton.contains(event.target)) {
        menu.style.display = "none";
    }
});

// Check for QR code data in URL hash when page loads
function checkForQRAttendance() {
    const hash = window.location.hash;

    if (hash.includes("#qr-attendance")) {
        const urlParams = new URLSearchParams(hash.split("?")[1] || "");
        const qrData = urlParams.get("data");

        if (qrData) {
            try {
                const attendanceData = JSON.parse(decodeURIComponent(qrData));
                if (attendanceData.type === "attendance") {
                    showStudentQRAttendance(attendanceData);
                    return;
                }
            } catch (error) {
                console.error("Error parsing QR data:", error);
            }
        }
    }

    // Also check URL parameters for backward compatibility
    const urlParams = new URLSearchParams(window.location.search);
    const qrData = urlParams.get("qr");

    if (qrData) {
        try {
            const attendanceData = JSON.parse(decodeURIComponent(qrData));
            if (attendanceData.type === "attendance") {
                showStudentQRAttendance(attendanceData);
            }
        } catch (error) {
            console.error("Error parsing QR data:", error);
        }
    }
}

// Show student QR attendance screen
function showStudentQRAttendance(attendanceData) {
    hideAllScreens();
    document
        .getElementById("student-qr-attendance-screen")
        .classList.remove("hidden");

    // Display class information
    const infoDiv = document.getElementById("qr-attendance-info");
    infoDiv.innerHTML = `
        <h3 style="margin: 0 0 10px; color: #333;">Attendance on ${attendanceData.date}</h3>
        <p style="margin: 5px 0; color: #666; font-size: 16px; font-weight: bold;">Period: ${attendanceData.period} | Subject: ${attendanceData.subject}</p>
        <p style="margin: 5px 0; color: #666;"><strong>Class:</strong> ${attendanceData.class}-${attendanceData.section}</p>
        <p style="margin: 5px 0; color: #666;"><strong>Institution:</strong> ${attendanceData.institutionType === "college" ? "College" : "School"}</p>
    `;

    // Store attendance data for form submission
    window.currentQRAttendanceData = attendanceData;
}

// Handle student QR attendance form submission
document.addEventListener("DOMContentLoaded", function () {
    const qrForm = document.getElementById("studentQRAttendanceForm");
    if (qrForm) {
        qrForm.addEventListener("submit", function (e) {
            e.preventDefault();
            submitStudentQRAttendance();
        });
    }

    // Check for QR attendance on page load
    checkForQRAttendance();
});

async function submitStudentQRAttendance() {
    const rollNumber = document
        .getElementById("student-roll-number")
        .value.trim()
        .toUpperCase();
    const studentName = document
        .getElementById("student-name-confirm")
        .value.trim();
    const statusDiv = document.getElementById("qr-attendance-status");

    if (!rollNumber || !studentName) {
        statusDiv.innerHTML =
            '<p style="color: #ef4444;">Please fill in all fields.</p>';
        return;
    }

    if (!window.currentQRAttendanceData) {
        statusDiv.innerHTML =
            '<p style="color: #ef4444;">Invalid QR code data. Please scan a valid attendance QR code.</p>';
        return;
    }

    const attendanceData = window.currentQRAttendanceData;

    try {
        statusDiv.innerHTML =
            '<div class="loading"></div><p>Marking attendance...</p>';

        const response = await fetch("/mark-qr-attendance", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                userId: attendanceData.userId,
                date: attendanceData.date,
                period: attendanceData.period,
                subject: attendanceData.subject,
                rollNumber: rollNumber,
                studentName: studentName,
            }),
        });

        const result = await response.json();

        if (response.ok) {
            statusDiv.innerHTML = `
                <div style="background: #10b981; color: white; padding: 15px; border-radius: 8px;">
                    <h3 style="margin: 0 0 10px;">✅ Attendance Marked Successfully!</h3>
                    <p style="margin: 0;">Roll Number: ${rollNumber}</p>
                    <p style="margin: 5px 0 0;">Name: ${studentName}</p>
                    <p style="margin: 5px 0 0;">Date: ${attendanceData.date}</p>
                    <p style="margin: 5px 0 0;">Period: ${attendanceData.period} | Subject: ${attendanceData.subject}</p>
                </div>
            `;

            // Clear form
            document.getElementById("student-roll-number").value = "";
            document.getElementById("student-name-confirm").value = "";
        } else {
            statusDiv.innerHTML = `<p style="color: #ef4444;">${result.error || "Failed to mark attendance"}</p>`;
        }
    } catch (error) {
        console.error("Error marking attendance:", error);
        statusDiv.innerHTML =
            '<p style="color: #ef4444;">Network error. Please try again.</p>';
    }
}

// Mobile swipe gestures
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener(
    "touchstart",
    function (e) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    },
    { passive: true },
);

document.addEventListener(
    "touchend",
    function (e) {
        if (!touchStartX || !touchStartY) {
            return;
        }

        let touchEndX = e.changedTouches[0].clientX;
        let touchEndY = e.changedTouches[0].clientY;

        let diffX = touchStartX - touchEndX;
        let diffY = touchStartY - touchEndY;

        // Only process horizontal swipes
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 100) {
            // Swipe right (back gesture)
            if (diffX < 0 && Math.abs(diffX) > 100) {
                // Check if we're not on the main attendance page
                const attendancePage =
                    document.getElementById("attendance-page");
                const isOnAttendancePage =
                    !attendancePage.classList.contains("hidden");

                if (!isOnAttendancePage) {
                    goBackToAttendance();
                }
            }
        }

        touchStartX = 0;
        touchStartY = 0;
    },
    { passive: true },
);

// Implemented menu functions
async function showAttendanceDetails() {
    showDateSelectionScreen("absent");
}

async function showPresenteesDetails() {
    showDateSelectionScreen("present");
}

function showDateSelectionScreen(type) {
    hideAllScreens();
    document.getElementById("date-selection-screen").classList.remove("hidden");

    const title = document.querySelector("#date-selection-screen h2");
    title.textContent =
        type === "absent"
            ? "Select Date and Subject for Absentees"
            : "Select Date and Subject for Presentees";

    // Store the type for later use
    window.selectedAttendanceType = type;

    // Load available dates
    loadAvailableDates();

    // Clear subjects dropdown initially
    const subjectDropdown = document.getElementById("period-select");
    subjectDropdown.innerHTML =
        '<option value="" disabled selected>-- Select Subject --</option>';

    // Add event listener to date selection to load subjects
    const dateDropdown = document.getElementById("date-select");
    dateDropdown.addEventListener("change", function () {
        loadAvailableSubjectsForDate(this.value);
    });
}

async function loadAvailableDates() {
    try {
        if (!currentUserId) {
            alert("Please login first");
            return;
        }

        const response = await fetch(`/available-dates/${currentUserId}`);
        const result = await response.json();

        if (response.ok) {
            const dropdown = document.getElementById("date-select");
            dropdown.innerHTML =
                '<option value="" disabled selected>-- Select Date --</option>';

            if (result.dates && result.dates.length > 0) {
                result.dates.forEach((date) => {
                    const option = document.createElement("option");
                    option.value = date;
                    option.textContent = date;
                    dropdown.appendChild(option);
                });
            } else {
                dropdown.innerHTML +=
                    '<option value="" disabled>No attendance records found</option>';
            }
        } else {
            alert(
                "Failed to load available dates: " +
                    (result.error || "Unknown error"),
            );
        }
    } catch (error) {
        console.error("Error loading dates:", error);
        alert("Failed to load available dates");
    }
}

function loadAvailablePeriods() {
    const dropdown = document.getElementById("period-select");
    dropdown.innerHTML =
        '<option value="" disabled selected>-- Select Period --</option>';

    const numPeriods = userClassDetails.numPeriods || 1;
    for (let i = 1; i <= numPeriods; i++) {
        const option = document.createElement("option");
        option.value = i;
        option.textContent = `Period ${i}`;
        dropdown.appendChild(option);
    }
}

async function loadAvailableSubjectsForDate(selectedDate) {
    try {
        const response = await fetch(
            `/available-subjects/${currentUserId}/${selectedDate}`,
        );
        const result = await response.json();

        if (response.ok) {
            const dropdown = document.getElementById("period-select");
            dropdown.innerHTML =
                '<option value="" disabled selected>-- Select Subject --</option>';

            result.subjects.forEach((subject) => {
                const option = document.createElement("option");
                option.value = subject;
                option.textContent = subject;
                dropdown.appendChild(option);
            });
        } else {
            console.error("Failed to load available subjects");
        }
    } catch (error) {
        console.error("Error loading subjects:", error);
    }
}

async function loadSelectedDateAttendance() {
    const selectedDate = document.getElementById("date-select").value;
    const selectedSubject = document.getElementById("period-select").value;

    if (!selectedDate) {
        alert("Please select a date");
        return;
    }

    if (!selectedSubject) {
        alert("Please select a subject");
        return;
    }

    const type = window.selectedAttendanceType;

    try {
        const response = await fetch(
            `/attendance-details-by-subject/${currentUserId}/${selectedDate}/${selectedSubject}`,
        );
        const result = await response.json();

        if (response.ok) {
            if (
                result.attendanceData.length === 0 ||
                result.attendanceData.every((record) => !record.status)
            ) {
                displayNoAttendanceMessage(selectedDate);
            } else {
                displayAttendanceDetailsBySubject(
                    result.attendanceData,
                    type,
                    selectedDate,
                    selectedSubject,
                );
            }
        } else {
            alert("Failed to load attendance details");
        }
    } catch (error) {
        console.error("Error loading attendance details:", error);
        alert("Failed to load attendance details");
    }
}

function displayAttendanceDetails(attendanceData, filterStatus, date, period) {
    hideAllScreens();
    document.getElementById("absentees-screen").classList.remove("hidden");

    const title = document.querySelector("#absentees-screen h2");
    title.textContent =
        filterStatus === "absent" ? "Absentees List" : "Presentees List";

    const absenteesList = document.getElementById("absentees-list");

    // Filter students by status
    const filteredStudents = attendanceData.filter(
        (record) =>
            record.status === filterStatus ||
            (record.status === null && filterStatus === "absent"),
    );

    if (filteredStudents.length === 0) {
        absenteesList.innerHTML = `<h3 style="color: white;">ALL ARE ${filterStatus === "absent" ? "PRESENT" : "ABSENT"}</h3>`;
    } else if (filteredStudents.length === attendanceData.length) {
        absenteesList.innerHTML = `<h3 style="color: white;">ALL ARE ${filterStatus.toUpperCase()}</h3>`;
    } else {
        const color = filterStatus === "absent" ? "#ff6b6b" : "#00ff47";
        let html = `<h3 style="color: white;">${filterStatus === "absent" ? "Absentees" : "Presentees"} on ${date} - Period ${period}:</h3>`;

        html += `<table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                    <thead>
                        <tr style="background: ${color};">
                            <th style="border: 1px solid white; color: white; padding: 10px; text-align: left;">Roll Number</th>
                            <th style="border: 1px solid white; color: white; padding: 10px; text-align: left;">Name</th>
                            <th style="border: 1px solid white; color: white; padding: 10px; text-align: left;">Subject</th>
                        </tr>
                    </thead>
                    <tbody>`;

        filteredStudents.forEach((student) => {
            html += `<tr style="background: rgba(255, 255, 255, 0.1);">
                        <td style="border: 1px solid ${color}; color: ${color}; padding: 8px;">${student.rollNumber}</td>
                        <td style="border: 1px solid ${color}; color: ${color}; padding: 8px;">${student.name}</td>
                        <td style="border: 1px solid ${color}; color: ${color}; padding: 8px;">${student.subject || "N/A"}</td>
                     </tr>`;
        });

        html += "</tbody></table>";
        absenteesList.innerHTML = html;
    }
}

function displayNoAttendanceMessage(date) {
    hideAllScreens();
    document.getElementById("absentees-screen").classList.remove("hidden");

    const title = document.querySelector("#absentees-screen h2");
    title.textContent = "No Attendance Found";

    const absenteesList = document.getElementById("absentees-list");
    absenteesList.innerHTML = `<h3 style="color: white;">No attendance is marked on ${date}</h3>`;
}

function displayAttendanceDetailsBySubject(
    attendanceData,
    filterStatus,
    date,
    subject,
) {
    hideAllScreens();
    document.getElementById("absentees-screen").classList.remove("hidden");

    const title = document.querySelector("#absentees-screen h2");
    title.textContent = `ATTENDANCE ON ${date}`;

    const absenteesList = document.getElementById("absentees-list");

    // Group attendance data by student and period, filtering by status
    const studentData = {};
    attendanceData.forEach((record) => {
        if (record.status === filterStatus) {
            // Only include records with the specific status we're looking for
            if (!studentData[record.rollNumber]) {
                studentData[record.rollNumber] = {
                    rollNumber: record.rollNumber,
                    name: record.name,
                    periods: [],
                };
            }
            if (record.period) {
                studentData[record.rollNumber].periods.push(record.period);
            }
        }
    });

    const filteredStudents = Object.values(studentData);

    if (filteredStudents.length === 0) {
        absenteesList.innerHTML = `<h3 style="color: white;">ALL ARE ${filterStatus === "absent" ? "PRESENT" : "ABSENT"}</h3>`;
    } else {
        const color = filterStatus === "absent" ? "#ff6b6b" : "#00ff47";
        let html = `<h3 style="color: white;">${filterStatus === "absent" ? "ABSENTEES" : "PRESENTEES"} OF ${subject}:</h3>`;

        html += `<table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                    <thead>
                        <tr style="background: ${color};">
                            <th style="border: 1px solid white; color: white; padding: 10px; text-align: left;">Roll Number</th>
                            <th style="border: 1px solid white; color: white; padding: 10px; text-align: left;">Name</th>
                            <th style="border: 1px solid white; color: white; padding: 10px; text-align: left;">Period Numbers</th>
                        </tr>
                    </thead>
                    <tbody>`;

        filteredStudents.forEach((student) => {
            const periodsText =
                student.periods.length > 0
                    ? student.periods
                          .sort((a, b) => a - b)
                          .map((p) => `${p}${getOrdinalSuffix(p)}`)
                          .join(", ") + " periods"
                    : "N/A";

            html += `<tr style="background: rgba(255, 255, 255, 0.1);">
                        <td style="border: 1px solid ${color}; color: ${color}; padding: 8px;">${student.rollNumber}</td>
                        <td style="border: 1px solid ${color}; color: ${color}; padding: 8px;">${student.name}</td>
                        <td style="border: 1px solid ${color}; color: ${color}; padding: 8px;">${periodsText}</td>
                     </tr>`;
        });

        html += "</tbody></table>";
        absenteesList.innerHTML = html;
    }

    // Hide proceed button when viewing attendance details (not saving)
    const proceedButton = document.querySelector(
        '#absentees-screen button[onclick="proceedToSaveAttendance()"]',
    );
    if (proceedButton) {
        proceedButton.style.display = "none";
    }
}

function getOrdinalSuffix(num) {
    const j = num % 10;
    const k = num % 100;
    if (j == 1 && k != 11) return "st";
    if (j == 2 && k != 12) return "nd";
    if (j == 3 && k != 13) return "rd";
    return "th";
}

function showStudentAttendance() {
    hideAllScreens();
    document
        .getElementById("student-selection-screen")
        .classList.remove("hidden");

    // Populate student dropdown
    const dropdown = document.getElementById("student-select");
    dropdown.innerHTML =
        '<option value="" disabled selected>-- Select Student --</option>';

    studentsData.forEach((student) => {
        const option = document.createElement("option");
        option.value = student.rollNumber;
        option.textContent = `${student.rollNumber} - ${student.name}`;
        dropdown.appendChild(option);
    });
}

function showMonthlyRecord() {
    hideAllScreens();
    document
        .getElementById("monthly-record-selection-screen")
        .classList.remove("hidden");

    // Populate year dropdown with current and previous years
    const yearSelect = document.getElementById("year-select");
    yearSelect.innerHTML =
        '<option value="" disabled selected>-- Select Year --</option>';

    const currentYear = new Date().getFullYear();
    for (let year = currentYear; year >= currentYear - 5; year--) {
        const option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
    }
}

function displayStudentAttendance(attendanceData, rollNumber) {
    hideAllScreens();
    document
        .getElementById("attendance-details-screen")
        .classList.remove("hidden");

    const title = document.querySelector("#attendance-details-screen h2");
    const studentName = attendanceData[0] ? attendanceData[0].name : "Unknown";
    title.textContent = `ATTENDANCE OF ${studentName} (${rollNumber})`;

    const headerElement = document.getElementById("attendance-dates-header");
    headerElement.textContent = "PRESENT/ABSENT";

    const tbody = document.getElementById("attendance-details-body");
    tbody.innerHTML = "";

    // Group by date and subject
    const attendanceByDate = {};
    attendanceData.forEach((record) => {
        if (record.date && record.status) {
            if (!attendanceByDate[record.date]) {
                attendanceByDate[record.date] = {};
            }
            if (!attendanceByDate[record.date][record.subject]) {
                attendanceByDate[record.date][record.subject] = [];
            }
            attendanceByDate[record.date][record.subject].push({
                period: record.period || 1,
                status: record.status || "not marked",
            });
        }
    });

    const sortedDates = Object.keys(attendanceByDate).sort();

    sortedDates.forEach((date, dateIndex) => {
        const subjects = Object.keys(attendanceByDate[date]);
        let isFirstSubjectForDate = true;

        subjects.forEach((subject) => {
            const periods = attendanceByDate[date][subject];
            periods.sort((a, b) => a.period - b.period);

            periods.forEach((periodData, periodIndex) => {
                const row = document.createElement("tr");

                let dateCell = "";
                if (isFirstSubjectForDate && periodIndex === 0) {
                    // Calculate total periods for this date across all subjects
                    const totalPeriodsForDate = Object.values(
                        attendanceByDate[date],
                    ).reduce(
                        (sum, subjectPeriods) => sum + subjectPeriods.length,
                        0,
                    );
                    dateCell = `<td rowspan="${totalPeriodsForDate}" style="vertical-align: middle; font-weight: bold;">${date}</td>`;
                    isFirstSubjectForDate = false;
                }

                const status =
                    periodData.status === "present"
                        ? "P"
                        : periodData.status === "absent"
                          ? "A"
                          : "--not marked--";

                const periodInfo = `${periodData.period}${getOrdinalSuffix(periodData.period)} period (${subject})`;

                row.innerHTML = `
                    ${dateCell}
                    <td>${periodInfo}</td>
                    <td>${status}</td>
                `;
                tbody.appendChild(row);
            });
        });
    });

    if (sortedDates.length === 0) {
        const row = document.createElement("tr");
        row.innerHTML =
            '<td colspan="3" style="text-align: center;">No attendance records found</td>';
        tbody.appendChild(row);
    }
}

function editClassDetails() {
    showClassDetails();
}

function addNewStudent() {
    const name = prompt("Enter student name:");
    if (!name) return;

    const rollNumber = prompt("Enter roll number:");
    if (!rollNumber) return;

    fetch("/add-student", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            userId: currentUserId,
            name: name,
            rollNumber: rollNumber,
        }),
    })
        .then((response) => response.json())
        .then((result) => {
            if (result.success) {
                alert("Student added successfully!");
                loadClassDetails();
            } else {
                alert(result.error || "Failed to add student");
            }
        })
        .catch((error) => {
            console.error("Error:", error);
            alert("Failed to add student");
        });
}

async function showProfile() {
    try {
        if (!currentUserId) {
            alert("Please login first");
            return;
        }

        const response = await fetch(`/profile/${currentUserId}`);
        const result = await response.json();

        if (response.ok) {
            displayProfile(result.userDetails);
        } else {
            alert(
                "Failed to load profile: " + (result.error || "Unknown error"),
            );
        }
    } catch (error) {
        console.error("Error loading profile:", error);
        alert("Failed to load profile");
    }
}

function displayProfile(userDetails) {
    hideAllScreens();
    document.getElementById("profile-screen").classList.remove("hidden");

    let subjectsDisplay = "Not set";
    if (userDetails.subjects) {
        try {
            // Handle both JSON array and comma-separated string formats
            let subjects;
            if (typeof userDetails.subjects === "string") {
                try {
                    subjects = JSON.parse(userDetails.subjects);
                } catch (e) {
                    subjects = userDetails.subjects
                        .split(",")
                        .map((s) => s.trim())
                        .filter((s) => s);
                }
            } else if (Array.isArray(userDetails.subjects)) {
                subjects = userDetails.subjects;
            } else {
                subjects = [];
            }
            subjectsDisplay =
                subjects.length > 0 ? subjects.join(", ") : "Not set";
        } catch (e) {
            console.error("Error parsing subjects in profile:", e);
            subjectsDisplay = "Not set";
        }
    }

    const tbody = document.getElementById("profile-body");
    tbody.innerHTML = `
        <tr><td><strong>Name:</strong></td><td id="profile-name">${userDetails.name || ""}</td></tr>
        <tr><td><strong>Email:</strong></td><td style="color: #ccc;">${userDetails.email || ""} (Not Editable)</td></tr>
        <tr><td><strong>Phone:</strong></td><td id="profile-phone">${userDetails.phone || ""}</td></tr>
        <tr><td><strong>Institution Type:</strong></td><td>${userDetails.institutionType || ""}</td></tr>
        ${
            userDetails.institutionType === "college"
                ? `<tr><td><strong>College:</strong></td><td id="profile-college">${userDetails.college || ""}</td></tr>
            <tr><td><strong>Branch:</strong></td><td id="profile-branch">${userDetails.branch || ""}</td></tr>
            <tr><td><strong>Year:</strong></td><td id="profile-year">${userDetails.year || ""}</td></tr>
            <tr><td><strong>Section:</strong></td><td id="profile-section">${userDetails.section || ""}</td></tr>
            <tr><td><strong>Role:</strong></td><td id="profile-role">${userDetails.role || ""}</td></tr>`
                : `<tr><td><strong>School:</strong></td><td id="profile-school">${userDetails.school || ""}</td></tr>
            <tr><td><strong>Class:</strong></td><td id="profile-class">${userDetails.class || ""}</td></tr>
            <tr><td><strong>Section:</strong></td><td id="profile-section">${userDetails.section || ""}</td></tr>`
        }
        <tr><td><strong>Number of Students:</strong></td><td id="profile-num-students">${userDetails.numStudents || 0}</td></tr>
        <tr><td><strong>Number of Periods:</strong></td><td id="profile-num-periods">${userDetails.numPeriods || 0}</td></tr>
        <tr><td><strong>Starting Roll Number:</strong></td><td id="profile-start-roll">${userDetails.startRoll || ""}</td></tr>
        <tr><td><strong>Subjects:</strong></td><td id="profile-subjects">${subjectsDisplay}</td></tr>
    `;

    // Store subjects for editing
    window.currentProfileSubjects = userDetails.subjects || [];
}

function editProfile() {
    const editableFields = [
        "profile-name",
        "profile-phone",
        "profile-num-students",
        "profile-start-roll",
        "profile-num-periods",
        "profile-subjects",
        "profile-college",
        "profile-branch",
        "profile-section",
        "profile-year",
        "profile-role",
    ];
    if (currentInstitutionType === "college") {
        editableFields.push(
            "profile-college",
            "profile-branch",
            "profile-section",
            "profile-year",
            "profile-role",
        );
    } else {
        editableFields.push(
            "profile-school",
            "profile-section",
            "profile-class",
        );
    }

    editableFields.forEach((fieldId) => {
        const element = document.getElementById(fieldId);
        if (element) {
            const currentValue = element.textContent.trim();

            // Handle dropdown fields
            if (fieldId === "profile-year") {
                element.innerHTML = `
                    <select class="edit-input" style="background: rgba(255, 255, 255, 0.8); color: black; padding: 8px; border-radius: 5px; border: none; width: 100%;">
                        <option value="1" ${currentValue === "1" ? "selected" : ""}>1st Year</option>
                        <option value="2" ${currentValue === "2" ? "selected" : ""}>2nd Year</option>
                        <option value="3" ${currentValue === "3" ? "selected" : ""}>3rd Year</option>
                        <option value="4" ${currentValue === "4" ? "selected" : ""}>4th Year</option>
                    </select>`;
            } else if (fieldId === "profile-role") {
                element.innerHTML = `
                    <select class="edit-input" style="background: rgba(255, 255, 255, 0.8); color: black; padding: 8px; border-radius: 5px; border: none; width: 100%;">
                        <option value="CR" ${currentValue === "CR" ? "selected" : ""}>Class Representative(CR)</option>
                        <option value="LR" ${currentValue === "LR" ? "selected" : ""}>Ladies Representative(LR)</option>
                        <option value="teacher" ${currentValue === "teacher" ? "selected" : ""}>Class Teacher</option>
                    </select>`;
            } else if (fieldId === "profile-class") {
                element.innerHTML = `
                    <select class="edit-input" style="background: rgba(255, 255, 255, 0.8); color: black; padding: 8px; border-radius: 5px; border: none; width: 100%;">
                        <option value="1" ${currentValue === "1" ? "selected" : ""}>1st Class</option>
                        <option value="2" ${currentValue === "2" ? "selected" : ""}>2nd Class</option>
                        <option value="3" ${currentValue === "3" ? "selected" : ""}>3rd Class</option>
                        <option value="4" ${currentValue === "4" ? "selected" : ""}>4th Class</option>
                        <option value="5" ${currentValue === "5" ? "selected" : ""}>5th Class</option>
                        <option value="6" ${currentValue === "6" ? "selected" : ""}>6th Class</option>
                        <option value="7" ${currentValue === "7" ? "selected" : ""}>7th Class</option>
                        <option value="8" ${currentValue === "8" ? "selected" : ""}>8th Class</option>
                        <option value="9" ${currentValue === "9" ? "selected" : ""}>9th Class</option>
                        <option value="10" ${currentValue === "10" ? "selected" : ""}>10th Class</option>
                    </select>`;
            } else if (fieldId === "profile-subjects") {
                const subjects = window.currentProfileSubjects || [];
                const subjectsText = subjects.join(", ");
                element.innerHTML = `
                    <div>
                        <input type="text" class="edit-input" value="${subjectsText}" placeholder="Enter subjects separated by commas" style="background: rgba(255, 255, 255, 0.8); color: black; padding: 8px; border-radius: 5px; border: none; width: 100%; margin-bottom: 5px;">
                        <small style="color: #ccc;">Separate subjects with commas (e.g., Math, Science, English)</small>
                    </div>`;
            } else {
                element.innerHTML = `<input type="text" class="edit-input" value="${currentValue}" style="background: rgba(255, 255, 255, 0.8); color: black; padding: 8px; border-radius: 5px; border: none; width: 100%;">`;
            }
        }
    });

    document.getElementById("save-profile").classList.remove("hidden");
    document.querySelector('button[onclick="editProfile()"]').style.display =
        "none";
}

function saveProfile() {
    const updatedData = {};

    const nameInput = document.querySelector("#profile-name input");
    const phoneInput = document.querySelector("#profile-phone input");
    const numStudentsInput = document.querySelector(
        "#profile-num-students input",
    );
    const startRollInput = document.querySelector("#profile-start-roll input");
    const numPeriodsInput = document.querySelector(
        "#profile-num-periods input",
    );
    const subjectsInput = document.querySelector("#profile-subjects input");

    if (nameInput) updatedData.name = nameInput.value;
    if (phoneInput) updatedData.phone = phoneInput.value;
    if (numStudentsInput)
        updatedData.numStudents = parseInt(numStudentsInput.value);
    if (startRollInput) updatedData.startRoll = startRollInput.value;
    if (numPeriodsInput)
        updatedData.numPeriods = parseInt(numPeriodsInput.value);
    if (subjectsInput) {
        const subjectsText = subjectsInput.value.trim();
        if (subjectsText) {
            updatedData.subjects = subjectsText
                .split(",")
                .map((s) => s.trim())
                .filter((s) => s);
        } else {
            updatedData.subjects = [];
        }
    }

    if (currentInstitutionType === "college") {
        const collegeInput = document.querySelector("#profile-college input");
        const branchInput = document.querySelector("#profile-branch input");
        const sectionInput = document.querySelector(
            "#profile-section input, #profile-section select",
        );
        const yearInput = document.querySelector("#profile-year select");
        const roleInput = document.querySelector("#profile-role select");

        if (collegeInput) updatedData.college = collegeInput.value;
        if (branchInput) updatedData.branch = branchInput.value;
        if (sectionInput) updatedData.section = sectionInput.value;
        if (yearInput) updatedData.year = yearInput.value;
        if (roleInput) updatedData.role = roleInput.value;
    } else {
        const schoolInput = document.querySelector("#profile-school input");
        const sectionInput = document.querySelector(
            "#profile-section input, #profile-section select",
        );
        const classInput = document.querySelector("#profile-class select");

        if (schoolInput) updatedData.school = schoolInput.value;
        if (sectionInput) updatedData.section = sectionInput.value;
        if (classInput) updatedData.class = classInput.value;
    }

    fetch("/update-profile", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            userId: currentUserId,
            ...updatedData,
        }),
    })
        .then((response) => response.json())
        .then((result) => {
            if (result.success) {
                alert("Profile updated successfully!");
                document.getElementById("save-profile").classList.add("hidden");
                document.querySelector(
                    'button[onclick="editProfile()"]',
                ).style.display = "inline-block";
                showProfile();
            } else {
                alert(result.error || "Failed to update profile");
            }
        })
        .catch((error) => {
            console.error("Error:", error);
            alert("Failed to update profile");
        });
}

function uploadStudentFile() {
    const fileInput = document.getElementById("student-file");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please select a file first");
        return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
        const content = e.target.result;
        const lines = content.split("\n").filter((line) => line.trim());

        if (lines.length === 0) {
            alert("File is empty or invalid");
            return;
        }

        // Update number of students field
        document.getElementById("num-students").value = lines.length;

        // Generate manual entry fields
        const manualEntry = document.getElementById("manual-entry");
        let html = '<h3 style="color: white;">Student Names from File:</h3>';

        lines.forEach((name, index) => {
            html += `<input type="text" data-student="${index}" value="${name.trim()}" required style="width: 90%; padding: 10px; margin: 5px 0; border: none; border-radius: 25px; background: rgba(255, 255, 255, 0.2); color: white;">`;
        });

        manualEntry.innerHTML = html;
        alert("File uploaded successfully!");
    };

    reader.readAsText(file);
}

function loadStudentAttendance() {
    const selectedRoll = document.getElementById("student-select").value;
    if (!selectedRoll) {
        alert("Please select a student");
        return;
    }

    fetch(`/student-attendance/${currentUserId}/${selectedRoll}`)
        .then((response) => response.json())
        .then((result) => {
            if (result.attendanceData && result.attendanceData.length > 0) {
                displayStudentAttendance(result.attendanceData, selectedRoll);
            } else {
                alert("No attendance data found for this student");
            }
        })
        .catch((error) => {
            console.error("Error:", error);
            alert("Failed to load student attendance");
        });
}

async function loadMonthlyRecord() {
    const selectedMonth = document.getElementById("month-select").value;
    const selectedYear = document.getElementById("year-select").value;

    if (!selectedMonth || !selectedYear) {
        alert("Please select both month and year");
        return;
    }

    try {
        const response = await fetch(
            `/monthly-attendance/${currentUserId}/${selectedYear}/${selectedMonth}`,
        );
        const result = await response.json();

        if (response.ok) {
            displayMonthlyRecord(
                result.attendanceData,
                selectedMonth,
                selectedYear,
            );
        } else {
            alert("Failed to load monthly attendance data");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Failed to load monthly attendance data");
    }
}

function generateQRCode() {
    hideAllScreens();
    document.getElementById("qr-code-screen").classList.remove("hidden");

    // Load periods and subjects for selection
    loadQRPeriodSelection();
    loadQRSubjectSelection();
}

function loadQRPeriodSelection() {
    const periodsContainer = document.getElementById("qr-periods-selection");
    periodsContainer.innerHTML = "";

    const numPeriods = userClassDetails.numPeriods || 1;
    for (let i = 1; i <= numPeriods; i++) {
        const label = document.createElement("label");
        label.style.color = "black";
        label.style.fontWeight = "bold";
        label.innerHTML = `
            <input type="radio" name="qr-period" value="${i}" style="margin-right: 5px;"> Period ${i}
        `;
        periodsContainer.appendChild(label);
    }
}

function loadQRSubjectSelection() {
    const subjectSelect = document.getElementById("qr-subject-select");
    subjectSelect.innerHTML =
        '<option value="" disabled selected>-- Select Subject --</option>';

    if (userClassDetails.subjects) {
        try {
            let subjects;
            if (typeof userClassDetails.subjects === "string") {
                try {
                    subjects = JSON.parse(userClassDetails.subjects);
                } catch (e) {
                    subjects = userClassDetails.subjects
                        .split(",")
                        .map((s) => s.trim())
                        .filter((s) => s);
                }
            } else if (Array.isArray(userClassDetails.subjects)) {
                subjects = userClassDetails.subjects;
            } else {
                subjects = [];
            }

            subjects.forEach((subject) => {
                const option = document.createElement("option");
                option.value = subject;
                option.textContent = subject;
                subjectSelect.appendChild(option);
            });
        } catch (e) {
            console.error("Error loading subjects for QR:", e);
        }
    }
}

function generateAttendanceQR() {
    // Get selected period
    const selectedPeriod = document.querySelector(
        'input[name="qr-period"]:checked',
    );
    if (!selectedPeriod) {
        alert("Please select a period first");
        return;
    }

    // Get selected subject
    const selectedSubject = document.getElementById("qr-subject-select").value;
    if (!selectedSubject) {
        alert("Please select a subject first");
        return;
    }

    const today = new Date().toISOString().split("T")[0];
    const qrData = {
        userId: currentUserId,
        date: today,
        period: parseInt(selectedPeriod.value),
        subject: selectedSubject,
        type: "attendance",
        institutionType: userClassDetails.institutionType,
        class:
            userClassDetails.institutionType === "college"
                ? userClassDetails.branch
                : userClassDetails.class,
        section: userClassDetails.section,
    };

    // Create URL that students will visit when they scan the QR code
    const currentUrl = window.location.origin + window.location.pathname;
    const attendanceUrl = `${currentUrl}#qr-attendance?data=${encodeURIComponent(JSON.stringify(qrData))}`;

    const qrCodeDisplay = document.getElementById("qr-code-display");

    // Generate QR code URL using QR server API
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(attendanceUrl)}`;

    qrCodeDisplay.innerHTML = `
        <div style="background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-align: center;">
            <img src="${qrCodeUrl}" alt="QR Code for Attendance" style="width: 250px; height: 250px; border: 2px solid #ddd; border-radius: 8px;" />
            <h3 style="color: #333; margin: 15px 0 5px;">Attendance QR Code</h3>
            <p style="margin: 5px 0; font-size: 14px; color: #666;">Date: ${today}</p>
            <p style="margin: 5px 0; font-size: 14px; color: #666;">Period: ${selectedPeriod.value} | Subject: ${selectedSubject}</p>
            <p style="margin: 5px 0; font-size: 14px; color: #666;">
                Class: ${userClassDetails.institutionType === "college" ? userClassDetails.branch : userClassDetails.class}-${userClassDetails.section}
            </p>
            <div style="background: #f0f8ff; padding: 10px; border-radius: 5px; margin-top: 10px;">
                <p style="font-size: 12px; color: #333; margin: 0;">
                    <strong>Instructions for Students:</strong><br>
                    1. Open your camera app or QR scanner<br>
                    2. Point camera at this QR code<br>
                    3. Tap the notification/link that appears<br>
                    4. Enter your roll number and name to mark attendance<br>
                    5. You will see a confirmation message when attendance is marked
                </p>
            </div>
            <div style="background: #e8f5e8; padding: 10px; border-radius: 5px; margin-top: 10px;">
                <p style="font-size: 11px; color: #333; margin: 0;">
                    <strong>Direct Link:</strong><br>
                    <a href="${attendanceUrl}" target="_blank" style="color: #0066cc; word-break: break-all;">
                        ${attendanceUrl.length > 50 ? attendanceUrl.substring(0, 50) + "..." : attendanceUrl}
                    </a>
                </p>
            </div>
        </div>
    `;

    alert("QR Code generated! Students can now scan to mark attendance.");
}

async function processBulkImport() {
    const fileInput = document.getElementById("bulk-import-file");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please select a file first");
        return;
    }

    const fileName = file.name.toLowerCase();
    if (
        !fileName.endsWith(".csv") &&
        !fileName.endsWith(".xlsx") &&
        !fileName.endsWith(".xls")
    ) {
        alert("Please select a CSV or Excel file");
        return;
    }

    try {
        let students = [];

        if (fileName.endsWith(".csv")) {
            const text = await file.text();
            students = parseCSV(text);
        } else {
            alert("Excel files are not supported yet. Please use CSV format.");
            return;
        }

        if (students.length === 0) {
            alert("No valid data found in file");
            return;
        }

        displayImportPreview(students);
    } catch (error) {
        console.error("Error processing file:", error);
        alert("Error processing file: " + error.message);
    }
}

function parseCSV(text) {
    const lines = text.split("\n");
    const students = [];

    if (lines.length < 2) {
        throw new Error(
            "File must have at least a header row and one data row",
        );
    }

    // Parse header to find column indices
    const header = lines[0]
        .split(",")
        .map((h) => h.trim().toLowerCase().replace(/"/g, ""));
    const rollIndex = header.findIndex((h) => h.includes("roll"));
    const nameIndex = header.findIndex((h) => h.includes("name"));

    if (rollIndex === -1 || nameIndex === -1) {
        throw new Error("File must contain 'Roll Number' and 'Name' columns");
    }

    // Parse data rows
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const values = line.split(",").map((v) => v.trim().replace(/"/g, ""));

        if (values.length > Math.max(rollIndex, nameIndex)) {
            const rollNumber = values[rollIndex];
            const name = values[nameIndex];

            if (rollNumber && name) {
                students.push({ rollNumber, name });
            }
        }
    }

    return students;
}

function displayImportPreview(students) {
    const previewDiv = document.getElementById("import-preview");
    const contentDiv = document.getElementById("import-preview-content");

    let html = `<h4 style="color: white; margin: 0 0 10px;">Found ${students.length} students:</h4>`;
    html += `<div style="max-height: 200px; overflow-y: auto;">`;

    students.slice(0, 20).forEach((student, index) => {
        html += `
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px; padding: 5px; background: rgba(255, 255, 255, 0.05); border-radius: 4px;">
                <span style="color: white;">${student.rollNumber}</span>
                <span style="color: white;">${student.name}</span>
            </div>
        `;
    });

    if (students.length > 20) {
        html += `<p style="color: #ccc; text-align: center; margin: 10px 0;">... and ${students.length - 20} more students</p>`;
    }

    html += `</div>`;
    contentDiv.innerHTML = html;
    previewDiv.style.display = "block";

    // Store students for confirmation
    window.pendingImportStudents = students;
}

async function confirmBulkImport() {
    if (!window.pendingImportStudents) {
        alert("No students to import");
        return;
    }

    try {
        const response = await fetch("/bulk-import-students", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                userId: currentUserId,
                students: window.pendingImportStudents,
            }),
        });

        const result = await response.json();

        if (response.ok) {
            const resultsDiv = document.getElementById("import-results");
            const resultsContent = document.getElementById(
                "import-results-content",
            );

            let html = `
                <div style="background: #4CAF50; color: white; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                    <h3 style="margin: 0 0 10px;">✅ Import Successful!</h3>
                    <p style="margin: 0;">Successfully imported ${result.imported} students</p>
                </div>
            `;

            if (result.duplicates > 0) {
                html += `
                    <div style="background: #ff9800; color: white; padding: 15px; border-radius: 8px;">
                        <h3 style="margin: 0 0 10px;">⚠️ Duplicates Found</h3>
                        <p style="margin: 0 0 10px;">${result.duplicates} students were skipped (already exist):</p>
                        <div style="max-height: 100px; overflow-y: auto; background: rgba(0,0,0,0.2); padding: 8px; border-radius: 4px;">
                            ${result.duplicatesList.map((dup) => `<div>${dup.rollNumber} - ${dup.name}</div>`).join("")}
                        </div>
                    </div>
                `;
            }

            resultsContent.innerHTML = html;
            resultsDiv.style.display = "block";
            document.getElementById("import-preview").style.display = "none";

            // Clear stored data
            window.pendingImportStudents = null;
            document.getElementById("bulk-import-file").value = "";
        } else {
            let errorMessage = result.error || "Failed to import students";
            if (result.details) {
                errorMessage += "\n\nDetails:\n" + result.details.join("\n");
            }
            alert(errorMessage);
        }
    } catch (error) {
        console.error("Error importing students:", error);
        alert("Failed to import students. Please try again.");
    }
}

function cancelBulkImport() {
    document.getElementById("import-preview").style.display = "none";
    document.getElementById("import-results").style.display = "none";
    window.pendingImportStudents = null;
    document.getElementById("bulk-import-file").value = "";
}

function displayMonthlyRecord(attendanceData, month, year) {
    hideAllScreens();
    document
        .getElementById("monthly-record-display-screen")
        .classList.remove("hidden");

    const monthNames = [
        "",
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];

    const title = document.getElementById("monthly-record-title");
    const branchSection =
        userClassDetails.institutionType === "college"
            ? `${userClassDetails.branch || "Branch"}-${userClassDetails.section || "Section"}`
            : `${userClassDetails.class || "Class"}-${userClassDetails.section || "Section"}`;

    title.textContent = `${monthNames[parseInt(month)]} attendance of ${branchSection}`;

    // Get unique dates and sort them
    const dates = [
        ...new Set(attendanceData.map((record) => record.date)),
    ].sort();

    // Create table header
    const thead = document.getElementById("monthly-record-head");
    let headerHTML = `
        <tr>
            <th style="background: rgba(255, 255, 255, 0.3); color: white; padding: 8px; border: 1px solid white; font-size: 20px; min-width: 120px;">Roll Number</th>
            <th style="background: rgba(255, 255, 255, 0.3); color: white; padding: 8px; border: 1px solid white; font-size: 20px; min-width: 150px;">Name</th>
    `;

    dates.forEach((date) => {
        const dayOfMonth = new Date(date).getDate();
        headerHTML += `<th style="background: rgba(255, 255, 255, 0.3); color: white; padding: 4px; border: 1px solid white; font-size: 2opx; min-width: 30px; text-align: center;">${dayOfMonth}</th>`;
    });

    headerHTML += "</tr>";
    thead.innerHTML = headerHTML;

    // Group attendance data by student and date
    const studentAttendance = {};

    // Initialize with all students
    studentsData.forEach((student) => {
        studentAttendance[student.rollNumber] = {
            name: student.name,
            dailyStatus: {},
        };
    });

    // Process attendance data
    attendanceData.forEach((record) => {
        if (!studentAttendance[record.rollNumber]) {
            studentAttendance[record.rollNumber] = {
                name: record.name,
                dailyStatus: {},
            };
        }

        if (!studentAttendance[record.rollNumber].dailyStatus[record.date]) {
            studentAttendance[record.rollNumber].dailyStatus[record.date] = {
                present: 0,
                total: 0,
            };
        }

        if (record.status === "present") {
            studentAttendance[record.rollNumber].dailyStatus[record.date]
                .present++;
        }
        studentAttendance[record.rollNumber].dailyStatus[record.date].total++;
    });

    // Create table body
    const tbody = document.getElementById("monthly-record-body");
    let bodyHTML = "";

    Object.keys(studentAttendance).forEach((rollNumber) => {
        const student = studentAttendance[rollNumber];
        bodyHTML += `
            <tr>
                <td style="background: rgba(255, 255, 255, 0.1); color: white; padding: 6px; border: 1px solid rgba(255, 255, 255, 0.3); font-size: 18px; font-weight: bold;">${rollNumber}</td>
                <td style="background: rgba(255, 255, 255, 0.1); color: white; padding: 6px; border: 1px solid rgba(255, 255, 255, 0.3); font-size: 20px;">${student.name}</td>
        `;

        dates.forEach((date) => {
            const dayData = student.dailyStatus[date];
            let cellContent = "--";
            let cellStyle =
                "background: rgba(255, 255, 255, 0.1); color: white; padding: 4px; border: 1px solid rgba(255, 255, 255, 0.3); text-align: center; font-size: 20px; min-width: 30px;";

            if (dayData && dayData.total > 0) {
                // Student is present if they attended at least half of the periods
                const isPresent =
                    dayData.present >= Math.ceil(dayData.total / 2);
                if (isPresent) {
                    cellContent = "P";
                    cellStyle =
                        "background: #4CAF50; color: white; padding: 5px; border: 1px solid rgba(255, 255, 255, 0.3); text-align: center; font-weight: bold; font-size: 15px; min-width: 30px;";
                } else {
                    cellContent = "A";
                    cellStyle =
                        "background: #ff6b6b; color: white; padding: 5px; border: 1px solid rgba(255, 255, 255, 0.3); text-align: center; font-weight: bold; font-size: 15px; min-width: 30px;";
                }
            }

            bodyHTML += `<td style="${cellStyle}">${cellContent}</td>`;
        });

        bodyHTML += "</tr>";
    });

    tbody.innerHTML = bodyHTML;
}
