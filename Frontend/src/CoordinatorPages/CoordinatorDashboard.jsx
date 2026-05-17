import { useState, useEffect, useContext } from "react";
import { motion } from "framer-motion";
import { BarChart3, Users, Briefcase, TrendingUp, CheckCircle, Clock, AlertCircle, Home, Settings, ChevronRight } from "lucide-react";
import { CoordinatorAuthContext } from "../context/CoordinatorAuthContext";

export default function CoordinatorDashboard() {
  const { coordinator } = useContext(CoordinatorAuthContext);
  const [activeMenu, setActiveMenu] = useState("home");
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalApplications: 0,
    placedStudents: 0,
    activeCompanies: 0,
  });
  const [recentApplications, setRecentApplications] = useState([]);

  useEffect(() => {
    // Fetch placement statistics
    const mockStats = {
      totalStudents: 450,
      totalApplications: 1230,
      placedStudents: 180,
      activeCompanies: 15,
    };
    setStats(mockStats);

    // Fetch recent applications
    const mockApplications = [
      { id: 1, student: "John Doe", company: "Google", status: "Accepted", date: "2024-02-10" },
      { id: 2, student: "Jane Smith", company: "Microsoft", status: "Pending", date: "2024-02-09" },
      { id: 3, student: "Mike Johnson", company: "Amazon", status: "Rejected", date: "2024-02-08" },
      { id: 4, student: "Sarah Wilson", company: "Infosys", status: "Accepted", date: "2024-02-07" },
      { id: 5, student: "Tom Brown", company: "TCS", status: "Interview", date: "2024-02-06" },
    ];
    setRecentApplications(mockApplications);
  }, []);

  const menuItems = [
    {
      id: "home",
      label: "View Home",
      icon: Home,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
    },
    {
      id: "stats",
      label: "View Stats",
      icon: BarChart3,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
    },
    {
      id: "mgmt",
      label: "Mgmt Feat",
      icon: Settings,
      color: "text-orange-600 dark:text-orange-400",
      bgColor: "bg-orange-50 dark:bg-orange-900/20",
    },
  ];

  const StatCard = ({ icon: Icon, title, value, color }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 rounded-xl p-6 shadow-lg"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-2">{value}</p>
        </div>
        <div className="p-4 rounded-full" style={{ backgroundColor: color + "20" }}>
          <Icon className="w-6 h-6" style={{ color }} />
        </div>
      </div>
    </motion.div>
  );

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "Accepted":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
      case "Rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
      case "Pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
      case "Interview":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Accepted":
        return <CheckCircle className="w-4 h-4" />;
      case "Pending":
        return <Clock className="w-4 h-4" />;
      case "Interview":
        return <BarChart3 className="w-4 h-4" />;
      case "Rejected":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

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
                Coordinator Menu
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
                          ? { backgroundColor: "#8b5cf6" }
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
              transition={{ delay: 0.1 }}
              className="mb-8"
            >
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Placement Coordinator Dashboard
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">
                Welcome, <span className="font-semibold">{coordinator?.name || "Coordinator"}</span>! 
                {activeMenu === "home" && " Monitor and oversee all placement activities"}
                {activeMenu === "stats" && " View placement statistics and performance analytics"}
                {activeMenu === "mgmt" && " Manage applications, students, and companies"}
              </p>
            </motion.div>

            {/* View Home Section */}
            {activeMenu === "home" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="space-y-6"
              >
                {/* Statistics Grid */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                >
                  <StatCard
                    icon={Users}
                    title="Total Students"
                    value={stats.totalStudents}
                    color="#0ea5e9"
                  />
                  <StatCard
                    icon={Briefcase}
                    title="Active Companies"
                    value={stats.activeCompanies}
                    color="#8b5cf6"
                  />
                  <StatCard
                    icon={TrendingUp}
                    title="Total Applications"
                    value={stats.totalApplications}
                    color="#f59e0b"
                  />
                  <StatCard
                    icon={CheckCircle}
                    title="Placed Students"
                    value={stats.placedStudents}
                    color="#10b981"
                  />
                </motion.div>

                {/* Dashboard Overview */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 rounded-2xl p-8 shadow-lg"
                >
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                    Dashboard Overview
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-6 rounded-xl border border-blue-200/50 dark:border-blue-700/30">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                        Placement Rate
                      </h3>
                      <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">40%</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        180 out of 450 students placed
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
                        Across all students
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* View Stats Section */}
            {activeMenu === "stats" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="space-y-6"
              >
                {/* Sub-tabs for stats */}
                <div className="flex gap-4 flex-wrap">
                  {[
                    { id: "overview", label: "Overview" },
                    { id: "applications", label: "Recent Applications" },
                    { id: "students", label: "Student Analytics" },
                  ].map((tab) => (
                    <motion.button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                        activeTab === tab.id
                          ? "text-white shadow-lg"
                          : "bg-white/80 dark:bg-dark-800/30 text-gray-700 dark:text-gray-300 border border-gray-300/40 dark:border-gray-700/30 hover:bg-gray-50 dark:hover:bg-gray-700/30"
                      }`}
                      style={activeTab === tab.id ? { backgroundColor: "#8b5cf6" } : {}}
                      whileHover={{ scale: activeTab === tab.id ? 1.05 : 1.02 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {tab.label}
                    </motion.button>
                  ))}
                </div>

                {/* Stats Content */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 rounded-2xl p-8 shadow-lg"
                >
                  {/* Overview Tab */}
                  {activeTab === "overview" && (
                    <div className="space-y-6">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        Statistics Overview
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-6 rounded-xl border border-blue-200/50 dark:border-blue-700/30">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                            Placement Rate
                          </h3>
                          <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">40%</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                            180 out of 450 students placed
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
                            Across all students
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Recent Applications Tab */}
                  {activeTab === "applications" && (
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                        Recent Applications
                      </h2>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-gray-300/40 dark:border-gray-700/30">
                              <th className="text-left py-4 px-4 font-semibold text-gray-900 dark:text-gray-100">
                                Student
                              </th>
                              <th className="text-left py-4 px-4 font-semibold text-gray-900 dark:text-gray-100">
                                Company
                              </th>
                              <th className="text-left py-4 px-4 font-semibold text-gray-900 dark:text-gray-100">
                                Status
                              </th>
                              <th className="text-left py-4 px-4 font-semibold text-gray-900 dark:text-gray-100">
                                Date
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {recentApplications.map((app) => (
                              <tr
                                key={app.id}
                                className="border-b border-gray-200/40 dark:border-gray-700/30 hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors"
                              >
                                <td className="py-4 px-4 text-gray-900 dark:text-gray-100">
                                  {app.student}
                                </td>
                                <td className="py-4 px-4 text-gray-900 dark:text-gray-100">
                                  {app.company}
                                </td>
                                <td className="py-4 px-4">
                                  <span
                                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeColor(
                                      app.status
                                    )}`}
                                  >
                                    {getStatusIcon(app.status)}
                                    {app.status}
                                  </span>
                                </td>
                                <td className="py-4 px-4 text-gray-600 dark:text-gray-400">
                                  {app.date}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Student Analytics Tab */}
                  {activeTab === "students" && (
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                        Student Analytics
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-200/50 dark:border-blue-700/30">
                          <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">
                            Total Registered
                          </h3>
                          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                            450
                          </p>
                        </div>
                        <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-xl border border-purple-200/50 dark:border-purple-700/30">
                          <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">
                            Currently Active
                          </h3>
                          <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                            380
                          </p>
                        </div>
                        <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-xl border border-indigo-200/50 dark:border-indigo-700/30">
                          <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">
                            Avg CGPA
                          </h3>
                          <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                            7.8
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}

            {/* Management Features Section */}
            {activeMenu === "mgmt" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="space-y-6"
              >
                {/* Sub-tabs for management */}
                <div className="flex gap-4 flex-wrap">
                  {[
                    { id: "companies", label: "Company Info" },
                    { id: "students", label: "Student Management" },
                  ].map((tab) => (
                    <motion.button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                        activeTab === tab.id
                          ? "text-white shadow-lg"
                          : "bg-white/80 dark:bg-dark-800/30 text-gray-700 dark:text-gray-300 border border-gray-300/40 dark:border-gray-700/30 hover:bg-gray-50 dark:hover:bg-gray-700/30"
                      }`}
                      style={activeTab === tab.id ? { backgroundColor: "#8b5cf6" } : {}}
                      whileHover={{ scale: activeTab === tab.id ? 1.05 : 1.02 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {tab.label}
                    </motion.button>
                  ))}
                </div>

                {/* Management Content */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 rounded-2xl p-8 shadow-lg"
                >
                  {/* Company Info Tab */}
                  {activeTab === "companies" && (
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                        Company Information
                      </h2>
                      <div className="space-y-4">
                        {[
                          {
                            name: "Google",
                            positions: 5,
                            salaryRange: "₹30-40 LPA",
                            dept: "Engineering",
                          },
                          {
                            name: "Microsoft",
                            positions: 3,
                            salaryRange: "₹25-35 LPA",
                            dept: "Software",
                          },
                          {
                            name: "Amazon",
                            positions: 8,
                            salaryRange: "₹20-30 LPA",
                            dept: "Operations",
                          },
                          {
                            name: "Infosys",
                            positions: 12,
                            salaryRange: "₹8-12 LPA",
                            dept: "IT Services",
                          },
                          {
                            name: "TCS",
                            positions: 10,
                            salaryRange: "₹7-11 LPA",
                            dept: "IT Services",
                          },
                        ].map((company, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/20 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/40 transition-colors"
                          >
                            <div>
                              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                                {company.name}
                              </h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {company.dept}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-gray-900 dark:text-gray-100">
                                {company.positions} Positions
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {company.salaryRange}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Student Management Tab */}
                  {activeTab === "students" && (
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                        Student Management
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-200/50 dark:border-blue-700/30">
                          <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">
                            Total Registered
                          </h3>
                          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                            450
                          </p>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-xl border border-green-200/50 dark:border-green-700/30">
                          <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">
                            Placed Students
                          </h3>
                          <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                            180
                          </p>
                        </div>
                        <div className="bg-orange-50 dark:bg-orange-900/20 p-6 rounded-xl border border-orange-200/50 dark:border-orange-700/30">
                          <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">
                            Pending Applications
                          </h3>
                          <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                            270
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                          Top Performers
                        </h3>
                        {[
                          { name: "Alice Kumar", cgpa: 9.2, placements: 2 },
                          { name: "Bharath Singh", cgpa: 8.9, placements: 1 },
                          { name: "Chetana Sharma", cgpa: 8.7, placements: 1 },
                          { name: "Deepak Patel", cgpa: 8.5, placements: 1 },
                        ].map((student, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200/30 dark:border-blue-700/30"
                          >
                            <div>
                              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                                {student.name}
                              </h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                CGPA: {student.cgpa}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="inline-block px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 rounded-full text-sm font-medium">
                                {student.placements}{" "}
                                {student.placements === 1
                                  ? "Placement"
                                  : "Placements"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
