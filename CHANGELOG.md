# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.0] - 2024-08-10

### Added
- **Password Visibility Toggle**: Added an eye icon to the password fields in the "Import Vault" and "Export Vault" dialogs, allowing users to toggle password visibility to prevent typos.

### Changed
- **Static Site Export**: Converted the application to a fully static-exported Next.js project by adding `output: 'export'` to the configuration. This simplifies hosting and deployment as no Node.js server is required.

### Removed
- **AI Dependencies**: Removed Genkit and all related AI packages and files, as they are not needed for a client-side static application.

## [1.2.0] - 2024-08-09

### Added
- **Tutorial Page**: Added a new `/tutorial` page with an accordion-style guide to explain the application's core features to new users. A link to the tutorial is available on the home page.

## [1.1.0] - 2024-08-08

### Added
- **Keyboard Navigation**: Implemented the ability to navigate back out of a folder to the parent directory by pressing the "Backspace" key.

## [1.0.0] - 2024-08-07

### Changed
- **Simplified UI**: Removed the dedicated `/settings` page to create a more focused user experience.
- **Integrated Theme Toggle**: Replaced the "Settings" button in the vault header with a compact, icon-based theme toggle (Light/Dark/System) for easier access.

## [0.9.0] - 2024-08-06

### Added
- **Quick Export Button**: Added a `Download` icon button to the header on the vault page for quick access to the vault export functionality.

### Changed
- **Default Dark Theme**: The application's default theme is now set to "dark" for a consistent user experience on first load.

### Fixed
- **Client-Side Crypto Reliability**: Resolved multiple `Cannot read properties of undefined (reading 'importKey')` errors by refactoring the `crypto.ts` and `totp.ts` utilities. Added checks to ensure the Web Crypto API is only called on the client-side, preventing crashes during Next.js server-side rendering.
- **TypeScript Type Errors**: Corrected several TypeScript type mismatches (e.g., `ArrayBuffer` vs. `Uint8Array`) within the crypto utility file to ensure type safety and proper function execution.

## [0.8.0] - 2024-08-05

### Added
- **"Rename Folder" Option**: Added a "Rename" option to each folder's menu, allowing users to change a folder's name.
- **Intelligent Folder Merging**: When renaming a folder to a name that already exists, the app now provides an option to merge the contents. All secrets from the original folder are moved into the existing one, and the empty original folder is deleted.

### Fixed
- **Dependency Warnings**: Removed an unused package (`patch-package`) that was causing several `npm install` warnings about deprecated sub-dependencies.
- **Production Build**: Enabled the `standalone` output mode in the Next.js configuration to ensure `npm run build` and `npm start` work correctly in a production environment.

## [0.7.0] - 2024-08-05

### Added
- **Advanced Folder Management**: Added a menu to each folder card with two distinct options:
    - **"Remove Folder"**: Moves all secrets within the folder to the root of the vault before safely deleting the empty folder.
    - **"Delete Folder"**: Permanently deletes the folder and all secrets contained within it, after a confirmation.

### Fixed
- **Module Not Found**: Corrected a file path error for a button component that was causing build failures.

## [0.6.0] - 2024-08-04

### Added
- **"Move Secret" Dialog**: Added a "Move" option to each secret's menu, which opens a dialog to move the secret to a different folder or to the root of the vault.
- **In-Dialog Folder Creation**: The "Move Secret" dialog now includes a text input to create a new folder and move the secret into it in a single step.

### Changed
- **Secret Movement UX**: Replaced the previous drag-and-drop implementation with a more reliable and user-friendly "Move" dialog.
- **"Move" Dialog Intelligence**: The dialog now intelligently hides the secret's current location from the destination list. It also allows moving to an existing folder by typing its name.
- **Folder Creation Logic**: The "Add Folder" dialog now prevents the creation of folders with duplicate names (case-insensitive).

### Fixed
- **Mobile Viewport**: Corrected a layout issue on mobile devices where the app content would slightly exceed the screen height, causing unwanted scrolling.

## [0.5.0] - 2024-08-03

### Added
- **Folder Organization**: Implemented a folder system to allow users to organize their secrets. Users can create folders at the root of the vault.
- **Drag-and-Drop**: Added drag-and-drop functionality using `dnd-kit` to move secrets into folders and out of folders back to the main vault view.
- **Folder Navigation**: Users can now click on folders to navigate into them and view their contents.
- **Breadcrumb Navigation**: A breadcrumb trail (e.g., "Home / Work") has been added below the header to show the user's current location in the vault and allow for easy navigation back to parent folders.
- **Theme Selection**: Added a theme switcher in the settings page with "Light," "Dark," and "System" options.
- **Context-Aware "Add Secret"**: The "Add Secret" dialog now automatically places new secrets into the currently viewed folder.
- **"Move to Home" Drop Zone**: A dedicated drop zone with a "Home" icon appears when dragging a secret inside a folder, providing a clear target for moving secrets to the root of the vault.

### Changed
- **Vault Data Structure**: The `Vault` type in `src/app/vault/types.ts` has been updated to include a `folders` array to store folder information.
- **Vault Page UI**: The main vault page is now a dynamic view that displays secrets and folders based on the current navigation path. The "Add Folder" button is now only visible at the root level to prevent nested folders.

