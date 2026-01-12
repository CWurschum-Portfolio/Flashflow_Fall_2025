Team 3

This is the team repository for FlashFlow.

### Project Name
FlashFlow

### Project Description  
FlashFlow is a collaborative study platform that helps students create, share, and organize digital flashcards. The project is designed to support group learning through study sets, quizzes, and progress tracking. The goal is to make studying more interactive, efficient, and personalized for students working individually or in teams.  

## Team

Team details follow

### 495 Students 

Dominic Carrera, Lisa Gehrt

### 394 Students

Joshua Garrett

### 294 Students

Kenyon Melton, Christina Wurschum, Millicent Amoako

## Prerequisites

The following technologies are required to run this project:  

### Frontend  
- **React** (v18+)  
- **Next.js** (v13+)  
- **HTML5 / CSS3**  
- **JavaScript**  

### Backend  
- **Node.js** (v20+)  
- **Express.js** (v4+)  

### Database & Cloud  
- **Firebase Firestore** (NoSQL database)  
- **Firebase Authentication**  
- **Firebase Hosting**  

### Tools & Dependencies  
- **npm** (v9+) or **yarn** for package management  
- **Visual Studio Code** (recommended IDE)  
- **Git & GitHub** for version control  

## Set Up and Installation

Details on how to set up the project follow.

1. Clone the repository:  
https://github.com/FranklinUniversityCompSciPracticum/Fall_2025_Team3_Repo.git

Details on how to run the application for the first time follow.

In the /frontend directory, create a file named .env.local and copy and paste the following
code as is for the firebase config.

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```
In the /backend directory, create a file named serviceAccountKey.json and copy and paste the following code as is for the firebase key:

```
 {
  "type": "service_account",
  "project_id": "your_project_id",
  "private_key_id": "your_private_key_id",
  "private_key": "-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk@your_project.iam.gserviceaccount.com",
  "client_id": "your_client_id",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk@your_project.iam.gserviceaccount.com"
}
```

1. In the terminal, install packages and run the Project:
   To run the backend, run the following commands:
```powershell
cd backend
npm install
npm start
```
  To run the frontend:
Open a new terminal, and run the following commands:
```powershell
cd frontend
npm install
npm run dev
```


