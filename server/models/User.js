const mongoose = require('mongoose');

// Stores every user who logs in via GitHub OAuth
const userSchema = new mongoose.Schema(
  {
    githubId: {
      type: String,
      required: true,
      unique: true, // one document per GitHub account
    },
    username: {
      type: String,
      required: true,
    },
    displayName: {
      type: String,
    },
    avatar: {
      type: String, // GitHub profile picture URL
    },
    email: {
      type: String,
    },
    // Repos this user has indexed — we'll populate this on Day 3
    repos: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Repo',
      },
    ],
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

module.exports = mongoose.model('User', userSchema);