const express = require('express');
const router  = express.Router();
const samples = require('../corpus/samples');

router.get('/', (_req, res) => res.json(samples));

module.exports = router;
