// pages/AdminPage.jsx
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Home, BarChart3, Settings, ChevronRight } from "lucide-react";
import EvaluateResults from "../AdminComponents/EvaluateResults";
import AddCompanyForm from "../AdminComponents/AddCompanyForm";
import StudentDetails from "../AdminComponents/StudentDetails";

export default function AdminPage() {
  const [activeMenu, setActiveMenu] = useState("home");
  const [activeTab, setActiveTab] = useState("overview");
  const [companies, setCompanies] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedCompanyName, setSelectedCompanyName] = useState("");
  const [selectedCompanyCode, setSelectedCompanyCode] = useState("");
  const [stats, setStats] = useState({
    totalCompanies: 0,
    totalApplications: 0,
    placedStudents: 0,
  });

  useEffect(() => {
    const savedCompanies = JSON.parse(localStorage.getItem("companies")) || [];
    const savedApplications =
      JSON.parse(localStorage.getItem("applications")) || [];
    setCompanies(savedCompanies);
    setApplications(savedApplications);
    setStats({
      totalCompanies: savedCompanies.length,
      totalApplications: savedApplications.length,
      placedStudents: savedApplications.filter(app => app.status === "Accepted").length,
    });
  }, []);

  const handleAddCompany = (newCompany) => {
    const updated = [...companies, { ...newCompany, id: Date.now() }];
    setCompanies(updated);
    localStorage.setItem("companies", JSON.stringify(updated));
    setStats(prev => ({ ...prev, totalCompanies: updated.length }));
    alert("✅ Company added successfully!");
  };

  const menuItems = [
    {
      id: "home",
      label: "View Home",
      icon: Home,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
      activeBg: "#0ea5e9",
    },
    {
      id: "stats",
      label: "View Stats",
      icon: BarChart3,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
      activeBg: "#7c3aed",
    },
    {
      id: "mgmt",
      label: "Mgmt Feat",
      icon: Settings,
      color: "text-orange-600 dark:text-orange-400",
      bgColor: "bg-orange-50 dark:bg-orange-900/20",
      activeBg: "#f97316",
    },
  ];

  return (
    <div className="min-h-screen bg-transparent pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Menu */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-1"
          >
            <div className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 rounded-2xl p-6 shadow-lg backdrop-blur-sm sticky top-24">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                Admin Menu
              </h2>
              <div className="space-y-3">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => {
                        setActiveMenu(item.id);
                        setActiveTab("overview");
                      }}
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.95 }}
                      className={`w-full flex items-center gap-3 px-5 py-4 rounded-xl font-semibold transition-all duration-300 group ${
                        activeMenu === item.id
                          ? "text-white shadow-lg"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/30"
                      }`}
                      style={
                        activeMenu === item.id
                          ? { backgroundColor: item.activeBg || "#3b82f6" }
                          : {}
                      }
                    >
                      <Icon className="w-5 h-5" />
                      <span className="flex-1 text-left">{item.label}</span>
                      {activeMenu === item.id && (
                        <ChevronRight className="w-5 h-5" />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-3"
          >
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                Admin Dashboard
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">
                {activeMenu === "home" && "Overview and home management"}
                {activeMenu === "stats" && "View placement statistics and analytics"}
                {activeMenu === "mgmt" && "Manage companies, applications, and students"}
              </p>
            </motion.div>

            {/* Content Sections */}
            
            {/* View Home Section */}
            {activeMenu === "home" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 shadow-lg rounded-2xl p-8 backdrop-blur-sm"
              >
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">
                  Welcome to Admin Dashboard
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-200/50 dark:border-blue-700/30"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Companies
                      </h3>
                      <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                        <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                          {stats.totalCompanies}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Active companies in the system
                    </p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-xl border border-purple-200/50 dark:border-purple-700/30"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Applications
                      </h3>
                      <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                        <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                          {stats.totalApplications}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Total applications received
                    </p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-green-50 dark:bg-green-900/20 p-6 rounded-xl border border-green-200/50 dark:border-green-700/30"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Placed
                      </h3>
                      <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                        <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                          {stats.placedStudents}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Students placed successfully
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* View Stats Section */}
            {activeMenu === "stats" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 shadow-lg rounded-2xl p-8 backdrop-blur-sm"
              >
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">
                  Placement Statistics
                </h2>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-6 rounded-xl border border-blue-200/50 dark:border-blue-700/30">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                        Placement Rate
                      </h3>
                      <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                        {stats.totalApplications > 0
                          ? Math.round(
                              (stats.placedStudents /
                                stats.totalApplications) *
                                100
                            )
                          : 0}
                        %
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        {stats.placedStudents} out of {stats.totalApplications}{" "}
                        placements
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-6 rounded-xl border border-green-200/50 dark:border-green-700/30">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                        Average Package
                      </h3>
                      <p className="text-4xl font-bold text-green-600 dark:text-green-400">
                        ₹8.5 LPA
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        Across all placements
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Management Features Section */}
            {activeMenu === "mgmt" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="space-y-6"
              >
                {/* Sub-tabs */}
                <div className="flex gap-4 flex-wrap">
                  {[
                    { id: "evaluate", label: "Evaluate Results" },
                    { id: "add", label: "Add Company" },
                    { id: "student", label: "Student Details" },
                  ].map((tab) => (
                    <motion.button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                        activeTab === tab.id
                          ? "text-white shadow-lg"
                          : "bg-white/80 dark:bg-dark-800/30 text-gray-700 dark:text-gray-300 border border-gray-300/40 dark:border-gray-700/30 hover:bg-gray-50 dark:hover:bg-gray-700/30"
                      }`}
                      style={
                        activeTab === tab.id
                          ? { backgroundColor: "#0ea5e9" }
                          : {}
                      }
                    >
                      {tab.label}
                    </motion.button>
                  ))}
                </div>

                {/* Tab Content */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 shadow-lg rounded-2xl p-8 backdrop-blur-sm"
                >
                  {activeTab === "evaluate" && (
                    <EvaluateResults
                      companies={companies}
                      applications={applications}
                      selectedCompanyName={selectedCompanyName}
                      setSelectedCompanyName={setSelectedCompanyName}
                      selectedCompanyCode={selectedCompanyCode}
                      setSelectedCompanyCode={setSelectedCompanyCode}
                    />
                  )}
                  {activeTab === "add" && (
                    <AddCompanyForm onAddCompany={handleAddCompany} />
                  )}
                  {activeTab === "student" && <StudentDetails />}
                </motion.div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}