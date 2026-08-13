import * as vscode from 'vscode';
import { ASCII_TABLE_VIEW_TYPE, AsciiTableEditorProvider } from './asciiTableEditor';

const DEFAULT_TEXT_EDITOR = 'default';

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(AsciiTableEditorProvider.register(context));

  context.subscriptions.push(
    vscode.commands.registerCommand('csvViewer.viewAsAsciiTable', async (uri?: vscode.Uri) => {
      const target = resourceUri(uri);
      if (!target) {
        void vscode.window.showWarningMessage('No file open to view as an ASCII table.');
        return;
      }
      await reopenInPlace(target, ASCII_TABLE_VIEW_TYPE);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('csvViewer.viewSource', async (uri?: vscode.Uri) => {
      const target = resourceUri(uri);
      if (!target) {
        void vscode.window.showWarningMessage('No file open to view as source.');
        return;
      }
      await reopenInPlace(target, DEFAULT_TEXT_EDITOR);
    })
  );
}

export function deactivate(): void {
  // nothing
}

function resourceUri(uri?: vscode.Uri): vscode.Uri | undefined {
  if (uri) {
    return uri;
  }
  const tabInput = vscode.window.tabGroups.activeTabGroup.activeTab?.input as
    | { uri?: vscode.Uri }
    | undefined;
  return tabInput?.uri ?? vscode.window.activeTextEditor?.document.uri;
}

/**
 * Replace the current tab for this URI with a different editor type.
 * vscode.openWith alone often opens a second tab next to the text editor.
 */
async function reopenInPlace(uri: vscode.Uri, viewType: string): Promise<void> {
  const viewColumn = vscode.window.tabGroups.activeTabGroup.viewColumn ?? vscode.ViewColumn.Active;
  const tabs = tabsForUriInActiveGroup(uri);
  if (tabs.length > 0) {
    const closed = await vscode.window.tabGroups.close(tabs, true);
    if (!closed) {
      return;
    }
  }
  await vscode.commands.executeCommand('vscode.openWith', uri, viewType, {
    preview: false,
    preserveFocus: false,
    viewColumn,
  });
}

function tabsForUriInActiveGroup(uri: vscode.Uri): vscode.Tab[] {
  const target = uri.toString();
  return vscode.window.tabGroups.activeTabGroup.tabs.filter((tab) => {
    const input = tab.input as { uri?: vscode.Uri } | undefined;
    return input?.uri?.toString() === target;
  });
}
