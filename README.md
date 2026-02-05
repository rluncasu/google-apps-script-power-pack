# Google Apps Script for VS Code

Rocket charge your **Google Apps Script (.gs)** development with this all-in-one extension. 

We provide **full syntax highlighting**, **smart completion (IntelliSense)**, and a **comprehensive snippet library** to make writing GAS scripts faster and easier than ever.

## ✨ Features

### 🎨 Beautiful Syntax Highlighting
*   proper highlighting for `.gs` files (treated as JavaScript).
*   **Custom Tokenization**: Instantly recognizes global Google Apps Script classes like `SpreadsheetApp`, `DriveApp`, `GmailApp`, and `Logger`.

### 🧠 Intelligent Autocomplete (IntelliSense)
*   Forget looking up documentation for every method!
*   Includes a command to **automatically configure type definitions** for your project.
*   Type `SpreadsheetApp.` and see `getActiveSpreadsheet()`, `openById()`, and more with full documentation tooltips.

### ⚡ Power Snippets
Dozens of built-in snippets for common triggers and services:
*   **Triggers**: `onOpen`, `onEdit`, `doGet`, `doPost`
*   **Services**: `DriveApp`, `MailApp`, `UrlFetchApp`, `PropertiesService`
*   **UI**: `ui:alert`, `ui:prompt`
*   **Utilities**: Date formatting, JDBC connections, and more.

## 🚀 Getting Started

1.  Include `.gs` files in your project.
2.  **Run the Setup Command**: 
    *   Open Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`)
    *   Run: `Google Apps Script: Enable IntelliSense`
3.  Start coding with full autocomplete support!

## 📦 Snippet Cheat Sheet

| Trigger | Snippet Prefix | Description |
| :--- | :--- | :--- |
| **Open Trigger** | `onOpen` | Creates the `onOpen(e)` function |
| **Spreadsheet** | `ss:active` | `SpreadsheetApp.getActiveSheet()` |
| **Drive** | `drive:create` | Creates a new file in Drive |
| **HTTP Request** | `http:get` | `UrlFetchApp.fetch(url)` |
| **Logging** | `log` | `Logger.log()` |

## 🔧 Requirements

*   VS Code ^1.90.0

## 📝 Notes
This extension leverages the `@types/google-apps-script` package for IntelliSense. The setup command creates a `jsconfig.json` in your workspace root to enable this configuration automatically.

---
**Enjoying the extension?** Please leave a review! ⭐️⭐️⭐️⭐️⭐️
