# 🚀 LinkSnap - Full Stack URL Shortener

A modern full-stack URL shortening application built using the MERN stack. LinkSnap allows users to convert long URLs into short, shareable links, generate QR codes, and monitor link analytics through a clean and responsive dashboard.

---

## 📸 Preview

> Add screenshots here after deployment.

- Home Dashboard
- URL Shortening Form
- Analytics Table
- QR Code Generation

---

## ✨ Features

- 🔗 Shorten long URLs instantly
- ✍️ Custom short alias support
- ⚡ Automatic short code generation
- 📱 QR Code generation for every shortened URL
- 📊 Click analytics dashboard
- 📈 Total click tracking
- 📅 Creation date tracking
- 📋 Copy-to-clipboard functionality
- 🌐 Open shortened URL directly
- 📱 Fully responsive UI
- ⚠️ Client-side and server-side validation
- 🚀 RESTful API architecture

---

## 🛠 Tech Stack

### Frontend

- React.js
- Axios
- CSS3
- QRCode.react

### Backend

- Node.js
- Express.js

### Database

- MongoDB Atlas
- Mongoose

### Tools

- Git
- GitHub
- Postman
- VS Code

---

## 📂 Project Structure

```
LinkSnap/
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── config/
│   ├── server.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
```

### 2. Navigate into the project

```bash
cd YOUR_REPOSITORY
```

---

## Backend Setup

Install dependencies

```bash
cd backend
npm install
```

Create a `.env` file

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
BASE_URL=http://localhost:5000
```

Run backend

```bash
npm run dev
```

---

## Frontend Setup

Install dependencies

```bash
cd frontend
npm install
```

Run frontend

```bash
npm run dev
```

The application will start on

```
http://localhost:5173
```

---

## API Endpoints

### Shorten URL

```
POST /api/url/shorten
```

Request

```json
{
  "originalUrl":"https://example.com",
  "customAlias":"optional"
}
```

---

### Redirect

```
GET /:shortCode
```

Redirects the user to the original URL and increments the click counter.

---

### Analytics

```
GET /api/url/analytics
```

Returns all shortened URLs with:

- Original URL
- Short URL
- Click Count
- Creation Date

---

## How It Works

1. User enters a long URL.
2. React sends the request using Axios.
3. Express validates the request.
4. MongoDB stores the URL.
5. A unique short code is generated.
6. The shortened URL is returned to the frontend.
7. Whenever the short URL is opened:
   - Click count increases.
   - User is redirected to the original URL.
8. Analytics dashboard displays all stored URLs.

---

## Future Improvements

- User Authentication (JWT)
- Custom domains
- Password protected URLs
- URL expiration
- Search and filtering
- Pagination
- Dark/Light mode
- Download analytics as CSV
- User accounts
- Rate limiting
- Docker support

---

## Learning Outcomes

This project helped me understand:

- REST API Development
- Express Middleware
- MongoDB & Mongoose
- Axios API Integration
- React Component Architecture
- State Management
- Error Handling
- QR Code Generation
- Responsive UI Design
- Git & GitHub Workflow

---

## Author

**Shivam Sharma**

GitHub:
https://github.com/shivamsharma89536-ops

LinkedIn:
https://www.linkedin.com/in/shivam-sharma-490906293

---

## License

This project is licensed under the MIT License.
