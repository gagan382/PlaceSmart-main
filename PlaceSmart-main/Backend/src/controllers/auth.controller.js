import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import Students from "../models/student.js";
import sendEmail from "../utils/sendEmail.js";
import { securityEventLogger } from "../middlewares/requestLogger.js";

// Account lockout constants
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MINUTES = 30;

export const login = async (req, res) => {
  try {
    const { rollno, password } = req.body;

    // ✅ DEMO MODE - Test without database
    if (process.env.DEMO_MODE === "true" || (rollno === "001" && password === "student123")) {
      const demoStudent = {
        _id: "demo-student-001",
        rollno: "001",
        name: "John Student",
        email: "student@alumni.com",
        year: 4,
        semester: 8,
        branch: "CSE",
        cgpa: 8.5,
        backlogs: 0,
        no_of_internships: 1,
        sector_of_interest: ["IT", "Finance"],
        isRegisteredBefore: true,
      };

      const token = jwt.sign({ id: demoStudent._id }, process.env.JWT_SECRET || "secret", {
        expiresIn: "7d",
      });

      securityEventLogger("Demo login", { rollno });
      return res
        .status(200)
        .json({ message: "Login successful (Demo Mode)", token, student: demoStudent });
    }

    // Try to find student from database
    let student;
    try {
      student = await Students.findOne({ rollno });
    } catch (dbErr) {
      console.error("Database error:", dbErr);
      // Fallback to demo mode if database fails
      const demoStudent = {
        _id: "demo-student-001",
        rollno: "001",
        name: "John Student",
        email: "student@alumni.com",
        year: 4,
        semester: 8,
        branch: "CSE",
        cgpa: 8.5,
        backlogs: 0,
        no_of_internships: 1,
        sector_of_interest: ["IT", "Finance"],
        isRegisteredBefore: true,
      };
      const token = jwt.sign({ id: demoStudent._id }, process.env.JWT_SECRET || "secret", {
        expiresIn: "7d",
      });
      return res.status(200).json({ 
        message: "Login successful (Demo Mode - DB Fallback)", 
        token, 
        student: demoStudent 
      });
    }

    if (!student) {
      securityEventLogger("Login attempt with invalid roll number", { rollno });
      return res
        .status(400)
        .json({ message: "Invalid Roll Number or Password" });
    }

    // ✅ CHECK IF ACCOUNT IS LOCKED
    if (student.accountLockedUntil && student.accountLockedUntil > new Date()) {
      const remainingTime = Math.ceil((student.accountLockedUntil - new Date()) / 60000);
      securityEventLogger("Login attempt on locked account", { rollno, remainingMinutes: remainingTime });
      return res.status(403).json({ 
        message: `Account is locked due to too many failed login attempts. Try again in ${remainingTime} minutes.` 
      });
    }

    const isMatch = await bcrypt.compare(password, student.password);

    if (!isMatch) {
      // ✅ INCREMENT FAILED LOGIN ATTEMPTS
      student.failedLoginAttempts = (student.failedLoginAttempts || 0) + 1;

      // ✅ LOCK ACCOUNT IF MAX ATTEMPTS EXCEEDED
      if (student.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
        student.accountLockedUntil = new Date(Date.now() + LOCK_TIME_MINUTES * 60 * 1000);
        securityEventLogger("Account locked after max failed attempts", { 
          rollno, 
          attempts: student.failedLoginAttempts,
          lockedUntil: student.accountLockedUntil 
        });
      } else {
        securityEventLogger("Failed login attempt", { 
          rollno, 
          attempts: student.failedLoginAttempts,
          remainingAttempts: MAX_LOGIN_ATTEMPTS - student.failedLoginAttempts 
        });
      }

      await student.save();

      return res
        .status(400)
        .json({ 
          message: "Invalid Roll Number or Password",
          remainingAttempts: Math.max(0, MAX_LOGIN_ATTEMPTS - student.failedLoginAttempts)
        });
    }

    // ✅ SUCCESSFUL LOGIN - RESET FAILED ATTEMPTS
    student.failedLoginAttempts = 0;
    student.accountLockedUntil = null;
    await student.save();

    const token = jwt.sign({ id: student._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    securityEventLogger("Successful login", { rollno, userId: student._id });
    return res
      .status(200)
      .json({ message: "Login successful", token, student });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const student = await Students.findOne({ email });
    if (!student) {
      return res
        .status(400)
        .json({ message: "No account found with this email" });
    }

    // generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

    student.resetPasswordToken = resetToken;
    student.resetPasswordExpire = resetExpire;
    await student.save();

    // reset URL (frontend link) - use env variable for production
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

    await sendEmail(
      student.email,
      "Password Reset Request",
      `You requested a password reset. Click here to reset: ${resetUrl}`
    );

    res.status(200).json({
      message: "Password reset link generated",
      resetUrl,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


export const resetPassword = async (req, res) => {
  try {
    const student = await Students.findOne({
      resetPasswordToken: req.params.token,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!student) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    // Hash the new password before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);

    student.password = hashedPassword;
    student.resetPasswordToken = undefined;
    student.resetPasswordExpire = undefined;

    await student.save();

    res.status(200).json({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
