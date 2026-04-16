const fs = require('fs');

const path = './storage/logs/laravel.log';
const stats = fs.statSync(path);
const stream = fs.createReadStream(path, { start: Math.max(0, stats.size - 5000) });

let data = '';
stream.on('data', chunk => data += chunk.toString('utf8'));
stream.on('end', () => {
    const logs = data.split('\n');
    console.log(logs.slice(-50).join('\n'));
});
