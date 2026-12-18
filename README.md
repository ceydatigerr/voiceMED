# VoiceMED

VoiceMED is a full-stack, AI-powered, voice-controlled medical assistant platform designed to streamline clinical communication and healthcare workflows. It combines voice-first interaction with role-based dashboards so medical staff and patients can access the information and tools they need through a single interface.

## Key Features

- **Voice-Controlled Interaction:** Hands-free voice command support for interacting with the assistant and navigating workflows.
- **Role-Based Dashboards:** Dedicated views tailored for **doctors**, **patients**, **nurses**, and **assistants**.
- **Dual Persistence:** Supports both **Firebase** and **SQLite** for data storage and synchronization.
- **Smartwatch Companion:** Includes a simulated smartwatch extension to model wearable healthcare interactions alongside the main web app.

## Project Structure

```text
voiceMED/
├── public/          # Static assets
├── src/             # Frontend application source code
├── index.html       # Entry HTML file
├── server.ts        # Backend server
├── vite.config.ts   # Vite build and dev configuration
├── tsconfig.json    # TypeScript configuration
└── .env.example     # Example environment variables
