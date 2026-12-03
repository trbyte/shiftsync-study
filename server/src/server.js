require('dotenv').config();
const app = require('./app');

const port = process.env.PORT || 5101;

app.listen(port, () => {
  console.log(`Library Desk API listening on http://localhost:${port}`);
});
