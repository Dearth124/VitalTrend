// Metro bundles the app's code. These two additions let the database
// (expo-sqlite) work in a web browser:
//  - .wasm files are allowed (the browser version of SQLite)
//  - the dev server sends headers the browser needs to run it
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push('wasm');

config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  middleware(req, res, next);
};

module.exports = config;
