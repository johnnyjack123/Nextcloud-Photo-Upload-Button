# PhotoUpload

A Nextcloud app that adds a direct upload button to the Photos/Gallery, right inside the file upload context menu.

## Problem it solves

On Android, uploading photos through the Nextcloud web interface usually forces you to navigate through the regular file manager to reach the Photos/Gallery folder, which is slow and inconvenient. EventUpload adds a shortcut button to the upload context menu that takes you directly to the gallery upload target, skipping the manual file manager navigation.

## Features

- Adds a button to the upload context menu in the Nextcloud web UI
- Direct shortcut to the Photos/Gallery upload target
- Lightweight, no changes to core upload behavior

## Requirements

- A working Nextcloud server instance (self-hosted)
- Access to the Nextcloud `apps` directory on the server (SSH/file access)
- Node.js and npm (only needed if you want to rebuild the frontend assets from source)

## Installation (manual, without App Store)

This app is not yet published on the official Nextcloud App Store. You can install it manually:

### Easy installation
1. Download the latest release in this repo & extract it.

2. Make sure you place the extracted folder in the /apps folder of you Nextcloud instance. 

3. Make sure the name of the folders is `photoupload`

4. Carry on with step 3. and 5. [here](#Build-by-yourself)

### Build by yourself
1. Clone or download this repository into your Nextcloud `apps` directory:
   ```bash
   cd /path/to/nextcloud/apps
   git clone https://github.com/johnnyjack123/Nextcloud-Photo-Upload-Button.git
   ```

2. (Optional) If you modified the frontend source and need to rebuild the JS assets:
   ```bash
   cd photoupload
   npm install
   npm run build
   ```

3. Make sure the app files are readable by your web server user (e.g. `www-data`):
   ```bash
   sudo chown -R www-data:www-data /path/to/nextcloud/apps/photoupload
   ```

4. Enable the app via the Nextcloud command line tool `occ`:
   ```bash
   sudo -u www-data php occ app:enable photoupload
   ```

5. Alternatively, enable it through the web UI:
   - Log in as an admin
   - Go to your profile icon → **+ Apps**
   - Find **PhotoUpload** under "Disabled apps" and click **Enable**

## Usage

Once enabled, open the file upload dialog on Nextcloud in a mobile browser. A new button will appear in the upload context menu, allowing you to jump directly to the Photos/Gallery upload target.

## Development

Project structure:
appinfo/ Nextcloud app metadata (info.xml, routes)
js/ Compiled JavaScript output
lib/ PHP backend logic
src/ Frontend source (Vue/JS)
webpack.config.js Frontend build configuration

To work on the frontend:

```bash
npm install
npm run watch   # or npm run build for a production build
```

## Status

This project is currently in an early, self-tested stage. It has been tested on a single personal Nextcloud instance and may not yet behave correctly in every server configuration. Use at your own risk, and please report issues if you run into any.

## License

AGPL-3.0-or-later
