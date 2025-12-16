const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/video_streaming';
    
    console.log('🔄 Connecting to MongoDB...');
    
    await mongoose.connect(mongoURI);
    
    console.log('✅ MongoDB Connected Successfully!');
    console.log(`📊 Database: ${mongoose.connection.name}`);
    
    return mongoose.connection;
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:', error.message);
    
    console.log('\n🔧 TROUBLESHOOTING:');
    console.log('1. Start MongoDB: mongod');
    console.log('2. Windows: net start MongoDB (Admin CMD)');
    console.log('3. Try: http://localhost:27017');
    
    // Try fallback
    try {
      await mongoose.connect('mongodb://localhost:27017/video_streaming');
      console.log('✅ Connected with fallback URI');
    } catch (fallbackError) {
      console.error('❌ Fallback also failed');
    }
    
    return mongoose.connection;
  }
};

// Event listeners
mongoose.connection.on('connected', () => {
  console.log('✅ Mongoose connected to DB');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Mongoose connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  Mongoose disconnected from DB');
});

module.exports = { connectDB };