# Huawei AX3 Pro UI Translate

English | [Русский](README.ru.md)

Translates parts of the Chinese web interface of the Huawei WiFi AX3 Pro (WS7206-10) into Russian. Translations are bundled and applied locally, including when the router adds new labels after navigation.

## Contents

- [Installation](#installation)
- [Coverage](#coverage)
- [Development](#development)

## Installation

1. Extract the release ZIP, or use the source directory for a local checkout.
2. Open `brave://extensions`, enable **Developer mode**, and choose **Load unpacked**.
3. Select the directory containing `manifest.json`. Disable any other router translator and reload the router page.

## Coverage

The dictionary is based on firmware 2.1.0.203. It includes login, navigation, Wi-Fi, device status, and selected validation and diagnostic messages. Unrecognized strings remain in Chinese. The extension runs on supported UI paths at `192.168.1.1` and `192.168.3.1`.

## Development

There is no build step. Run `npm test` with Node.js. Run `./tools/package.sh` with `jq` and `zip` to create the release ZIP under `dist/`.

[MIT license](LICENSE).
