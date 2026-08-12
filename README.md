# Krishi-Setu

## Overview

Krishi-Setu is an AI-powered agriculture platform designed to provide farmers with useful digital tools and agricultural assistance through a unified web application.

The project combines a full-stack web application with a separate AI/LLM service. The main application provides features such as agricultural chat, crop management, weather information, mandi information, marketplace functionality, government schemes, calendar tools, authentication, and voice-related functionality.

The project was developed as a team project. My primary contribution focused on the frontend and backend development, application features, API integration, and integration with the AI service. The LLM/AI component was developed by my teammate Rishi.

---

## Key Features

- Farmer-focused dashboard
- AI-assisted agricultural chat
- Crop management
- Weather information
- Mandi/market price related functionality
- Agricultural marketplace
- Government scheme information
- Scheme eligibility and details
- Crop calendar
- User authentication
- Conversation management
- Image upload functionality
- Voice-related functionality
- Responsive frontend interface
- Separate AI/LLM service
- Backend REST API architecture
- Database integration using Prisma
- Multiple AI provider integration in the backend

---

## Project Architecture

Krishi-Setu is organized into two major applications:

### 1. AI-Saathi

`ai-saathi` is the main full-stack web application.

It contains:

- React frontend
- TypeScript
- Vite
- Node.js
- Express
- REST API routes
- Controllers
- Authentication middleware
- Prisma database layer
- AI provider integration
- Weather services
- Mandi services
- Marketplace services
- Voice services

### 2. LLM Agri Bot

`LLM_Agri_Bot` is the separate Python-based AI/LLM service.

It contains:

- Flask application
- LLM service
- Prompt management
- Conversation memory
- Speech-to-text service
- Text-to-speech service
- Chat routes
- Web interface
- Deployment configuration

---

## Technologies Used

### Frontend

- React
- TypeScript
- Vite
- HTML5
- CSS3
- JavaScript

### Backend

- Node.js
- Express.js
- TypeScript
- REST APIs
- Prisma

### Database

- Prisma ORM
- Local development database configuration

### AI / LLM Service

- Python
- Flask
- Groq SDK
- LLM service architecture
- Prompt management
- Conversation memory
- Speech-to-text
- Text-to-speech

### Tools and Deployment

- Git
- GitHub
- Docker
- Gunicorn
- Render configuration
- npm
- pip

---

## Main Application Features

### Agricultural Chat

The application provides a chat interface through which users can interact with the agricultural assistance system.

The frontend contains a dedicated chat interface, while the backend provides chat and conversation APIs.

### Crop Management

Users can manage crop-related information through the crop management interface.

The backend contains dedicated crop controllers and routes for handling crop-related operations.

### Weather

The application provides a dedicated weather interface and backend weather service for agricultural use cases.

### Mandi

The application contains a mandi/market information section with dedicated frontend components, services, controllers, and routes.

### Marketplace

The marketplace section provides a dedicated interface and backend service for agriculture-related marketplace functionality.

### Government Schemes

The application contains government scheme information along with scheme details and eligibility-related interfaces.

### Authentication

The backend contains authentication routes, controllers, and middleware for handling user authentication and protected functionality.

### Voice Functionality

The project includes frontend and backend components related to voice functionality, including a dedicated voice service.

---

## AI / LLM Component

The AI component is maintained as a separate Python service under:

```text
LLM_Agri_Bot/
```

The service contains dedicated modules for:

- LLM interaction
- Prompt management
- Conversation memory
- Speech-to-text
- Text-to-speech
- Chat routes

The main `ai-saathi` application also contains an AI provider layer with provider implementations and system prompts.

---

## Project Structure

```text
krishi-setu/
│
├── .gitignore
│
├── ai-saathi/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── data/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   │
│   ├── server/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── services/
│   │       └── ai/
│   │
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   │
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── LLM_Agri_Bot/
    ├── app/
    │   ├── routes/
    │   ├── services/
    │   ├── static/
    │   └── templates/
    │
    ├── requirements.txt
    ├── pyproject.toml
    ├── Dockerfile
    ├── gunicorn.conf.py
    ├── render.yaml
    └── run.py
```

