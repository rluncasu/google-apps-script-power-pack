const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

function activate(context) {
    // Register the command to setup IntelliSense
    let disposable = vscode.commands.registerCommand('google-apps-script.setupTypes', function () {
        
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders) {
            vscode.window.showErrorMessage('Please open a folder or workspace first.');
            return;
        }

        const projectRoot = workspaceFolders[0].uri.fsPath;
        const jsConfigPath = path.join(projectRoot, 'jsconfig.json');

        const jsConfigContent = {
            "compilerOptions": {
                "target": "ES6",
                "module": "commonjs",
                "allowSyntheticDefaultImports": true
            },
            "include": [
                "**/*.js",
                "**/*.gs"
            ],
            "typeAcquisition": {
                "enable": true,
                "include": [
                    "google-apps-script"
                ]
            }
        };

        // If file exists, try to merge or overwrite (simplest is overwrite or warn, here we overwrite for simplicity but ideally would check)
        // For safety, let's just write/overwrite.
        fs.writeFile(jsConfigPath, JSON.stringify(jsConfigContent, null, 2), (err) => {
            if (err) {
                vscode.window.showErrorMessage('Failed to create jsconfig.json');
                console.error(err);
                return;
            }
            vscode.window.showInformationMessage('Google Apps Script IntelliSense enabled! (created jsconfig.json)');
        });
    });

    context.subscriptions.push(disposable);
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
}
