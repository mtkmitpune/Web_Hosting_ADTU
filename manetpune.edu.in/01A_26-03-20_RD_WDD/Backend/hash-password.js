const bcrypt = require('bcrypt');

const password = process.argv[2];

if (!password) {
  console.error('Usage: node hash-password.js <plain-text-password>');
  process.exit(1);
}

bcrypt
  .hash(password, 10)
  .then((hash) => {
    console.log('Plain:', password);
    console.log('Hash :', hash);
  })
  .catch((err) => {
    console.error('Error hashing password:', err);
    process.exit(1);
  });















