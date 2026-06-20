const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, AdminLog } = require('../models');

// Helper to generate JWT Token
function generateToken(userId) {
  return jwt.sign(
    { user: { id: userId } },
    process.env.JWT_SECRET || 'finova_default_secret_key',
    { expiresIn: '7d' }
  );
}

// @route   POST api/auth/register
// @desc    Register a user
exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    // Generate a 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = await User.create({
      name,
      email,
      password: hashedPassword,
      verificationCode,
      isVerified: false
    });

    // Write to audit log
    await AdminLog.create({
      userId: user._id,
      userName: user.name,
      actionType: 'AUTH_REGISTER',
      details: `Registered account: ${email}`
    });

    const token = generateToken(user._id);

    // Send code back so client can display it for simulated verification
    res.json({
      token,
      verificationCode,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isVerified: user.isVerified,
        currency: user.currency,
        theme: user.theme,
        language: user.language
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   POST api/auth/login
// @desc    Authenticate user & get token
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    let user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }

    // Write to audit log
    await AdminLog.create({
      userId: user._id,
      userName: user.name,
      actionType: 'AUTH_LOGIN',
      details: `Logged in successfully`
    });

    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isVerified: user.isVerified,
        currency: user.currency,
        theme: user.theme,
        language: user.language,
        profilePicture: user.profilePicture
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   POST api/auth/verify
// @desc    Verify email with 6-digit code
exports.verifyEmail = async (req, res) => {
  const { code } = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ msg: 'User already verified' });
    }

    if (user.verificationCode !== code) {
      return res.status(400).json({ msg: 'Invalid verification code' });
    }

    user.isVerified = true;
    user.verificationCode = null;

    // Update in DB
    await User.findByIdAndUpdate(req.user.id, {
      isVerified: true,
      verificationCode: null
    });

    await AdminLog.create({
      userId: user._id,
      userName: user.name,
      actionType: 'AUTH_VERIFY',
      details: `Email verified successfully`
    });

    res.json({ msg: 'Email verified successfully', isVerified: true });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   POST api/auth/forgot-password
// @desc    Generate password reset OTP
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ msg: 'User not found with this email' });
    }

    // Generate numeric reset code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Store temporarily on the user document
    await User.findByIdAndUpdate(user._id, { verificationCode: resetCode });

    res.json({
      msg: 'Reset OTP generated',
      resetCode // returned for demo/simulated experience
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   POST api/auth/reset-password
// @desc    Reset password using OTP
exports.resetPassword = async (req, res) => {
  const { email, code, newPassword } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    if (user.verificationCode !== code) {
      return res.status(400).json({ msg: 'Invalid verification code' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await User.findByIdAndUpdate(user._id, {
      password: hashedPassword,
      verificationCode: null
    });

    await AdminLog.create({
      userId: user._id,
      userName: user.name,
      actionType: 'AUTH_PASSWORD_RESET',
      details: `Password reset successfully`
    });

    res.json({ msg: 'Password reset successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   GET api/auth/profile
// @desc    Get user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      isVerified: user.isVerified,
      currency: user.currency,
      theme: user.theme,
      language: user.language,
      profilePicture: user.profilePicture
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   PUT api/auth/profile
// @desc    Update user profile & settings
exports.updateProfile = async (req, res) => {
  const { name, currency, theme, language, profilePicture } = req.body;

  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { name, currency, theme, language, profilePicture } },
      { new: true }
    );

    res.json({
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      isVerified: updatedUser.isVerified,
      currency: updatedUser.currency,
      theme: updatedUser.theme,
      language: updatedUser.language,
      profilePicture: updatedUser.profilePicture
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
