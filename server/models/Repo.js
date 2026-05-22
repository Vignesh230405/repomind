const mongoose = require('mongoose');

// Represents a GitHub repo that a user has submitted for indexing
const repoSchema = new mongoose.Schema(
  {
    // The user who submitted this repo
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // GitHub repo details
    githubUrl: { type: String, required: true },
    repoOwner: { type: String, required: true }, // e.g. "facebook"
    repoName: { type: String, required: true },  // e.g. "react"
    defaultBranch: { type: String, default: 'main' },
    description: { type: String, default: '' },
    isPrivate: { type: Boolean, default: false },

    // Indexing status — updated by the BullMQ worker
    status: {
      type: String,
      enum: ['pending', 'indexing', 'ready', 'failed'],
      default: 'pending',
    },

    // Progress percentage shown in the UI progress bar
    progress: { type: Number, default: 0 },

    // Total number of chunks stored in ChromaDB
    totalChunks: { type: Number, default: 0 },

    // Files that were successfully indexed
    indexedFiles: [{ type: String }],

    // Last time this repo was re-indexed
    lastIndexedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Repo', repoSchema);