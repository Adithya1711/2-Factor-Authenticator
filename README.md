# 2 Factor Authenticator App

A secure, 100% client-side 2-Factor Authentication (2FA) application built with modern web technologies. This application allows you to manage your Time-based One-Time Passwords (TOTP) securely in your browser without ever sending your sensitive data to a server.

## ✨ Features

- **100% Client-Side:** Your vault and secrets are never sent over the network. All operations, including encryption and TOTP generation, happen locally in your browser.
- **Strong Encryption:** The vault is secured using the Web Crypto API with AES-GCM encryption and PBKDF2 for key derivation from your master password.
- **Secure Vault Management:**
  - Create a new encrypted vault.
  - Import an existing vault from an encrypted backup file.
  - Export your vault for backup or migration.
- **Full Secret & Folder Management:**
  - Add new 2FA secrets with a user-friendly, multi-step verification process.
  - View and copy auto-refreshing 6-digit TOTP codes.
  - Store and manage backup codes for each secret.
  - Organize secrets with folders.
  - Move secrets between folders or to the root using an intelligent dialog.
  - Securely delete secrets you no longer need.
- **Intuitive & Customizable UI:**
  - A clean, responsive interface built with ShadCN UI and Tailwind CSS.
  - Folder navigation with breadcrumbs.
  - Visual countdown indicator for each TOTP code.
  - "Copy to clipboard" functionality for ease of use.
  - Theme switcher with Light, Dark, and System modes.
- **Privacy-Focused:** The vault is cleared from memory whenever you navigate away from the secure vault area, ensuring no sensitive data is left behind.

## 🛠️ Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **UI Library:** [React](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
- **Component Library:** [ShadCN UI](https://ui.shadcn.com/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Cryptography:** Native Browser [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)

## 🔐 Security Model

The security of this application is paramount and relies on a few core principles:

1.  **Zero Server Interaction:** Your secrets and master password are never transmitted to any server.
2.  **Master Password:** Your chosen master password is used to derive an encryption key via PBKDF2. This key is held in memory only while you are using the vault and is **never stored**.
3.  **Client-Side Encryption:** When you export your vault, the entire dataset is encrypted with AES-GCM using the derived key before being saved to a file on your local machine.
4.  **Ephemeral State:** The decrypted vault only exists in the application's memory (React Context). When you navigate back to the home page or close the tab, this state is cleared, ensuring maximum security.

## 🚀 Getting Started

To run the application locally, follow these steps:

1.  **Clone the repository:**

    ```bash
    git clone <repository-url>
    cd <repository-directory>
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

The application will be available at `http://localhost:9002`.
