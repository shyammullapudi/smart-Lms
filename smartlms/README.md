# 🎓 SmartLMS – AI-Powered Learning Management System
### Parul University | Full Stack Web Development – Final Year Project

---

## 📁 Project Structure

```
smartlms/
├── backend/                  ← Node.js + Express + MongoDB
│   ├── models/
│   │   ├── User.js
│   │   ├── Course.js
│   │   ├── Enrollment.js
│   │   ├── Quiz.js
│   │   └── QuizAttempt.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── enrollmentRoutes.js
│   │   ├── quizRoutes.js
│   │   ├── adminRoutes.js
│   │   └── aiRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── server.js             ← Main entry point
│   ├── .env                  ← Environment variables
│   └── package.json
│
└── frontend/                 ← React.js
    ├── public/
    │   └── index.html
    └── src/
        ├── api/
        │   └── api.js        ← Axios config
        ├── context/
        │   └── AuthContext.js ← Login state
        ├── components/
        │   └── Sidebar.js
        ├── pages/
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── Dashboard.js
        │   ├── CoursesPage.js
        │   ├── QuizPage.js
        │   └── AdminPage.js
        ├── App.js
        ├── index.js
        ├── index.css
        └── package.json
```

---

## ⚙️ How to Run in VS Code

### STEP 1 — Install Required Software

Make sure you have these installed:
- [Node.js](https://nodejs.org) (version 16 or above)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community)
- [VS Code](https://code.visualstudio.com)

---

### STEP 2 — Open Project in VS Code

1. Extract the project zip
2. Open VS Code
3. Click **File → Open Folder** → select the `smartlms` folder

---

### STEP 3 — Run the Backend

Open a **New Terminal** in VS Code (`Ctrl + `` ` ```)

```bash
cd backend
npm install
node server.js
```

You should see:
```
✅ MongoDB Connected Successfully
🚀 SmartLMS Server running on http://localhost:5000
```

> ⚠️ Make sure MongoDB is running before this step.
> On Windows: search "MongoDB" in Services and Start it.

---

### STEP 4 — Run the Frontend

Open a **Second Terminal** in VS Code (click the + icon in terminal)

```bash
cd frontend
npm install
npm start
```

Browser will open: **http://localhost:3000**

---

## 🔑 How to Use the App

### Register
1. Go to http://localhost:3000/register
2. Fill your name, email, password
3. Choose role: **student**, **trainer**, or **admin**
4. Click Create Account

### Login
1. Go to http://localhost:3000/login
2. Enter your email and password

### Features by Role
| Feature             | Student | Trainer | Admin |
|---------------------|---------|---------|-------|
| View Dashboard      | ✅      | ✅      | ✅    |
| Browse Courses      | ✅      | ✅      | ✅    |
| Enroll in Courses   | ✅      | ❌      | ❌    |
| Create Courses      | ❌      | ✅      | ✅    |
| Take Quizzes        | ✅      | ✅      | ✅    |
| AI Recommendations  | ✅      | ❌      | ❌    |
| Admin Panel         | ❌      | ❌      | ✅    |

---

## 🌐 API Endpoints Reference

| Method | Endpoint                        | Auth    | Description                  |
|--------|---------------------------------|---------|------------------------------|
| POST   | /api/auth/register              | No      | Register new user            |
| POST   | /api/auth/login                 | No      | Login and get JWT token      |
| GET    | /api/courses                    | No      | Get all courses              |
| POST   | /api/courses                    | trainer | Create new course            |
| POST   | /api/enroll/:courseId           | student | Enroll in a course           |
| GET    | /api/enroll/my-courses          | Yes     | Get my enrolled courses      |
| PATCH  | /api/enroll/progress/:id        | Yes     | Update lesson progress       |
| POST   | /api/quizzes                    | trainer | Create quiz                  |
| GET    | /api/quizzes/:id                | Yes     | Get quiz questions           |
| POST   | /api/quizzes/:id/submit         | Yes     | Submit quiz answers          |
| GET    | /api/ai/recommendations         | student | Get AI learning insights     |
| GET    | /api/admin/stats                | admin   | Get platform stats           |
| GET    | /api/admin/users                | admin   | Get all users                |

---

## 🛠️ Tech Stack

| Layer     | Technology                |
|-----------|---------------------------|
| Frontend  | React.js, React Router    |
| Backend   | Node.js, Express.js       |
| Database  | MongoDB, Mongoose         |
| Auth      | JWT (JSON Web Tokens)     |
| Password  | bcryptjs (hashing)        |
| HTTP      | Axios                     |

---

## 📌 VS Code Tips

- Install extension: **Thunder Client** to test API endpoints directly in VS Code
- Install extension: **MongoDB for VS Code** to view your database
- Press `Ctrl + ~` to open terminal
- Use Split Terminal to run backend and frontend side by side
