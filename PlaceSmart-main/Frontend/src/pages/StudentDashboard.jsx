import { useState, useEffect, useContext } from "react";
import { motion } from "framer-motion";
import { Briefcase, CheckCircle, Clock, TrendingUp, Building2, Award } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

export default function StudentDashboard() {
  const { student } = useContext(AuthContext);
  const [stats, setStats] = useState({
    appliedCount: 0,
    acceptedCount: 0,
    interviewCount: 0,
    placedStatus: false,
  });
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    // Mock student data
    const mockStats = {
      appliedCount: 8,
      acceptedCount: 2,
      interviewCount: 3,
      placedStatus: true,
    };
    setStats(mockStats);

    const mockApplications = [
      { id: 1, company: "Google", status: "Accepted", appliedDate: "2024-01-15", rounds: "4/4 Completed" },
      { id: 2, company: "Microsoft", status: "Interview", appliedDate: "2024-01-20", rounds: "2/4 Completed" },
      { id: 3, company: "Amazon", status: "Rejected", appliedDate: "2024-01-22", rounds: "1/4 Completed" },
      { id: 4, company: "Infosys", status: "Accepted", appliedDate: "2024-01-25", rounds: "3/4 Completed" },
      { id: 5, company: "TCS", status: "Interview", appliedDate: "2024-02-01", rounds: "1/4 Completed" },
      { id: 6, company: "Accenture", status: "Applied", appliedDate: "2024-02-05", rounds: "0/4 Completed" },
      { id: 7, company: "Deloitte", status: "Applied", appliedDate: "2024-02-08", rounds: "0/4 Completed" },
      { id: 8, company: "Goldman Sachs", status: "Interview", appliedDate: "2024-02-10", rounds: "3/4 Completed" },
    ];
    setApplications(mockApplications);
  }, []);

  const StatCard = ({ icon: Icon, title, value, color, subtext }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 rounded-xl p-6 shadow-lg"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-2">{value}</p>
          {subtext && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtext}</p>}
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
      case "Interview":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
      case "Applied":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Accepted":
        return <CheckCircle className="w-4 h-4" />;
      case "Interview":
        return <Clock className="w-4 h-4" />;
      case "Applied":
        return <Briefcase className="w-4 h-4" />;
      case "Rejected":
        return <TrendingUp className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-transparent p-6 pt-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Your Placement Dashboard
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Welcome back, <span className="font-semibold">{student?.name || "Student"}</span>! Track your placement progress.
          </p>
        </motion.div>

        {/* Placement Status Banner */}
        {stats.placedStatus && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 border-2 border-green-300 dark:border-green-700 rounded-xl p-6 shadow-lg"
          >
            <div className="flex items-center gap-4">
              <Award className="w-8 h-8 text-green-600 dark:text-green-400" />
              <div>
                <h2 className="text-2xl font-bold text-green-900 dark:text-green-100">🎉 Congratulations!</h2>
                <p className="text-green-800 dark:text-green-300">You have been placed at Google with a package of ₹30 LPA</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Statistics Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <StatCard
            icon={Briefcase}
            title="Applications Sent"
            value={stats.appliedCount}
            color="#0ea5e9"
            subtext="Total companies"
          />
          <StatCard
            icon={CheckCircle}
            title="Offers Received"
            value={stats.acceptedCount}
            color="#10b981"
            subtext="Interview cleared"
          />
          <StatCard
            icon={Clock}
            title="In Interview"
            value={stats.interviewCount}
            color="#f59e0b"
            subtext="Awaiting results"
          />
          <StatCard
            icon={Building2}
            title="Profile Views"
            value="234"
            color="#8b5cf6"
            subtext="By companies"
          />
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex gap-4 mb-6 flex-wrap"
        >
          {[
            { id: "overview", label: "Overview" },
            { id: "applications", label: "My Applications" },
            { id: "profile", label: "Profile Status" },
            { id: "resources", label: "Prep Resources" },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === tab.id
                  ? "text-white shadow-lg"
                  : "bg-white/80 dark:bg-dark-800/30 text-gray-700 dark:text-gray-300 border border-gray-300/40 dark:border-gray-700/30 hover:bg-gray-50 dark:hover:bg-gray-700/30"
              }`}
              style={activeTab === tab.id ? { backgroundColor: "#0ea5e9" } : {}}
              whileHover={{ scale: activeTab === tab.id ? 1.05 : 1.02 }}
              whileTap={{ scale: 0.95 }}
            >
              {tab.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Content Area */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 rounded-2xl p-8 shadow-lg"
        >
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Application Pipeline</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-200/50 dark:border-blue-700/30">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">Conversion Rate</h3>
                  <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">25%</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Offers from applications</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-xl border border-green-200/50 dark:border-green-700/30">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">Interview Rate</h3>
                  <p className="text-4xl font-bold text-green-600 dark:text-green-400">37.5%</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Interviews out of applications</p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-xl border border-purple-200/50 dark:border-purple-700/30">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">Next Steps</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Focus on Goldman Sachs interview - Round 4 coming soon</p>
                </div>
              </div>
            </div>
          )}

          {/* Applications Tab */}
          {activeTab === "applications" && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">My Applications</h2>
              <div className="space-y-4">
                {applications.map((app) => (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 bg-gray-50 dark:bg-gray-700/20 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/40 transition-colors border border-gray-200/50 dark:border-gray-600/30"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{app.company}</h3>
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeColor(app.status)}`}>
                            {getStatusIcon(app.status)}
                            {app.status}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
                          <span>Applied: {app.appliedDate}</span>
                          <span>Progress: {app.rounds}</span>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                      >
                        View Details
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Profile Status Tab */}
          {activeTab === "profile" && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Profile Completion</h2>
              <div className="space-y-4">
                {[
                  { name: "Basic Information", completed: true },
                  { name: "Academic Details", completed: true },
                  { name: "Resume Upload", completed: true },
                  { name: "Skills & Preferences", completed: true },
                  { name: "Experience", completed: false },
                  { name: "Projects", completed: false },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/20 rounded-lg">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center ${item.completed ? 'bg-green-500' : 'bg-gray-400'}`}>
                      {item.completed && <CheckCircle className="w-5 h-5 text-white" />}
                    </div>
                    <span className="flex-1 text-gray-900 dark:text-gray-100">{item.name}</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{item.completed ? "Done" : "Pending"}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resources Tab */}
          {activeTab === "resources" && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Preparation Resources</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { title: "DSA Preparation", link: "/resources/dsa-prep", color: "#0ea5e9" },
                  { title: "Placement Prep", link: "/resources/placement-prep", color: "#10b981" },
                  { title: "HR & Soft Skills", link: "/resources/hr-tr", color: "#f59e0b" },
                  { title: "Communication", link: "/resources/communication", color: "#8b5cf6" },
                  { title: "Technical Concepts", link: "/resources/technical-concepts", color: "#ef4444" },
                  { title: "Company Profiles", link: "/resources/product-companies", color: "#06b6d4" },
                ].map((resource, idx) => (
                  <motion.a
                    key={idx}
                    href={resource.link}
                    whileHover={{ scale: 1.05 }}
                    className="p-6 rounded-xl border-2 text-center cursor-pointer transition-all"
                    style={{
                      backgroundColor: resource.color + "10",
                      borderColor: resource.color + "50",
                    }}
                  >
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">{resource.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Explore resources →</p>
                  </motion.a>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
