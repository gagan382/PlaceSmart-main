import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import Student from "./src/models/student.js";
import Admin from "./src/models/admin.js";
import Coordinator from "./src/models/coordinator.js";

dotenv.config();

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("Connected to MongoDB");

    // Clear existing test data
    await Student.deleteMany({ rollno: "001" });
    await Admin.deleteMany({ email: "admin@alumni.com" });
    await Coordinator.deleteMany({ email: "coordinator@alumni.com" });
    console.log("Cleared existing test data");

    // Create Student (rollno: 001, password: student123)
    const studentPassword = await bcrypt.hash("student123", 10);
    const student = await Student.create({
      rollno: "001",
      name: "John Student",
      email: "student@alumni.com",
      password: studentPassword,
      year: 4,
      semester: 8,
      branch: "CSE",
      cgpa: 8.5,
      backlogs: 0,
      no_of_internships: 1,
      sector_of_interest: ["IT", "Finance"],
      isRegisteredBefore: true,
    });
    console.log("✅ Student created - Credentials: rollno: 001, password: student123");

    // Create Admin (email: admin@alumni.com, password: admin123)
    const adminPassword = await bcrypt.hash("admin123", 10);
    const admin = await Admin.create({
      email: "admin@alumni.com",
      password: adminPassword,
    });
    console.log("✅ Admin created - Credentials: email: admin@alumni.com, password: admin123");

    // Create Coordinator (email: coordinator@alumni.com, password: coordinator123)
    const coordinatorPassword = await bcrypt.hash("coordinator123", 10);
    const coordinator = await Coordinator.create({
      email: "coordinator@alumni.com",
      password: coordinatorPassword,
      name: "Jane Coordinator",
      phone: "9876543210",
      department: "Placement Cell",
    });
    console.log("✅ Coordinator created - Credentials: email: coordinator@alumni.com, password: coordinator123");

    console.log("\n📋 Summary of Test Accounts:");
    console.log("================================");
    console.log("1. STUDENT DASHBOARD");
    console.log("   Roll Number: 001");
    console.log("   Password: student123");
    console.log("");
    console.log("2. ADMIN DASHBOARD");
    console.log("   Email: admin@alumni.com");
    console.log("   Password: admin123");
    console.log("");
    console.log("3. COORDINATOR DASHBOARD");
    console.log("   Email: coordinator@alumni.com");
    console.log("   Password: coordinator123");
    console.log("================================\n");

    await mongoose.connection.close();
    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
