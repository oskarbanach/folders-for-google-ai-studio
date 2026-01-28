# Folders for Google AI Studio

A Chrome extension that allows you to organize your Google AI Studio conversations into folders.

## Features

- **Foldering System**: Create, rename, and delete folders to organize your prompts.
- **Drag & Drop (Simulated)**: Easily assign conversations to folders using a dropdown menu.
- **Filtering**: View conversations by specific folders or see them all.
- **Sorting**: Sort conversations by date or alphabetically.
- **Dark Mode**: Designed to match the dark aesthetic of AI Studio.
- **Privacy Focused**: All data is stored locally in your browser (`chrome.storage.local`).

## Installation

1. Clone this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable "Developer mode" in the top right.
4. Click "Load unpacked" and select the folder of this repository.
5. Navigate to [Google AI Studio](https://aistudio.google.com/library) and see the magic!

## Development

The icon generation script is located in `icons/generate_folder_icon.py`. You can run it to regenerate icons if you want to change colors.

```bash
python3 icons/generate_folder_icon.py
```

## License

MIT
