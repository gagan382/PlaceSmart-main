import { useState, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import apiClient from "../services/apiClient";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ArrowRight } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { AdminAuthContext } from "../context/AdminAuthContext";
import { CoordinatorAuthContext } from "../context/CoordinatorAuthContext";

export default function UnifiedLogin() {
  const location = useLocation();
  const [selectedRole, setSelectedRole] = useState(location.state?.preselectedRole || null);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  
  const { loginStudent } = useContext(AuthContext);
  const { loginAdmin } = useContext(AdminAuthContext);
  const { loginCoordinator } = useContext(CoordinatorAuthContext);

  const roles = [
    {
      id: "student",
      title: "Student",
      description: "Track placements and apply for jobs",
      color: "#0ea5e9",
      icon: "👨‍🎓",
      redirectPath: "/",
    },
    {
      id: "admin",
      title: "Administrator",
      description: "Manage companies and students",
      color: "#0ea5e9",
      icon: "👨‍💼",
      redirectPath: "/admin",
    },
    {
      id: "coordinator",
      title: "Placement Coordinator",
      description: "Monitor placement statistics",
      color: "#8b5cf6",
      icon: "📊",
      redirectPath: "/coordinator",
    },
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim()) {
      setError("Email is required");
      return;
    }

    if (!form.password) {
      setError("Password is required");
      return;
    }

    setIsLoading(true);

    // Demo credentials for testing without backend
    const demoCredentials = {
      student: { username: "001", password: "student123" },
      admin: { username: "admin@alumni.com", password: "admin123" },
      coordinator: { username: "coordinator@alumni.com", password: "coordinator123" },
    };

    try {
      // Check demo credentials first
      const demoUser = demoCredentials[selectedRole];
      if (
        form.email.trim() === demoUser.username &&
        form.password === demoUser.password
      ) {
        // Demo mode - create a proper JWT structure for decoding
        // Format: header.payload.signature (jwtDecode needs all three parts)
        const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
        const payload = btoa(JSON.stringify({
          id: "demo_" + selectedRole,
          email: demoUser.username,
          role: selectedRole,
          exp: Math.floor(Date.now() / 1000) + 604800 // 7 days
        }));
        const mockToken = header + "." + payload + ".signature";
        
        if (selectedRole === "student") {
          const mockStudent = {
            _id: "demo-student-001",
            rollno: "001",
            name: "Demo Student",
            email: "student@bmsit.ac.in",
            year: 4,
            semester: 8,
            branch: "CSE",
            cgpa: 8.5,
            backlogs: 0,
            no_of_internships: 1,
            sector_of_interest: ["IT", "Finance"],
            isRegisteredBefore: true,
            appliedCompanies: [],
            resume: {
              url: null,
              file_name: null
            }
          };
          await loginStudent(mockToken, mockStudent);
          toast.success("✅ Demo Login Successful!");
          navigate("/home");
        } else if (selectedRole === "admin") {
          const mockAdminData = {
            id: "demo_admin",
            email: "admin@alumni.com",
            name: "Demo Admin",
            role: "admin"
          };
          await loginAdmin(mockToken, mockAdminData);
          toast.success("✅ Demo Login Successful!");
          navigate("/admin");
        } else if (selectedRole === "coordinator") {
          const mockCoordinatorData = {
            id: "demo_coordinator",
            email: "coordinator@alumni.com",
            name: "Demo Coordinator",
            department: "Placements"
          };
          await loginCoordinator(mockToken, mockCoordinatorData);
          toast.success("✅ Demo Login Successful!");
          navigate("/coordinator");
        }
      } else {
        // Try actual backend
        if (selectedRole === "student") {
          const res = await apiClient.post("/auth/login", {
            rollno: form.email.trim(),
            password: form.password,
          });
          await loginStudent(res.data.token);
          toast.success("Student login successful");
          navigate("/home");
        } else if (selectedRole === "admin") {
          const res = await apiClient.post("/admin/login", {
            email: form.email.trim(),
            password: form.password,
          });
          await loginAdmin(res.data.token, res.data.admin);
          toast.success("Admin login successful");
          navigate("/admin");
        } else if (selectedRole === "coordinator") {
          const res = await apiClient.post("/coordinator/login", {
            email: form.email.trim(),
            password: form.password,
          });
          await loginCoordinator(res.data.token, res.data.coordinator);
          toast.success("Coordinator login successful");
          navigate("/coordinator");
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials. Check the demo credentials below.");
    } finally {
      setIsLoading(false);
    }
  };

  const selectedRoleData = roles.find((r) => r.id === selectedRole);

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
        className="w-full max-w-6xl"
      >
        {/* Header */}
        {!selectedRole && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="text-center mb-12"
          >
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-gray-100 mb-3">
              🎓 PlaceSmart
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Campus Placement Management Portal
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 mt-2">
              Select your role to continue
            </p>
          </motion.div>
        )}

        {/* Role Selection - Show only if no role selected */}
        <AnimatePresence mode="wait">
          {!selectedRole ? (
            <motion.div
              key="role-selection"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
            >
              {roles.map((role) => (
                <motion.button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  whileHover={{ scale: 1.05, y: -10 }}
                  whileTap={{ scale: 0.95 }}
                  className="text-left p-8 rounded-2xl border-2 bg-white/80 dark:bg-dark-800/30 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 group"
                  style={{
                    borderColor: role.color + "50",
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-5xl">{role.icon}</div>
                    <ArrowRight
                      className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: role.color }}
                    />
                  </div>
                  <h3
                    className="text-2xl font-bold mb-2"
                    style={{ color: role.color }}
                  >
                    {role.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {role.description}
                  </p>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            /* Login Form - Show when role is selected */
            <motion.div
              key="login-form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md mx-auto"
            >
              <motion.div
                className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 shadow-lg dark:shadow-none rounded-2xl p-8 backdrop-blur-sm"
              >
                {/* Back Button & Role Info */}
                <div className="mb-8 flex items-center justify-between">
                  <motion.button
                    onClick={() => {
                      setSelectedRole(null);
                      setForm({ email: "", password: "" });
                      setError("");
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors"
                  >
                    ← Back
                  </motion.button>
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-lg"
                    style={{ backgroundColor: selectedRoleData.color }}
                  >
                    {selectedRoleData.icon}
                  </div>
                </div>

                {/* Title */}
                <motion.div className="text-center mb-8">
                  <h2
                    className="text-3xl font-bold mb-2"
                    style={{ color: selectedRoleData.color }}
                  >
                    {selectedRoleData.title}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {selectedRoleData.description}
                  </p>
                </motion.div>

                {/* Login Form */}
                <motion.form
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  onSubmit={handleSubmit}
                  className="space-y-5"
                >
                  {/* Email/Roll Number Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {selectedRole === "student" ? "Roll Number" : "Email Address"}
                    </label>
                    <input
                      type={selectedRole === "student" ? "text" : "email"}
                      name="email"
                      placeholder={
                        selectedRole === "student"
                          ? "e.g., 001"
                          : "your.email@example.com"
                      }
                      value={form.email}
                      onChange={handleChange}
                      disabled={isLoading}
                      className="w-full px-4 py-3 border border-gray-300/40 dark:border-gray-700/30 rounded-lg bg-white/80 dark:bg-gray-800/80 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ "--tw-ring-color": selectedRoleData.color + "80" }}
                      required
                    />
                  </div>

                  {/* Password Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Password
                    </label>
                    <input
                      type="password"
                      name="password"
                      placeholder="••••••••"
                      value={form.password}
                      onChange={handleChange}
                      disabled={isLoading}
                      className="w-full px-4 py-3 border border-gray-300/40 dark:border-gray-700/30 rounded-lg bg-white/80 dark:bg-gray-800/80 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ "--tw-ring-color": selectedRoleData.color + "80" }}
                      required
                    />
                  </div>

                  {/* Demo Credentials */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200/50 dark:border-blue-700/30 rounded-lg p-3 text-sm">
                    <p className="font-semibold text-blue-900 dark:text-blue-300 mb-1">
                      Demo Credentials:
                    </p>
                    {selectedRole === "student" && (
                      <p className="text-blue-800 dark:text-blue-400">
                        Roll: <span className="font-mono">001</span> | Pass: any
                      </p>
                    )}
                    {selectedRole === "admin" && (
                      <p className="text-blue-800 dark:text-blue-400">
                        Email: <span className="font-mono">admin@alumni.com</span> | Pass:{" "}
                        <span className="font-mono">admin123</span>
                      </p>
                    )}
                    {selectedRole === "coordinator" && (
                      <p className="text-blue-800 dark:text-blue-400">
                        Email: <span className="font-mono">coordinator@alumni.com</span> | Pass:{" "}
                        <span className="font-mono">coordinator123</span>
                      </p>
                    )}
                  </div>

                  {/* Error Message */}
                  <AnimatePresence>
                    {error && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-red-500 dark:text-red-400 text-sm text-center"
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {/* Login Button */}
                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    whileHover={{ scale: isLoading ? 1 : 1.02 }}
                    whileTap={{ scale: isLoading ? 1 : 0.98 }}
                    className="w-full text-white py-3 px-6 rounded-lg font-medium transition-all duration-300 shadow-lg flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: isLoading
                        ? selectedRoleData.color + "CC"
                        : selectedRoleData.color,
                    }}
                    onMouseEnter={(e) => {
                      if (!isLoading) {
                        e.target.style.backgroundColor =
                          selectedRoleData.color === "#0ea5e9" ? "#0284c7" : "#7c3aed";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isLoading) {
                        e.target.style.backgroundColor = selectedRoleData.color;
                      }
                    }}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Logging in...</span>
                      </>
                    ) : (
                      <span>Login as {selectedRoleData.title}</span>
                    )}
                  </motion.button>
                </motion.form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-12 text-gray-600 dark:text-gray-400 text-sm"
        >
          <p>🔒 All data is encrypted and secure</p>
          <p className="mt-2">
            For support, contact:{" "}
            <span className="font-medium">placement@alumni.com</span>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
