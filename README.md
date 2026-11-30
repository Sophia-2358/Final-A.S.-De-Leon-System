# A.S. De Leon Glass and Aluminum Fabrication Order Management and Payroll System

Glass and Aluminum Fabrication System for A.S. De Leon.

## Requirements

- Node.js 18+
- MySQL 8 
- A Gmail account with an **App Password** (required for Sign up OTP)

## Setup

### 0. For git clone repo (not first time)
```
cd C:\Users\user_folder_mo\Documents
git clone <repo-url> (name_ng_new_folder_mo_for_cloning) no previous na names ng folder yung  katapusan lang
```

### 1. Import the database

```bash
mysql -u root -p < database/schema.sql (use if wala pang database/schema.sql na file sa iyong device)
```

This creates the `asdeleon` database with all tables and demo data.  
Demo employee credentials:
- Username: `jane.doe` — Password: `**********` (has PIN set)
- Username: `juan.delacruz` — Password: `***************************mahal_ka`

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` and fill in:

| Key | Description |
|---|---|
| `DB_PASSWORD` | Your MySQL root password (leave empty if none) |
| `SESSION_SECRET` | Any long random string |
| `EMAIL_USER` | Your Gmail address |
| `EMAIL_PASS` | Your Gmail **App Password** (not your login password) |

**Getting a Gmail App Password:**
1. Go to your Google Account → Security → 2-Step Verification (must be enabled)
2. Search for "App passwords" → create one for "Mail"
3. Paste the 16-character password into `EMAIL_PASS`

> Sign up will fail without a valid `EMAIL_USER` and `EMAIL_PASS`.

### 3. Install dependencies and run

**Terminal 1 — Backend:**
```bash
cd backend
npm install
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Terminal 3 - frontend naman if hindi sa backend need ng .env na file TT_TT HUHUHU AYAW KO NA:**
```powershell
copy "C:\Users\user_folder\Documents\folder_name\backend\.env" "C:\Users\folder\Documents\folder_ng_nag-clone\backend\.env"
or 
Copy-Item .\backend\.env.example .\backend\.env
```

Open **http://localhost:#####** in your browser.

## Project Structure

```
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/         (mailer, otp)
│   ├── db.js
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── employee/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── VerifyOtp.jsx
│   │   │   └── Welcome.jsx
│   │   └── styles/
│   ├── index.html
│   └── vite.config.js
├── database/
│   └── schema.sql
└── .gitignore
```

## How-to's in POSTMAN (CRUD method for employee only):
```
Steps:
1. I-login as owner, naurt employee

POST http://localhost:5000/api/auth/login
Body:
      {
            "identifier": "<username>",
            "password": "<owner password>"
      }

2. CRUD ng Employee

Get all	GET	      http://localhost:5000/api/employee (no body needed)
Get Jane	GET	      http://localhost:5000/api/employee/1 (no body needed)
Get Juan    GET         ''''''''''''''''''''''''''''''''''/2 (no body needed)
Create	POST      	http://localhost:5000/api/employee
            {
                "full_name": "Jane Dela Cruz",
                "username": "jane.delacruz",
                "employee_code": "ADL-0001",
                "position": "Welder",
                "email": null,
                "status": "active"
            }


Update	PUT	      http://localhost:5000/api/employee/1
Delete	DELETE	http://localhost:5000/api/employee/1

Reminder! POST/PUT body needed... naka-raw at JSON(derulo) or JSON(nion rings)
```
