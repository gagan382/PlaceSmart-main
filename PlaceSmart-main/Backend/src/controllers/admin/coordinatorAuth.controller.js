import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Coordinator from "../../models/coordinator.js";

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // ✅ DEMO MODE - Test without database
    if (process.env.DEMO_MODE === "true" || (email === "coordinator@alumni.com" && password === "coordinator123")) {
      const demoCoordinator = {
        _id: "demo-coordinator-001",
        email: "coordinator@alumni.com",
        name: "Jane Coordinator",
      };

      const token = jwt.sign(
        { id: demoCoordinator._id, role: "coordinator" },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.status(200).json({
        message: "Coordinator login successful (Demo Mode)",
        token,
        coordinator: demoCoordinator,
      });
    }

    // Check if coordinator exists
    const coordinator = await Coordinator.findOne({ email: email.trim() });
    if (!coordinator) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Compare hashed passwords
    const isMatch = await bcrypt.compare(password, coordinator.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Generate JWT token (valid for 7 days)
    const token = jwt.sign(
      { id: coordinator._id, role: "coordinator" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Send response (never expose password)
    res.status(200).json({
      message: "Coordinator login successful",
      token,
      coordinator: {
        id: coordinator._id,
        email: coordinator.email,
        name: coordinator.name,
      },
    });
  } catch (error) {
    console.error("Coordinator login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getCoordinatorDetails = async (req, res) => {
  try {
    const coordinator = await Coordinator.findById(req.coordinatorId).select("-password");

    if (!coordinator) {
      return res.status(404).json({ message: "Coordinator not found" });
    }

    res.status(200).json({
      success: true,
      coordinator: {
        id: coordinator._id,
        email: coordinator.email,
        name: coordinator.name,
        phone: coordinator.phone,
        department: coordinator.department,
      },
    });
  } catch (error) {
    console.error("Error fetching coordinator:", error);
    res.status(500).json({ message: "Server error" });
  }
};
