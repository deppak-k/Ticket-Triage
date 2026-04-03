'use strict';

const Ticket = require('../models/Ticket');
const { analyze } = require('./analyzer');

async function analyzeAndPersist(message) {
  const result = analyze(message);

  const ticket = await Ticket.create({
    message,
    ...result,
  });

  return ticket.toObject();
}

async function listTickets(limit = 50) {
  return Ticket.find().sort({ createdAt: -1 }).limit(limit).lean();
}

module.exports = { analyzeAndPersist, listTickets };
