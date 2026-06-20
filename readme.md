# 📱 Social Media App 💙🚀

> A full-stack social media application built as part of the **CodeAlpha Internship Program**.  
> Users can create posts, interact with others, search content, and build social connections in a real-time feed system.

---

## 🌟 About the Project

This project is a modern social media platform where users can share posts, like, comment, follow others, and search users/posts in a dynamic feed system.

---

## ✨ Key Features

### 🔐 Authentication System
- User registration & login system  
- Secure password hashing using bcrypt  
- JWT-based authentication  
- Protected API routes  

---

### 📝 Post System
- Create text and image-based posts  
- View all posts in global feed  
- Delete own posts  
- Timestamp for each post  
- Instant feed updates  

---

### ❤️ Like System
- Like and unlike posts  
- Real-time like counter updates  
- Prevent duplicate likes  

---

### 💬 Comment System
- Add comments on posts  
- View all comments  
- Delete own comments  

---

### 👥 Follow System
- Follow and unfollow users  
- View followers & following list  
- Social connection system  

---

### 🔍 Search Feature
- Search users and posts  
- Instant filtering results  
- Easy content discovery  

---

### 🖼️ Media Upload
- Upload images in posts using Multer  
- Secure file storage on server  
- Image preview in feed  

---

### 📱 UI / UX
- Responsive design for all devices  
- Clean and modern interface  
- Smooth user interactions  
- Dynamic feed updates  

---

## 🛠️ Tech Stack

### 🎨 Frontend
- HTML5 → Structure of application UI  
- CSS3 → Styling and responsive design  
- JavaScript → Handles API calls and dynamic updates  

---

### ⚙️ Backend
- Node.js → Server runtime environment  
- Express.js → REST API development  
- JWT → Authentication system  
- bcrypt.js → Password encryption  
- Multer → File upload handling  

---

### 🗄️ Database
- MongoDB → Stores users, posts, comments, and relationships  
- Mongoose → Schema modeling and database operations  

---

## 📂 Project Structure

```
social-media-app/
│
├── client/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── server.js
│
├── package.json
├── package-lock.json
└── .gitignore
```

---

## 🚀 Setup Guide

### 1️⃣ Clone Repository
git clone https://github.com/Harshitha19-git/social-media-app.git  
cd social-media-app  

---

### 2️⃣ Install Dependencies
npm install  

---

## 3️⃣ Environment Setup

Create a `.env` file in the root directory:

```env
PORT=5000

MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/socialmedia

JWT_SECRET=your_secret_key
```

### 4️⃣ Start Backend
node server/server.js  

Backend runs at:
http://localhost:5000  

---

### 5️⃣ Run Frontend
Open `client/index.html` using Live Server  

Frontend runs at:
http://127.0.0.1:5500  

---

## 📌 Project Highlights  
- 🔍 Search functionality included  
- 🔐 Secure authentication system  
- 📱 Fully responsive UI  
- 🧠 Full-stack architecture  
- 🚀 Internship-ready project  

---

## 👨‍💻 Developer
Made by **Harshitha Chepuri** 💙  
As part of **CodeAlpha Full Stack Internship Program** 🚀  

---

## ⭐ Support
⭐ Drop a star if you liked this project!