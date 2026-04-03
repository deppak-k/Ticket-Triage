'use strict';

const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    message:    { type: String, required: true, maxlength: 5000 },
    category:   { type: String, required: true },
    priority:   { type: String, enum: ['P0', 'P1', 'P2', 'P3'], required: true },
    isUrgent:   { type: Boolean, default: false },
    confidence: { type: Number, required: true },
    keywords:   [{ type: String }],
    signals:    [{ type: String }],
  },
  { timestamps: true }
);

// Index for fetching latest first
ticketSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Ticket', ticketSchema);
