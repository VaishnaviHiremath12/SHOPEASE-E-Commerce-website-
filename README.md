# Shopease - E-Commerce Website

Shopease is a modern, fully functional e-commerce platform featuring a sleek frontend and a robust FastAPI backend. It provides a seamless shopping experience for users and a comprehensive dashboard for administrators.

## 🚀 Features

- **User Authentication**: Secure login and registration.
- **Product Catalog**: Dynamic product listings with category and subcategory filtering.
- **Shopping Cart**: Real-time cart management and stock level tracking.
- **Admin Dashboard**: Manage products, categories, and view analytics.
- **Responsive Design**: Optimized for both desktop and mobile devices.
- **Invoice Generation**: Downloadable PDF invoices for orders.

## 🛠️ Technology Stack

- **Frontend**: React.js, Tailwind CSS, Vite
- **Backend**: FastAPI (Python), uvicorn
- **Database**: SQLite (SQLAlchemy ORM)
- **Styling**: Vanilla CSS & Tailwind CSS

## 🏁 Getting Started

Follow these steps to run the project locally.

### 1. Backend Setup
```bash
cd Backend
# Activate virtual environment (Windows)
venv\Scripts\activate
# Install dependencies (if not already installed)
pip install -r requirements.txt
# Run the server
uvicorn main:app --reload
```

### 2. Frontend Setup
```bash
cd frontend
# Install dependencies
npm install
# Run the development server
npm run dev
```

## 📂 Project Structure
- `/frontend`: React application using Vite.
- `/Backend`: FastAPI application with SQLite database.

## 📄 License
This project is open-source and available for educational purposes.
