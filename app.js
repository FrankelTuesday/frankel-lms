const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const session = require("express-session");

const app = express();

// ================= MIDDLEWARE =================
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: "atotec_secret_key",
    resave: false,
    saveUninitialized: true
}));

// ================= DATABASE =================
mongoose.connect("mongodb://127.0.0.1:27017/atotec")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// ================= MODELS =================
const User = mongoose.model("User", {
    name: String,
    email: String,
    password: String,
    role: String
});

const Course = mongoose.model("Course", {
    title: String,
    description: String,
    category: String,
    video: String
});

const Result = mongoose.model("Result", {
    email: String,
    quizId: String,
    selected: String,
    score: Number
});

// ================= AUTH =================
function requireLogin(req, res, next) {
    if (!req.session.user) return res.redirect("/login");
    next();
}

// ================= LAYOUT =================
function layout(title, content) {
return `
<!DOCTYPE html>
<html>
<head>
<title>${title}</title>

<style>
:root {
    --bg: #f4f6f9;
    --card: #fff;
    --text: #111;
    --primary: #b8860b;
}

body.dark {
    --bg: #0f172a;
    --card: #1e293b;
    --text: #fff;
    --primary: #fbbf24;
}

body {
    margin:0;
    font-family:Arial;
    background:var(--bg);
    color:var(--text);
}

.sidebar {
    width:220px;
    height:100vh;
    background:var(--primary);
    position:fixed;
    padding-top:20px;
}

.sidebar h3 {
    text-align:center;
    color:white;
}

.sidebar a {
    display:block;
    color:white;
    padding:12px;
    text-decoration:none;
}

.sidebar a:hover {
    background:rgba(0,0,0,0.2);
}

.main {
    margin-left:220px;
    padding:20px;
}

.card {
    background:var(--card);
    padding:15px;
    margin:10px 0;
    border-radius:10px;
}

button {
    background:var(--primary);
    color:white;
    padding:10px;
    border:none;
    border-radius:5px;
}

.toggle {
    position:fixed;
    right:20px;
    top:15px;
    background:white;
    padding:6px 10px;
    cursor:pointer;
    border-radius:5px;
}

.footer {
    margin-top:40px;
    padding:20px;
    background:var(--card);
    border-radius:10px;
}

.footer-grid {
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(200px,1fr));
    gap:20px;
}

.footer a {
    color:var(--primary);
    text-decoration:none;
    display:block;
}

.footer small {
    display:block;
    text-align:center;
    opacity:0.6;
    margin-top:10px;
}

iframe {
    width:100%;
    border-radius:10px;
}

@media (max-width:768px) {
    .sidebar {
        width:100%;
        height:auto;
        position:relative;
    }
    .main {
        margin-left:0;
    }
}
</style>
</head>

<body>

<div class="toggle" onclick="document.body.classList.toggle('dark')">🌙</div>

<div class="sidebar">
    <h3>🎨 ATOTEC ARTS</h3>
    <a href="/student">Dashboard</a>
    <a href="/student/courses">Courses</a>
    <a href="/student/videos">Videos</a>
    <a href="/student/certificate">Certificate</a>
    <a href="/leaderboard">Leaderboard</a>
    <a href="/parent">Parent</a>
    <a href="/logout">Logout</a>
</div>

<div class="main">
    <h2>${title}</h2>
    ${content}

    <div class="footer">
        <div class="footer-grid">

            <div>
                <h3>📍 Contact</h3>
                <p>Email: aotec@aol.com</p>
                <p>Phone: +267 72641954</p>
            </div>

            <div>
                <h3>🌐 Social</h3>
                <a href="https://facebook.com/theo.gontswe" target="_blank">Facebook</a>
                <a href="https://wa.me/26772641954" target="_blank">WhatsApp</a>
                <a href="https://www.youtube.com/@frankel_tuesday" target="_blank">YouTube</a>
                <a href="https://tiktok.com/@theo.gontswe" target="_blank">TikTok</a>
            </div>

            <div>
                <h3>📍 Location</h3>
                <iframe height="150"
                    src="https://www.google.com/maps/embed?pb=!1m18..."
                    allowfullscreen>
                </iframe>
            </div>

        </div>

        <hr>

        <small>© ${new Date().getFullYear()} ATOTEC SCHOOL OF ARTS. All Rights Reserved.</small>
    </div>

</div>

</body>
</html>
`;
}

