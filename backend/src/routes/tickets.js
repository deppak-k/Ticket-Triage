'use strict';

const { Router } = require('express');
const { analyzeTicket, getTickets } = require('../controllers/ticketController');

const router = Router();

router.post('/analyze', analyzeTicket);
router.get('/', getTickets);

module.exports = router;
