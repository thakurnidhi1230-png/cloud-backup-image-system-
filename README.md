# Cloud Photos Backup

A full-stack, production-ready clone of Google Photos, providing secure image cloud backups, modern UI, dark mode, tag-based searching, and a responsive masonry grid layout.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, React Router, Axios, Lucide React (Icons).
- **Backend**: Node.js, Express.js, JWT Authentication, bcrypt.
- **Database**: MongoDB (Mongoose ORM).
- **Storage**: Cloudinary (Direct secure front-end upload with back-end signature generation).

---

## 🛠 Prerequisites

Ensure you have **Node.js** (v16+) installed. You will also need:
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster URL.
- A [Cloudinary](https://cloudinary.com/) account (Cloud Name, API Key, API Secret).

---

## 🚀 Setup Instructions

### 1. Backend Setup

1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on the example:
   ```bash
   cp .env.example .env
   ```
   **Populate the `.env` file** with your credentials:
   - `PORT`: (default `5000`)
   - `MONGO_URI`: Your MongoDB connection string.
   - `JWT_SECRET`: A secure random string for JWT.
   - `CLOUDINARY_CLOUD_NAME`: Your Cloudinary Cloud Name.
   - `CLOUDINARY_API_KEY`: Your Cloudinary API Key.
   - `CLOUDINARY_API_SECRET`: Your Cloudinary API Secret.

4. Start the development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup

1. Open a separate terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on the example:
   ```bash
   cp .env.example .env
   ```
   **Populate the `.env` file** with your endpoints and public keys:
   - `VITE_API_URL`: `http://localhost:5000/api`
   - `VITE_CLOUDINARY_CLOUD_NAME`: Your Cloudinary Cloud Name.
   - `VITE_CLOUDINARY_API_KEY`: Your Cloudinary API Key.

4. Start the frontend VITE dev server:
   ```bash
   npm run dev
   ```

5. Open your browser to `http://localhost:5173` to see the app!

---

## 💡 Features Implemented

- **Authentication**: JWT-based Signup/Login flows with encrypted passwords via bcrypt.
- **Architecture**: Separated frontend and backend layers with protected routes in React and protected Express middlewares.
- **Image Upload System**: Uses a highly secure *Signed Upload* flow. The backend generates a temporary cryptographic signature, and the React frontend uploads the image directly to Cloudinary using this signature.
- **Gallery UI**: A CSS Masonry grid that gracefully adapts to screen size, equipped with smooth transitions and hover overlays.
- **Robust State**: Global React Context API handling user sessions.
- **Bonus Features included**:
  - Dark Mode (toggled and saved to `localStorage`)
  - Full-text Tag searching
  - Download image implementation
  - Smooth loaders and optimistic UI updates
