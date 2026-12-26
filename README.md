# Fingerprint Defender

<img src="assets/logo.svg" alt="Fingerprint Defender logo" width="96">

Fingerprint Defender is a Manifest V3 extension for Chromium and Firefox that modifies selected values used to fingerprint browsers through Canvas, AudioContext, font measurements, WebGL, and WebGPU.

The protection scripts run in the page. The background script handles optional desktop notifications and the toolbar context menu. Manifest V3 browsers can stop the background script while it is idle and restart it when a notification or menu event arrives.

## Install from source

- **Chromium 121 or later.** Open `chrome://extensions`, turn on **Developer mode**, select **Load unpacked**, and choose the `extension` directory.
- **Firefox or LibreWolf 128 or later.** Open `about:debugging#/runtime/this-firefox`, select **Load Temporary Add-on**, and choose `extension/manifest.json`. Firefox removes temporary installations when the browser closes. Permanent installation requires Mozilla signing.

Reload any open test pages after installation. Disable older copies of the individual defenders if they are installed in the same profile.

## Test the extension

Use the links in the toolbar popup or open the [BrowserLeaks Canvas test](https://browserleaks.com/canvas). Compare **Signature** before and after a normal page reload. LibreWolf can replace exported Canvas images with stripes when the site lacks permission to extract Canvas data. For this test, grant **Extract Canvas Data** to BrowserLeaks in its site permissions. Browser settings and hardware determine whether WebGL and WebGPU are available.

Desktop notifications are off by default. Enable them in the toolbar popup to receive a notification when a protected API is used. Notification settings are stored locally.

## License and credits

The original work in this repository is licensed under the [GNU General Public License v3.0](LICENSE). The AudioContext and Font modules include code adapted from Leonardo Compson's [AudioContext Fingerprint Defender](https://addons.mozilla.org/en-US/firefox/addon/audioctx-fingerprint-defender/) and [Font Fingerprint Defender](https://addons.mozilla.org/en-US/firefox/addon/font-fingerprint-defender/versions/). Their source files remain available under the [Mozilla Public License 2.0](LICENSES/MPL-2.0.txt), as indicated by their SPDX headers.

The unified extension was inspired by the five independent [MyBrowserAddon Fingerprint Defender extensions](https://mybrowseraddon.com/).
