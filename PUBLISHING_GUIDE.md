# Publishing Guide for Google Apps Script Power Pack

This guide walks you through the steps to publish your extension to the regular **Visual Studio Code Marketplace** and the **Open VSX Registry**.

## 1. Prerequisites

Ensure you have Node.js installed, then install the VS Code Extension CLI tool (`vsce`):

```bash
npm install -g @vscode/vsce
```

## 2. Create a Publisher

1.  Go to the [Visual Studio Marketplace Management Page](https://marketplace.visualstudio.com/manage).
2.  Log in with your Microsoft account.
3.  Click **"Create Publisher"**.
4.  **Name**: This must match the `publisher` field in your `package.json`.
    *   *Current in package.json*: `raduluncasu`
    *   *Note*: If you choose a different name on the website, update your `package.json` to match it exactly.

## 3. Generate a Personal Access Token (PAT)

`vsce` needs an Azure DevOps Personal Access Token to authenticate.

1.  Go to [Azure DevOps](https://dev.azure.com/).
2.  Create a new specific Organization for your extensions if you don't have one.
3.  Click the **User Settings** icon (gear/person with gear) in the top right -> **Personal Access Tokens**.
4.  Click **New Token**.
5.  **Name**: "VSCode Extension" (or similar).
6.  **Organization**: "All accessible organizations".
7.  **Scopes**: Scroll down for **Marketplace** and select **Manage** (Acquire & Manage).
8.  **Create** and **COPY THE TOKEN**. You won't see it again.

## 4. Login via CLI

Use the publisher name you created in Step 2:

```bash
vsce login raduluncasu
```

*   It will ask for your Personal Access Token. Paste the one you generated in step 3.

## 5. Package & Publish

### Option A: Direct Publish (CLI)
To publish directly from the command line:

```bash
vsce publish
```
*   This will check your package, compile it, and upload it directly to the marketplace.
*   It usually takes a few minutes for the verification to complete.

### Option B: Manual Upload (.vsix)
If you prefer to upload the file manually:

1.  Package the extension:
    ```bash
    vsce package
    ```
    This creates a `.vsix` file in your directory (e.g., `google-apps-script-power-pack-0.0.1.vsix`).
2.  Go to the [Marketplace Management Page](https://marketplace.visualstudio.com/manage).
3.  Right-click your publisher -> **"Manage Extensions"**.
4.  Select **Upload Extension** and choose the `.vsix` file.

## 6. Updating the Extension

When you want to release a new version (e.g., added new snippets):

1.  Update the `version` in `package.json` (e.g., `0.0.1` -> `0.0.2`).
2.  Run:
    ```bash
    vsce publish
    ```
    (Or `vsce publish minor`, `vsce publish major` to auto-bump version).

## 7. Important Checklist Before Publishing

*   [ ] **README**: Ensure `README.md` is clean and images work (relative paths work in VS Code, but absolute URLs are safer for the marketplace if images are hosted externally, otherwise relative paths usually bundle fine).
*   [ ] **Icon**: Ensure `images/icon.png` looks good.
*   [ ] **License**: Consider adding a `LICENSE` file (MIT is standard) if you haven't already.
*   [ ] **Repository**: It is best practice to add a `"repository"` field to your `package.json` so users can find your source code/issues.

```json
"repository": {
  "type": "git",
  "url": "https://github.com/yourusername/google-apps-script-power-pack.git"
}
```