---

## Important Environment Variables

The project uses environment configuration files for secrets and service configuration.

Actual `.env` files are intentionally excluded from the repository.

Use the provided `.env.example` files as templates:

```text
ai-saathi/.env.example
LLM_Agri_Bot/.env.example
```

Copy the appropriate example file to `.env` and add your own local configuration values.

Never commit real API keys, passwords, tokens, or other secrets to GitHub.

---

## How to Run

The project contains two separate applications, so each application needs to be configured and started separately.

### Run AI-Saathi

Open a terminal inside:

```text
ai-saathi/
```

Install the Node.js dependencies:

```bash
npm install
```

Configure the required environment variables using:

```text
.env.example
```

Then start the application using the scripts available in `package.json`.

For development, the project can be started using the configured development command, such as:

```bash
npm run dev
```

The exact available commands can be checked using:

```bash
npm run
```

### Run LLM Agri Bot

Open a separate terminal inside:

```text
LLM_Agri_Bot/
```

Create and activate a Python virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables using:

```text
.env.example
```

Then run the application using the project's Flask entry point:

```bash
python run.py
```

---

## Development Notes

This repository intentionally excludes:

- `.env` files
- API keys and secrets
- `node_modules`
- Python virtual environments
- Python cache files
- Local development databases
- Build artifacts
- Git history from the original project folders

These files are excluded through the root `.gitignore`.

---

## My Contribution

### Sujal Sonawane

My primary contribution to Krishi-Setu focused on:

- Frontend development
- React component development
- UI implementation
- Backend development
- Express API implementation
- Controllers and routes
- Authentication-related integration
- Database integration
- API service integration
- Crop-related functionality
- Weather-related functionality
- Mandi-related functionality
- Marketplace-related functionality
- Government scheme functionality
- Voice feature integration
- Integration of the main application with the AI service

The project was developed as a team project, and the LLM-specific component was handled by my teammate Rishi.

---

## Team AI/LLM Contribution

### Rishi

Rishi worked on the project's dedicated LLM/AI component.

The AI service includes functionality related to:

- LLM interaction
- Prompt management
- Conversation memory
- Speech-to-text
- Text-to-speech
- AI chat service

The main application integrates with the AI functionality as part of the overall Krishi-Setu system.

---

## Learning Outcomes

Through this project, I gained practical experience in:

- Building a full-stack web application
- React and TypeScript development
- Node.js and Express backend development
- Designing REST APIs
- Organizing controllers and routes
- Authentication and middleware
- Database integration using Prisma
- Frontend-to-backend API communication
- Managing application state
- Building reusable React components
- Integrating external services
- Working with AI/LLM services
- Team-based software development
- Separating frontend, backend, and AI service responsibilities
- Environment variable and secret management
- Git and GitHub project management
- Structuring a larger software project

---

## Future Improvements

Potential improvements include:

- Production database deployment
- More robust authentication and authorization
- Improved AI response evaluation
- Better conversation history management
- More agricultural datasets
- Real-time mandi data integration
- Advanced crop recommendations
- More comprehensive regional language support
- Improved voice interaction
- Mobile application
- Automated testing
- CI/CD pipeline
- Cloud deployment of all services
- Better monitoring and logging
- Improved accessibility and responsive design

---

## Disclaimer

Krishi-Setu is an educational/team project created for learning and development purposes.

Agricultural information provided by the application should be verified with appropriate agricultural experts or official sources before making important farming decisions.

---

## Author

**Sujal Sonawane**

Electronics & Telecommunication Engineering Student

### GitHub

https://github.com/sujal-sonawane

### LinkedIn

https://www.linkedin.com/in/sujal-sonawane-bb5bb3320/

---

## License

This project is created for educational and learning purposes.

The project contains separate components with their own dependency and licensing requirements. Refer to the respective project files and third-party package licenses when using or redistributing the software.
