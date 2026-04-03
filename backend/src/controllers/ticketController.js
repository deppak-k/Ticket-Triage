'use strict';

const { analyzeAndPersist, listTickets } = require('../services/ticketService');

async function analyzeTicket(req, res) {
  const { message } = req.body;

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'message is required and must be a non-empty string' });
  }
  if (message.trim().length > 5000) {
    return res.status(400).json({ error: 'message must be at most 5000 characters' });
  }

  try {
    const ticket = await analyzeAndPersist(message.trim());
    return res.status(201).json(ticket);
  } catch (err) {
    console.error('analyzeTicket error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function getTickets(req, res) {
  const limit = parseInt(req.query.limit, 10) || 50;
  if (limit < 1 || limit > 200) {
    return res.status(400).json({ error: 'limit must be between 1 and 200' });
  }

  try {
    const tickets = await listTickets(limit);
    return res.json(tickets);
  } catch (err) {
    console.error('getTickets error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { analyzeTicket, getTickets };
