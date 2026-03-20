const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

async function resetUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eprocurement');
    console.log('📦 MongoDB Connected');

    // Delete existing user
    await User.deleteOne({ user_email: 'admin@gmail.com' });
    console.log('🗑️ Deleted existing user');

    // Create new user with proper hashing
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const newUser = new User({
      user_email: 'admin@gmail.com',
      user_password: hashedPassword,
      user_first_name: 'Admin',
      user_last_name: 'User',
      user_role: 'admin',
      access_level: 3
    });

    await newUser.save();
    console.log('🎉 New user created successfully!');
    console.log('📧 Email: admin@gmail.com');
    console.log('🔑 Password: admin123');
    console.log('👤 Role: admin');
    console.log('🔐 Password Hashed: ✅');
    
    // Verify the user was created
    const verifyUser = await User.findOne({ user_email: 'admin@gmail.com' });
    console.log('✅ Verification:', {
      found: !!verifyUser,
      email: verifyUser?.user_email,
      role: verifyUser?.user_role,
      hasHashedPassword: verifyUser?.user_password?.length > 20
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

resetUser();