// ================= ROUTES =================
app.get("/", (req, res) => {
    res.send(layout("Home", `<div class="card">Welcome to ATOTEC SCHOOL OF ARTS 🎨</div>`));
});

// REGISTER
app.get("/register", (req, res) => {
    res.send(layout("Register", `
        <div class="card">
        <form method="POST">
            <input name="name" placeholder="Name"><br><br>
            <input name="email" placeholder="Email"><br><br>
            <input name="password" type="password" placeholder="Password"><br><br>

            <select name="role">
                <option value="student">Student</option>
                <option value="parent">Parent</option>
                <option value="admin">Admin</option>
            </select>

            <button>Register</button>
        </form>
        </div>
    `));
});

app.post("/register", async (req, res) => {
    const hashed = await bcrypt.hash(req.body.password, 10);

    await User.create({
        name: req.body.name,
        email: req.body.email,
        password: hashed,
        role: req.body.role
    });

    res.redirect("/login");
});

// LOGIN
app.get("/login", (req, res) => {
    res.send(layout("Login", `
        <div class="card">
        <form method="POST">
            <input name="email" placeholder="Email"><br><br>
            <input name="password" type="password" placeholder="Password"><br><br>
            <button>Login</button>
        </form>
        </div>
    `));
});

app.post("/login", async (req, res) => {
    const user = await User.findOne({ email: req.body.email });

    if (!user) return res.send("User not found");

    const match = await bcrypt.compare(req.body.password, user.password);
    if (!match) return res.send("Wrong password");

    req.session.user = user;

    if (user.role === "student") return res.redirect("/student");
    if (user.role === "parent") return res.redirect("/parent");
    if (user.role === "admin") return res.redirect("/admin");
});

// STUDENT DASHBOARD
app.get("/student", requireLogin, async (req, res) => {
    const results = await Result.find({ email: req.session.user.email });
    const score = results.reduce((s, r) => s + r.score, 0);

    res.send(layout("Student Dashboard", `
        <div class="card">
            Welcome ${req.session.user.name}<br>
            Total Score: ${score}
        </div>
    `));
});

// COURSES
app.get("/student/courses", requireLogin, async (req, res) => {
    const courses = await Course.find();

    let html = courses.map(c => `
        <div class="card">
            <b>${c.title}</b><br>${c.description}
        </div>
    `).join("");

    res.send(layout("Courses", html));
});

// VIDEOS
app.get("/student/videos", requireLogin, async (req, res) => {
    const courses = await Course.find();

    let html = courses.map(c => `
        <div class="card">
            <h3>${c.title}</h3>
            <iframe height="200"
            src="${c.video || "https://www.youtube.com/embed/dQw4w9WgXcQ"}"
            allowfullscreen></iframe>
        </div>
    `).join("");

    res.send(layout("Videos", html));
});

// CERTIFICATE
app.get("/student/certificate", requireLogin, async (req, res) => {
    const results = await Result.find({ email: req.session.user.email });
    const total = results.reduce((s, r) => s + r.score, 0);

    if (total < 5) {
        return res.send(layout("Certificate", `<div class="card">Not eligible yet</div>`));
    }

    res.send(layout("Certificate", `
        <div class="card">
            <h1>🎓 Certificate</h1>
            <h2>${req.session.user.name}</h2>
            <p>Total Score: ${total}</p>
        </div>
    `));
});

// PARENT
app.get("/parent", requireLogin, async (req, res) => {
    const students = await User.find({ role: "student" });

    let html = "";

    for (let s of students) {
        const results = await Result.find({ email: s.email });
        const score = results.reduce((sum, r) => sum + r.score, 0);

        html += `<div class="card">${s.name} - ${score}</div>`;
    }

    res.send(layout("Parent Dashboard", html));
});

// LEADERBOARD
app.get("/leaderboard", async (req, res) => {
    const users = await User.find({ role: "student" });

    let board = [];

    for (let u of users) {
        const results = await Result.find({ email: u.email });
        const score = results.reduce((s, r) => s + r.score, 0);
        board.push({ name: u.name, score });
    }

    board.sort((a, b) => b.score - a.score);

    let html = board.map((b, i) =>
        `<div class="card">#${i + 1} ${b.name} - ${b.score}</div>`
    ).join("");

    res.send(layout("Leaderboard", html));
});

// LOGOUT
app.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/");
});

// START SERVER
app.listen(3000, () => console.log("ATOTEC running on http://localhost:3000"));