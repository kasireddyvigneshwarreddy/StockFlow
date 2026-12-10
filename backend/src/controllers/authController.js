
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");
const { isNonEmptyString, isValidEmail } = require("../utils/validators");

function createToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
}

function safeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!isNonEmptyString(name, 100) || !isValidEmail(email) || !isNonEmptyString(password, 128)) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required.",
    });
  }

  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email.trim())) {
    return res.status(400).json({ success: false, message: "Provide a valid email address." });
  }

  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({
      success: false,
      message: "Password must contain at least 8 characters.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists.",
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
    },
  });

  const token = createToken(user);

  res.status(201).json({
    success: true,
    message: "Account created successfully.",
    token,
    data: safeUser(user),
  });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!isValidEmail(email) || typeof password !== "string" || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required.",
    });
  }

  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password.",
    });
  }

  const token = createToken(user);

  res.status(200).json({
    success: true,
    message: "Login successful.",
    token,
    data: safeUser(user),
  });
};

exports.getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    data: safeUser(req.user),
  });
};
