const bcrypt = require('bcryptjs');

console.log("admin123 hash: " + bcrypt.hashSync("admin123", 10));
console.log("123456 hash: " + bcrypt.hashSync("123456", 10));
