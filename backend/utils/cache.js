const NodeCache = require('node-cache');

// 60-second TTL as required by Task 5(a)
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

module.exports = cache;
