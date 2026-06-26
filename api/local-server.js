require('dotenv').config();
const app = require('./app');
const PORT = process.env.PORT || 8787;
app.listen(PORT, () => console.log(`Forge API listening on http://localhost:${PORT}`));
