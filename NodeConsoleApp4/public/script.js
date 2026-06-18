const API = "";


async function registerStudent() {

    const name =
        document.getElementById(
            "regName").value;

    const email =
        document.getElementById(
            "regEmail").value;

    const password =
        document.getElementById(
            "regPassword").value;

    const response =
        await fetch(
            `${API}/api/register`,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

    const data =
        await response.json();

    alert(data.message);
}


async function loginStudent() {

    const email =
        document.getElementById(
            "loginEmail").value;

    const password =
        document.getElementById(
            "loginPassword").value;

    const response =
        await fetch(
            `${API}/api/login`,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            });

    const data =
        await response.json();

    localStorage.setItem(
        "token",
        data.token
    );

    window.location =
        "dashboard.html";
}


async function loadCourses() {

    const response =
        await fetch("/api/courses");

    const courses =
        await response.json();

    const div =
        document.getElementById(
            "courses"
        );

    if (!div) return;

    courses.forEach(course => {

        div.innerHTML += `

        <div class="course">

            <h3>${course.code}</h3>

            <p>${course.name}</p>

            <button
            onclick="registerCourse(
            '${course._id}'
            )">

            Register

            </button>

        </div>

        `;
    });

    loadMyCourses();
}


async function registerCourse(id) {

    const token =
        localStorage.getItem(
            "token"
        );

    await fetch(
        "/api/register-course",
        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/json",

                "Authorization":
                    token
            },

            body: JSON.stringify({
                courseId: id
            })
        });

    alert(
        "Course Registered"
    );

    loadMyCourses();
}


async function loadCourses() {

    const response = await fetch("/api/courses");
    const courses = await response.json();

    const div = document.getElementById("courses");

    if (!div) return;

    // 🧹 IMPORTANT: clear old content first
    div.innerHTML = "";

    courses.forEach(course => {

        div.innerHTML += `
            <div class="course">
                <h3>${course.code}</h3>
                <p>${course.name}</p>

                <button onclick="registerCourse('${course._id}')">
                    Register
                </button>
            </div>
        `;
    });

    loadMyCourses();
}
async function addCourse() {

    const code = document.getElementById("courseCode").value;
    const name = document.getElementById("courseName").value;

    const token = localStorage.getItem("token");

    const response = await fetch("/api/add-course", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": token
        },
        body: JSON.stringify({ code, name })
    });

    const data = await response.json();

    alert(data.message);

    // refresh course list
    loadCourses();
}
if (document.getElementById("courses")) {
    loadCourses();
}
