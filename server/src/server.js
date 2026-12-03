require('dotenv').config();
const app = require('./app');

const port = process.env.PORT || 5102;

app.listen(port, () => {
  console.log(`Clinic Desk API listening on http://localhost:${port}`);
});
