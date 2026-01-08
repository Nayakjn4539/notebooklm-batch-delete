# NotebookLM Batch Delete Extension

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-3.2-green.svg)

A Chrome extension that adds **batch deletion** functionality to [Google NotebookLM](https://notebooklm.google.com/).
It injects a clean, glassmorphism UI into the dashboard, allowing you to select multiple notebooks and delete them in one click.

> **Note**: This is a community-made extension and is not affiliated with Google.

## Features

- **Batch Selection**: Select multiple notebooks at once.
- **Select All**: Toggle selection of all visible notebooks.
- **Modern UI**: Floating glassmorphism action bar that appears only when items are selected.
- **Smart Deletion**: Handles the deletion process automatically, including clicking confirmation dialogs.
- **Safe**: Runs locally in your browser.

## Installation

Since this extension is not yet on the Chrome Web Store, you can install it manually:

1.  **Download** or **Clone** this repository to your computer.
2.  Open Chrome and navigate to `chrome://extensions`.
3.  Enable **Developer mode** (toggle switch in the top right corner).
4.  Click **Load unpacked**.
5.  Select the folder where you downloaded these files.
6.  Go to [NotebookLM](https://notebooklm.google.com/) and refresh the page.

## Usage

1.  Hover over any notebook card in your dashboard.
2.  Click the **checkbox** that appears in the top-left corner of the card.
3.  Select as many notebooks as you want (or use the "Select All" button in the action bar).
4.  Click **Delete** in the floating action bar at the bottom.
5.  Confirm the browser dialog if prompted.

## Privacy

This extension runs entirely in your browser. It does not collect, store, or transmit any user data. It only interacts with the DOM structure of the NotebookLM page to perform clicks on your behalf.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