### Fixed
- **Secret Management in Folders**: Corrected an issue where secrets inside folders could not be edited or deleted.
- **Drag-and-Drop Boundaries**: Resolved a layout bug that caused secrets to be draggable infinitely off-screen.
- **Drop Zone UI**: Refined the "move to root" drop zone to be a single, clear icon-based target instead of an invisible border, improving usability and preventing accidental drops.
- **Next.js Rendering Error**: Fixed a server-side rendering error (`The keys of searchParams were accessed directly`) caused by incorrect prop spreading in the `SidebarProvider` component.

## [0.4.0] - 2024-08-02

### Added
- **Secret Management**: Implemented the core functionality to add, view, and manage 2FA secrets on the `/vault` page.
- **"Add Secret" Dialog**: Created a multi-step dialog (`AddSecretDialog`) for adding new secrets, including a verification step that displays the initial TOTP to ensure the secret key is valid before saving.
- **Secret Card UI**: Developed a `SecretCard` component to display each secret with its issuer name and the 6-digit TOTP code.
- **Auto-Refreshing TOTP**: The code on each `SecretCard` automatically regenerates every 30 seconds, consistent with authenticator app standards.
- **TOTP Countdown Indicator**: Added a `Progress` bar to each card to visually represent the time remaining for the current TOTP.
- **Copy-to-Clipboard**: Included a "Copy" button on each card for easily copying the current TOTP.
- **Secret Deletion**: Implemented a `DeleteSecretDialog` with a confirmation step to securely remove secrets.
- **Backup Code Management**: Added an `EditBackupCodesDialog` allowing users to view, add, or modify backup codes for each secret.
- **Settings Page**: Created a new protected `/settings` page to house application configuration options.
- **Data Export**: Added a "Data Management" section in settings, allowing users to securely export their encrypted vault.

### Changed
- **Vault Creation Flow**: Streamlined the new vault process by removing the password field. The password is now only requested during the export process, making setup quicker and more intuitive.
- **TOTP Generation Engine**: Replaced the `otplib` library with a custom, from-scratch TOTP generation engine using the native Web Crypto API for better control, accuracy, and reliability.
- **Vault Page UI**: The `/vault` page now displays secrets in a responsive grid of `SecretCard` components. An empty state prompts users to add their first secret. The page header is now consistent on all screen sizes and includes a link to settings.
- **State Management**: Centralized the "Add Secret" dialog's open/close state within the main vault page for improved reliability.
- **Notifications**: Reduced the display duration of the "Copied to clipboard" toast for a quicker user experience.
- **UI Wording**: Renamed the "Edit Backup Codes" menu option to "Backup Codes" for better clarity.
- **Settings Page UI**: The `/settings` page now uses a single-page layout with hash-based navigation and a collapsible sidebar. The header is now persistent and contains the sidebar trigger.
- **Sidebar UX**: The settings sidebar now includes a title and automatically closes on mobile when a navigation link is tapped.
- **Secret Card UI**: Increased the font size of the issuer name for better readability.

### Fixed
- **TOTP Accuracy**: The new custom engine resolves previous inaccuracies in TOTP generation.
- **TOTP Countdown**: Improved the countdown indicator animation to be perfectly smooth.
- **Vault Creation Flow**: Resolved a race condition where the app would redirect incorrectly after vault creation, making it appear unresponsive.
- **"Add Secret" Button**: Fixed a bug where the "Add Secret" button was not reliably opening the dialog.
- **Client-Side Rendering**: Ensured all vault and cryptographic operations run exclusively on the client-side to prevent server crashes and protect user data.
- **Module Not Found**: Resolved build errors related to third-party dependencies not being found.
- **Route Protection**: The settings page now redirects to home if no vault is loaded, preventing direct access.
- **Build Errors**: Corrected several JSX syntax errors on the settings page.
- **State Clearing**: The vault is now securely cleared from memory whenever the user returns to the home page, preventing any potential data leaks between sessions.
- **Sidebar UX**: Fixed an issue where the sidebar trigger button would become inaccessible when collapsed.
- **Sidebar Accessibility**: Resolved an accessibility error by adding a title to the mobile sidebar sheet.

### Removed
- **`otplib` Dependency**: Removed the external `otplib` library in favor of the new internal TOTP engine.

## [0.3.0] - 2024-08-01

### Added
- **Vault System**: Introduced a new `/vault` page to display user secrets.
- **State Management**: Implemented `VaultProvider` using React Context to manage vault state across the application.
- **Secure Vault Creation**: Added a "Create New Vault" dialog that prompts for a vault name and a master password.
- **Secure Vault Import**: Added an "Import Existing Vault" dialog that allows users to upload an encrypted vault file and decrypt it with their master password.
- **Client-Side Encryption**: Created a `crypto.ts` utility for encrypting and decrypting the vault using the Web Crypto API (AES-GCM with PBKDF2).
- **User Feedback**: Integrated a `Toaster` component for displaying notifications, such as import success or failure.
- **Type Definitions**: Added `Vault` and `Secret` type definitions for clear data structuring.

### Changed
- **UI Flow**: The home page now uses dialogs for creating/importing vaults instead of direct navigation links.
- **Layout**: Moved `VaultProvider` to the root layout to ensure context is available globally.

### Fixed
- Corrected various Next.js rendering errors, including server-side rendering issues with browser-specific APIs and React context provider placement.

## [0.2.0] - 2024-07-31

### Added
- Initial project setup with Next.js, ShadCN, Tailwind CSS, and Genkit.
- `src/config.ts` for centralized application configuration.
- Basic landing page with options to create or import a vault.
- `CHANGELOG.md` to track development progress.

### Fixed
- Corrected JSX syntax for Google Fonts in `src/app/layout.tsx`.

## [0.1.0] - 2024-07-30
- Initial Project Setup.
