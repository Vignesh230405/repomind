const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: '/auth/github/callback',
      scope: ['user:email', 'repo'], // repo scope lets us read private repos later
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Try to find existing user by their GitHub ID
        let user = await User.findOne({ githubId: profile.id });

        if (user) {
          // User exists — update their info in case anything changed
          user.username = profile.username;
          user.displayName = profile.displayName || profile.username;
          user.avatar = profile.photos?.[0]?.value || '';
          user.email = profile.emails?.[0]?.value || '';
          await user.save();
        } else {
          // New user — create a fresh document
          user = await User.create({
            githubId: profile.id,
            username: profile.username,
            displayName: profile.displayName || profile.username,
            avatar: profile.photos?.[0]?.value || '',
            email: profile.emails?.[0]?.value || '',
          });
        }

        // Pass the user to the next step (JWT signing)
        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);

module.exports = passport;