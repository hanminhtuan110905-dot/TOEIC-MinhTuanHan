'use strict';

const path = require('node:path');

module.exports = path.resolve(__dirname, process.env.TOEIC_DATA_DIR || 'storage');
