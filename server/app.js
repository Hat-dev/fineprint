require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json({ limit: '20mb' }));

app.use('/api/extract',     require('./routes/extract'));
app.use('/api/jurisdiction', require('./routes/jurisdiction'));
app.use('/api/intake',      require('./routes/intake'));
app.use('/api/eligibility', require('./routes/eligibility'));
app.use('/api/translate',   require('./routes/translate'));
app.use('/api/samples',     require('./routes/samples'));

app.get('/health', (_req, res) => res.json({ ok: true }));

module.exports = app;
