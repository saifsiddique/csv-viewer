import * as path from 'node:path';
import * as vscode from 'vscode';
import { formatAsciiTable } from './format';
import { parseCsvOrTsv } from './parse';
import { buildErrorWebviewHtml, buildTableWebviewHtml } from './webviewHtml';

export const ASCII_TABLE_VIEW_TYPE = 'csvViewer.asciiTable';

export class AsciiTableEditorProvider implements vscode.CustomTextEditorProvider {
  public static register(_context: vscode.ExtensionContext): vscode.Disposable {
    return vscode.window.registerCustomEditorProvider(
      ASCII_TABLE_VIEW_TYPE,
      new AsciiTableEditorProvider(),
      {
        webviewOptions: { retainContextWhenHidden: true },
        supportsMultipleEditorsPerDocument: false,
      }
    );
  }

  async resolveCustomTextEditor(
    document: vscode.TextDocument,
    webviewPanel: vscode.WebviewPanel
  ): Promise<void> {
    webviewPanel.webview.options = {
      enableScripts: false,
    };

    const update = () => {
      try {
        const fileName = path.basename(document.uri.fsPath || document.fileName || '');
        const { rows } = parseCsvOrTsv(document.getText(), {
          fileName,
          languageId: document.languageId,
        });
        const table = formatAsciiTable(rows, { maxCellWidth: 64 });
        webviewPanel.webview.html = buildTableWebviewHtml(webviewPanel.webview, table);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        webviewPanel.webview.html = buildErrorWebviewHtml(
          webviewPanel.webview,
          `Failed to format as ASCII table: ${message}`
        );
      }
    };

    update();

    const changeSub = vscode.workspace.onDidChangeTextDocument((e) => {
      if (e.document.uri.toString() === document.uri.toString()) {
        update();
      }
    });

    webviewPanel.onDidDispose(() => {
      changeSub.dispose();
    });
  }
}
