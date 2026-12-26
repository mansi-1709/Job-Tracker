require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.warn(
      'WARNING: JWT_SECRET is not set. Add JWT_SECRET to server/.env before using authentication.'
    );
  }

  try {
    await connectDB();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    console.error(
      'Ensure MongoDB is running locally or update MONGODB_URI in server/.env with a valid MongoDB Atlas connection string.'
    );
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`JobTrack API server listening on http://localhost:${PORT}`);
  });
};

startServer();
