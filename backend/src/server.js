const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Port configuration
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// MongoDB connection (we'll set this up later)
const connectDB = async () => {
  try {
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ MongoDB connected successfully');
    } else {
      console.log('⚠️ MongoDB URI not found in environment variables');
    }
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    // Don't exit the process for now, as we're just testing
  }
};

// Connect to database
connectDB();

// Test route to verify all dependencies are working
app.get('/', (req, res) => {
  res.json({ 
    message: 'Task Management API is running!',
    status: 'success',
    dependencies: {
      express: '✅ Working',
      cors: '✅ Enabled',
      dotenv: '✅ Environment variables loaded',
      mongoose: mongoose.connection.readyState === 1 ? '✅ Connected' : '⚠️ Not connected',
      jwt: '✅ Available',
      bcryptjs: '✅ Available'
    }
  });
});

// Test route for JWT functionality
app.get('/api/test/jwt', (req, res) => {
  try {
    // Generate a test token
    const testPayload = { userId: '123', username: 'testuser' };
    const token = jwt.sign(testPayload, process.env.JWT_SECRET || 'test-secret', {
      expiresIn: '1h'
    });
    
    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret');
    
    res.json({
      message: 'JWT is working correctly',
      token: token,
      decoded: decoded
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Test route for bcrypt functionality
app.get('/api/test/bcrypt', async (req, res) => {
  try {
    const testPassword = 'testPassword123';
    
    // Hash the password
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(testPassword, salt);
    
    // Compare password
    const isMatch = await bcryptjs.compare(testPassword, hashedPassword);
    
    res.json({
      message: 'Bcrypt is working correctly',
      originalPassword: testPassword,
      hashedPassword: hashedPassword,
      passwordsMatch: isMatch
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📍 Visit http://localhost:${PORT} to check the API`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});