import jwt from "jsonwebtoken";
import fs from "fs/promises";
import mongoose from "mongoose";
import Students from "../models/student.js";
import cloudinary from "../../cloudConfig.js";

/**
 * @desc    Get current user profile
 * @route   GET /api/me
 * @access  Private (requires token)
 */
export const getProfile = async (req, res) => {
  try {
    const student = await Students.findById(req.user.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ student });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc    Complete student registration with resume upload
 * @route   POST /api/register
 * @access  Private (requires token)
 */
export const register = async (req, res) => {
  try {
    const studentId = req.user?.id;
    if (!studentId) {
      return res.status(400).json({ message: "Student ID missing from token" });
    }

    let resumeData = { url: "", file_name: "" };

    if (req.file) {
      // Upload to Cloudinary as raw (PDF)
      const uploaded = await cloudinary.uploader.upload(req.file.path, {
        folder: "resumes",
        resource_type: "raw",
      });

      resumeData = {
        url: uploaded.secure_url,
        file_name: req.file.originalname,
      };

      await fs.unlink(req.file.path);
    }

    const updateData = {
      no_of_internships: req.body.internship,
      sector_of_interest: JSON.parse(req.body.sector_of_interest || "[]"),
      resume: resumeData,
      isRegisteredBefore: true,
    };

    let updatedStudent = null;
    if (mongoose.Types.ObjectId.isValid(studentId)) {
      updatedStudent = await Students.findByIdAndUpdate(studentId, updateData, { new: true });

      if (!updatedStudent) {
        return res.status(404).json({ message: "Student not found" });
      }
    } else {
      // Demo-mode registration: merge into demo student object
      updatedStudent = {
        _id: studentId,
        rollno: "001",
        name: "John Student",
        email: "student@alumni.com",
        year: 4,
        semester: 8,
        branch: "CSE",
        cgpa: 8.5,
        backlogs: 0,
        ...updateData,
        isRegisteredBefore: true,
      };
    }

    // generate new token with updated payload
    const newToken = jwt.sign(
      { id: updatedStudent._id, email: updatedStudent.email, isRegisteredBefore: true },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      token: newToken,
      student: updatedStudent,
      message: "Registration successful",
    });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ message: "Error registering student" });
  }
};

/**
 * @desc    Update student preferences
 * @route   PUT /api/update-preferences
 * @access  Private (requires token)
 */
export const updatePreferences = async (req, res) => {
  try {
    const studentId = req.user?.id;
    if (!studentId) {
      return res.status(400).json({ message: "Student ID missing from token" });
    }

    // If the studentId is not a valid Mongo ObjectId, assume demo-mode
    let student = null;
    if (mongoose.Types.ObjectId.isValid(studentId)) {
      student = await Students.findById(studentId);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
    } else {
      // Demo student fallback
      student = {
        _id: studentId,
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
    }

    // build update object dynamically
    let updateData = {};

    if (req.body.internship !== undefined) {
      updateData.no_of_internships = req.body.internship;
    }

    if (req.body.sector_of_interest !== undefined) {
      updateData.sector_of_interest = JSON.parse(req.body.sector_of_interest);
    }

    if (req.file) {
      const uploaded = await cloudinary.uploader.upload(req.file.path, {
        folder: "resumes",
        resource_type: "raw",
      });

      updateData.resume = {
        url: uploaded.secure_url,
        file_name: req.file.originalname,
      };

      await fs.unlink(req.file.path);
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: "No fields provided for update" });
    }

    let updatedStudent = null;
    if (mongoose.Types.ObjectId.isValid(studentId)) {
      updatedStudent = await Students.findByIdAndUpdate(
        studentId,
        { $set: updateData },
        { new: true }
      );

      if (!updatedStudent) {
        return res.status(404).json({ message: "Student not found" });
      }
    } else {
      // Demo-mode: just merge updateData into the demo student object
      updatedStudent = { ...student, ...updateData };
    }

    const newToken = jwt.sign(
      { id: updatedStudent._id, email: updatedStudent.email, isRegisteredBefore: true },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      token: newToken,
      student: updatedStudent,
      message: "Preferences updated successfully",
    });
  } catch (err) {
    console.error("Update preferences error:", err);
    res.status(500).json({ message: "Error updating preferences" });
  }
};
