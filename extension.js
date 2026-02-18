const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

// ---------------------------------------------------------------------------
// Regex patterns for finding definitions in .gs files
// ---------------------------------------------------------------------------
const DEFINITION_PATTERNS = [
    // function declarations: function foo(...)
    { regex: /^\s*function\s+(\w+)\s*\(/gm, kind: vscode.SymbolKind.Function },
    // arrow / expression functions: const foo = (...) => | const foo = function
    { regex: /^\s*(?:const|let|var)\s+(\w+)\s*=\s*(?:function|\(|async\s+function|async\s*\()/gm, kind: vscode.SymbolKind.Function },
    // class declarations: class Foo
    { regex: /^\s*class\s+(\w+)/gm, kind: vscode.SymbolKind.Class },
    // const / let / var declarations (simple): const FOO = ...
    { regex: /^\s*(?:const|let|var)\s+(\w+)\s*=/gm, kind: vscode.SymbolKind.Variable },
];

/**
 * Find all symbol definitions in a given document text.
 * Returns an array of { name, line, character, kind }.
 */
function findSymbolsInText(text) {
    const lines = text.split('\n');
    const symbols = [];
    const seen = new Set();

    for (const pattern of DEFINITION_PATTERNS) {
        // Reset the regex lastIndex for each document
        pattern.regex.lastIndex = 0;
        let match;
        while ((match = pattern.regex.exec(text)) !== null) {
            const name = match[1];
            // Compute the line number from the match index
            const upToMatch = text.substring(0, match.index);
            const line = upToMatch.split('\n').length - 1;
            const lineText = lines[line];
            const character = lineText.indexOf(name);

            const key = `${name}:${line}`;
            if (!seen.has(key)) {
                seen.add(key);
                symbols.push({ name, line, character: character >= 0 ? character : 0, kind: pattern.kind });
            }
        }
    }
    return symbols;
}

// ---------------------------------------------------------------------------
// Definition Provider — enables "Go to Definition" (F12 / Ctrl+Click)
// ---------------------------------------------------------------------------
class GASDefinitionProvider {
    async provideDefinition(document, position, _token) {
        const wordRange = document.getWordRangeAtPosition(position);
        if (!wordRange) return null;
        const word = document.getText(wordRange);
        if (!word) return null;

        const locations = [];

        // Search all .gs files in the workspace
        const files = await vscode.workspace.findFiles('**/*.gs', '**/node_modules/**');

        for (const fileUri of files) {
            const doc = await vscode.workspace.openTextDocument(fileUri);
            const text = doc.getText();
            const symbols = findSymbolsInText(text);

            for (const sym of symbols) {
                if (sym.name === word) {
                    locations.push(
                        new vscode.Location(
                            fileUri,
                            new vscode.Position(sym.line, sym.character)
                        )
                    );
                }
            }
        }

        return locations.length > 0 ? locations : null;
    }
}

// ---------------------------------------------------------------------------
// Document Symbol Provider — enables Outline view & Breadcrumbs
// ---------------------------------------------------------------------------
class GASDocumentSymbolProvider {
    provideDocumentSymbols(document, _token) {
        const text = document.getText();
        const symbols = findSymbolsInText(text);

        return symbols.map((sym) => {
            const range = new vscode.Range(
                new vscode.Position(sym.line, sym.character),
                new vscode.Position(sym.line, sym.character + sym.name.length)
            );
            return new vscode.SymbolInformation(
                sym.name,
                sym.kind,
                '',
                new vscode.Location(document.uri, range)
            );
        });
    }
}

// ---------------------------------------------------------------------------
// Reference Provider — enables "Find All References" (Shift+F12)
// ---------------------------------------------------------------------------
class GASReferenceProvider {
    async provideReferences(document, position, context, _token) {
        const wordRange = document.getWordRangeAtPosition(position);
        if (!wordRange) return null;
        const word = document.getText(wordRange);
        if (!word) return null;

        const locations = [];
        const files = await vscode.workspace.findFiles('**/*.gs', '**/node_modules/**');

        for (const fileUri of files) {
            const doc = await vscode.workspace.openTextDocument(fileUri);
            const text = doc.getText();
            const lines = text.split('\n');
            // Use a word-boundary regex to find all occurrences
            const wordRegex = new RegExp(`\\b${escapeRegex(word)}\\b`, 'g');

            for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
                let match;
                wordRegex.lastIndex = 0;
                const lineText = lines[lineIndex];
                while ((match = wordRegex.exec(lineText)) !== null) {
                    locations.push(
                        new vscode.Location(
                            fileUri,
                            new vscode.Position(lineIndex, match.index)
                        )
                    );
                }
            }
        }

        return locations.length > 0 ? locations : null;
    }
}

/**
 * Escape special regex characters in a string.
 */
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ---------------------------------------------------------------------------
// Workspace Symbol Provider — enables "Go to Symbol in Workspace" (Ctrl+T)
// ---------------------------------------------------------------------------
class GASWorkspaceSymbolProvider {
    async provideWorkspaceSymbols(query, _token) {
        const results = [];
        const files = await vscode.workspace.findFiles('**/*.gs', '**/node_modules/**');
        const lowerQuery = query.toLowerCase();

        for (const fileUri of files) {
            const doc = await vscode.workspace.openTextDocument(fileUri);
            const text = doc.getText();
            const symbols = findSymbolsInText(text);

            for (const sym of symbols) {
                if (!query || sym.name.toLowerCase().includes(lowerQuery)) {
                    const range = new vscode.Range(
                        new vscode.Position(sym.line, sym.character),
                        new vscode.Position(sym.line, sym.character + sym.name.length)
                    );
                    results.push(
                        new vscode.SymbolInformation(
                            sym.name,
                            sym.kind,
                            path.basename(fileUri.fsPath),
                            new vscode.Location(fileUri, range)
                        )
                    );
                }
            }
        }

        return results;
    }
}

// ---------------------------------------------------------------------------
// Activation
// ---------------------------------------------------------------------------
function activate(context) {
    const GS_SELECTOR = { language: 'google-apps-script', scheme: 'file' };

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

    // Register Go to Definition provider
    context.subscriptions.push(
        vscode.languages.registerDefinitionProvider(GS_SELECTOR, new GASDefinitionProvider())
    );

    // Register Document Symbol provider (Outline & Breadcrumbs)
    context.subscriptions.push(
        vscode.languages.registerDocumentSymbolProvider(GS_SELECTOR, new GASDocumentSymbolProvider())
    );

    // Register Reference provider (Find All References)
    context.subscriptions.push(
        vscode.languages.registerReferenceProvider(GS_SELECTOR, new GASReferenceProvider())
    );

    // Register Workspace Symbol provider (Go to Symbol in Workspace)
    context.subscriptions.push(
        vscode.languages.registerWorkspaceSymbolProvider(new GASWorkspaceSymbolProvider())
    );
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
}

