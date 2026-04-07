// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Resolve project root in a way that works on Windows
const projectRoot = path.resolve(__dirname);

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(projectRoot);

module.exports = config;
