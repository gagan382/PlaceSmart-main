import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Shield, BarChart3, Briefcase } from "lucide-react";

export default function RoleAccessPortal() {
  const navigate = useNavigate();

  const roles = [
    {
      id: "student",
      title: "Student Portal",
      description: "Track your placements, apply for companies, and manage your profile",
      icon: "👨‍🎓",
      benefits: [
        "Browse all companies",
        "Check eligibility",
        "Track applications",
        "View offers",
      ],
      color: "#0ea5e9",
      action: () => navigate("/login", { state: { preselectedRole: "student" } }),
    },
    {
      id: "admin",
      title: "Admin Dashboard",
      description: "Manage companies, students, and evaluate placement results",
      icon: "👨‍💼",
      benefits: [
        "Add companies",
        "Manage students",
        "Evaluate results",
        "Verify eligibility",
      ],
      color: "#0ea5e9",
      action: () => navigate("/login", { state: { preselectedRole: "admin" } }),
    },
    {
      id: "coordinator",
      title: "Coordinator Dashboard",
      description: "Monitor placement statistics and track recruitment activities",
      icon: "📊",
      benefits: [
        "View statistics",
        "Track applications",
        "Analyze trends",
        "Monitor companies",
      ],
      color: "#8b5cf6",
      action: () => navigate("/login", { state: { preselectedRole: "coordinator" } }),
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 100, damping: 10 },
    },
  };

  return (
    <div className="min-h-screen bg-transparent pt-12 pb-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          🎓 PlaceSmart
        </h1>
        <p className="text-2xl text-gray-700 dark:text-gray-200 mb-2">
          Campus Placement Management Portal
        </p>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Select your role to access the dashboard
        </p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8"
      >
        {roles.map((role) => (
          <motion.div
            key={role.id}
            variants={itemVariants}
            className="group"
          >
            <motion.button
              onClick={role.action}
              whileHover={{ scale: 1.05, y: -10 }}
              whileTap={{ scale: 0.95 }}
              className="w-full h-full rounded-2xl border-2 p-8 bg-white/80 dark:bg-dark-800/30 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all duration-300 text-left flex flex-col"
              style={{
                borderColor: role.color + "50",
              }}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="text-6xl mb-2">{role.icon}</div>
                  <h2
                    className="text-2xl md:text-3xl font-bold"
                    style={{ color: role.color }}
                  >
                    {role.title}
                  </h2>
                </div>
                <motion.div
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ArrowRight
                    className="w-8 h-8"
                    style={{ color: role.color }}
                  />
                </motion.div>
              </div>

              {/* Description */}
              <p className="text-gray-700 dark:text-gray-300 mb-6 flex-grow">
                {role.description}
              </p>

              {/* Benefits */}
              <div className="space-y-2 mb-6">
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase">
                  Features:
                </p>
                {role.benefits.map((benefit, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * idx }}
                    className="flex items-center gap-2 text-gray-700 dark:text-gray-300"
                  >
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: role.color }}
                    />
                    {benefit}
                  </motion.div>
                ))}
              </div>

              {/* Button */}
              <motion.div
                className="text-white font-semibold py-3 px-4 rounded-lg text-center transition-all duration-300 flex items-center justify-center gap-2 group/btn"
                style={{ backgroundColor: role.color }}
                whileHover={{
                  backgroundColor:
                    role.color === "#0ea5e9" ? "#0284c7" : "#7c3aed",
                }}
              >
                <span>Login as {role.title.split(" ")[0]}</span>
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </motion.div>
            </motion.button>
          </motion.div>
        ))}
      </motion.div>

      {/* Info Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="max-w-4xl mx-auto mt-20 px-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: <Shield className="w-8 h-8" />,
              title: "Secure",
              description: "Enterprise-grade security with JWT authentication",
            },
            {
              icon: <BarChart3 className="w-8 h-8" />,
              title: "Real-time",
              description: "Live updates and instant notifications",
            },
            {
              icon: <Briefcase className="w-8 h-8" />,
              title: "Professional",
              description: "Built for campus placement management",
            },
          ].map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + idx * 0.1 }}
              className="text-center p-6 bg-white/50 dark:bg-dark-800/20 rounded-xl"
            >
              <div className="text-blue-500 dark:text-blue-400 mb-2 flex justify-center">
                {feature.icon}
              </div>
              <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-1">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="text-center mt-20 text-gray-600 dark:text-gray-400 text-sm"
      >
        <p>© 2024 PlaceSmart. All rights reserved.</p>
        <p className="mt-2">
          For support: <span className="font-medium">placement@alumni.com</span>
        </p>
      </motion.div>
    </div>
  );
}
