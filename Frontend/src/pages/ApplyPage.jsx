import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useToast } from "../hooks/useToast";
import ToastContainer from "../components/ToastContainer";
import { Loader2, CheckCircle2, AlertCircle, TrendingUp, TrendingDown } from "lucide-react";
import apiClient from "../services/apiClient";

export default function ApplyPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [company, setCompany] = useState(null);
  const [student, setStudent] = useState(null);
  const [AppliedCompanies, setAppliedCompanies] = useState([]);
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [matchScore, setMatchScore] = useState(null);
  const [matchDetails, setMatchDetails] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // Calculate match score between student resume and company requirements
  const calculateMatchScore = (studentSkills, requiredSkills) => {
    if (!studentSkills || !Array.isArray(studentSkills)) return 0;
    if (!requiredSkills || requiredSkills.length === 0) return 75; // Default high score if no requirements

    const normalizedStudentSkills = studentSkills.map(s => 
      typeof s === 'string' ? s.toLowerCase() : (s.skill || '').toLowerCase()
    );
    const normalizedRequired = requiredSkills.map(s => s.toLowerCase());

    // Calculate skill overlap
    const matchedSkills = normalizedRequired.filter(skill =>
      normalizedStudentSkills.some(studentSkill =>
        studentSkill.includes(skill) || skill.includes(studentSkill)
      )
    );

    return Math.round((matchedSkills.length / normalizedRequired.length) * 100);
  };

  // Get company data with required skills
  const getCompaniesWithSkills = () => {
    const mockCompanies = [
      {
        _id: "1",
        application_code: "GOOGLE2024",
        company_name: "Google",
        job_role: "Software Engineer",
        salary: "Rs. 25 LPA",
        location: "Bangalore",
        description: "Join Google's engineering team and work on cutting-edge technologies.",
        required_skills: ["Python", "JavaScript", "System Design", "Data Structures", "Algorithms"],
        job_description: {
          overview: "Design and develop scalable software systems",
          key_points: ["Work on distributed systems", "Full-stack development", "Problem-solving"]
        }
      },
      {
        _id: "2",
        application_code: "AMAZON2024",
        company_name: "Amazon",
        job_role: "SDE-1",
        salary: "Rs. 22 LPA",
        location: "Bangalore",
        description: "Build world-class systems at Amazon India.",
        required_skills: ["Java", "Python", "AWS", "Database Design", "System Design"],
        job_description: {
          overview: "Develop backend services for Amazon platform",
          key_points: ["Cloud infrastructure", "Backend development", "Microservices"]
        }
      },
      {
        _id: "3",
        application_code: "MICROSOFT2024",
        company_name: "Microsoft",
        job_role: "Software Engineer",
        salary: "Rs. 23 LPA",
        location: "Bangalore",
        description: "Work on cloud and enterprise solutions.",
        required_skills: ["C#", ".NET", "Azure", "Cloud Computing", "OOP"],
        job_description: {
          overview: "Build enterprise cloud solutions",
          key_points: ["Azure development", "Enterprise software", "API design"]
        }
      },
      {
        _id: "4",
        application_code: "INFOSYS2024",
        company_name: "Infosys",
        job_role: "Infosys Associate",
        salary: "Rs. 4 LPA",
        location: "Bangalore",
        description: "Start your IT career with Infosys.",
        required_skills: ["Core Java", "Databases", "Communication", "Problem Solving"],
        job_description: {
          overview: "Join as a fresher and grow with Infosys",
          key_points: ["Training program", "Entry-level role", "Career growth"]
        }
      },
      {
        _id: "5",
        application_code: "TCS2024",
        company_name: "TCS",
        job_role: "TCS Ninja",
        salary: "Rs. 3.6 LPA",
        location: "Bangalore",
        description: "Join Tata Consultancy Services.",
        required_skills: ["Java", "SQL", "Communication", "Logical Thinking"],
        job_description: {
          overview: "Start your journey with TCS Ninja program",
          key_points: ["Structured training", "Global exposure", "Tech foundation"]
        }
      }
    ];
    return mockCompanies;
  };

  useEffect(() => {
    const mockCompanies = getCompaniesWithSkills();

    apiClient
      .get("/companies")
      .then((res) => {
        const found = res.data.find((c) => c.application_code === code);
        if (found) {
          setCompany(found);
          // Calculate match if student exists
          const storedStudent = JSON.parse(localStorage.getItem("student"));
          if (storedStudent?.resumeAnalysis?.extracted_skills) {
            const score = calculateMatchScore(
              storedStudent.resumeAnalysis.extracted_skills,
              found.required_skills || []
            );
            setMatchScore(score);
            setMatchDetails({
              studentSkills: (storedStudent.resumeAnalysis.extracted_skills || []).slice(0, 5),
              requiredSkills: found.required_skills || [],
              jobDescription: found.job_description
            });
          }
        }
        if (!found) {
          toast.error("Company not found!");
        }
      })
      .catch((err) => {
        const found = mockCompanies.find((c) => c.application_code === code);
        if (found) {
          setCompany(found);
          // Calculate match in demo mode
          const storedStudent = JSON.parse(localStorage.getItem("student"));
          if (storedStudent?.resumeAnalysis?.extracted_skills) {
            const score = calculateMatchScore(
              storedStudent.resumeAnalysis.extracted_skills,
              found.required_skills || []
            );
            setMatchScore(score);
            setMatchDetails({
              studentSkills: (storedStudent.resumeAnalysis.extracted_skills || []).slice(0, 5),
              requiredSkills: found.required_skills || [],
              jobDescription: found.job_description
            });
          } else {
            // Demo student without resume analysis
            setMatchScore(75);
            setMatchDetails({
              studentSkills: [],
              requiredSkills: found.required_skills || [],
              jobDescription: found.job_description
            });
          }
        } else {
          toast.error("Company not found!");
        }
      })
      .finally(() => setLoading(false));

    const storedStudent = JSON.parse(localStorage.getItem("student"));
    setStudent(storedStudent);
  }, [code]);

  const handleConfirm = async () => {
    // If match score is low and warning not shown, show warning first
    if (matchScore !== null && matchScore < 40 && !showConfirmDialog) {
      setShowConfirmDialog(true);
      return;
    }

    setSubmitting(true);

    try {
      // Try real API first, fall back to demo mode
      let applicationId = null;
      
      try {
        const res = await apiClient.post("/apply", {
          companyId: company._id,
        });
        if (res.data.success) {
          applicationId = res.data.applicationId;
        }
      } catch (apiErr) {
        // Backend unavailable - use demo mode
        console.log("Using demo mode for application");
        applicationId = "demo_app_" + Date.now();
      }

      // Update applied companies in localStorage
      const applied = JSON.parse(localStorage.getItem("appliedCompanies")) || [];
      if (!applied.includes(code)) {
        applied.push(code);
        localStorage.setItem("appliedCompanies", JSON.stringify(applied));
      }
      setAppliedCompanies(applied);

      toast.success("✅ Application submitted successfully!");

      setTimeout(() => {
        navigate("/confirmation", {
          state: {
            company,
            applicationId: applicationId,
            matchScore: matchScore
          },
        });
      }, 500);
    } catch (error) {
      console.error("Error applying:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Failed to submit application. Please try again.";
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
      setShowConfirmDialog(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent">
        <Loader2 className="w-12 h-12 text-primary-500 dark:text-primary-400 animate-spin" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/80 dark:bg-dark-800/30 border border-red-500/40 dark:border-red-500/30 rounded-2xl p-10 text-center max-w-md shadow-lg dark:shadow-none"
        >
          <h2 className="text-xl font-bold text-red-600 dark:text-red-400 mb-4">
            Company not found!
          </h2>
          <button
            onClick={() => navigate("/companies-for-you")}
            className="bg-primary-600 dark:bg-primary-500 text-white px-6 py-2 rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 transition shadow-sm"
          >
            Back to Companies
          </button>
        </motion.div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent">
        <Loader2 className="w-12 h-12 text-primary-500 dark:text-primary-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-12 min-h-screen flex items-center justify-center bg-transparent text-gray-900 dark:text-gray-100 max-w-7xl mx-auto">
      <ToastContainer toasts={toast.toasts} removeToast={toast.removeToast} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
        className="bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 shadow-lg dark:shadow-none rounded-2xl max-w-2xl w-full p-8 backdrop-blur-sm"
      >
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 text-center">
          Confirm Your Application
        </h1>

        {/* Student Info */}
        <div className="mb-6 border border-gray-300/40 dark:border-gray-700/30 rounded-xl p-4 bg-gray-100/50 dark:bg-white/5">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Your Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-gray-700 dark:text-gray-300 text-sm">
            <p>
              <b>Name:</b> {student.name}
            </p>
            <p>
              <b>Email:</b> {student.email}
            </p>
            <p>
              <b>Branch:</b> {student.branch}
            </p>
            <p>
              <b>Year:</b> {student.year}
            </p>
            <p>
              <b>CGPA:</b> {student.cgpa}
            </p>
            <p>
              <b>Backlogs:</b> {student.backlogs}
            </p>
            <p>
              <b>No. of Internships:</b> {student.no_of_internships || 0}
            </p>
          </div>

          {student.resume?.url ? (
            <a
              href={student.resume.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block bg-primary-600 dark:bg-primary-500 text-white text-sm px-4 py-2 rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 transition shadow-sm"
            >
              Preview Resume
            </a>
          ) : (
            <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 italic">
              No resume uploaded.
            </p>
          )}

          <p className="text-gray-600 dark:text-gray-400 text-xs mt-3 italic">
            <b>
              If any detail is incorrect, click below to update your details.
            </b>
          </p>

          <button
            onClick={() =>
              navigate("/update-preferences", {
                state: { from: location.pathname },
              })
            }
            className="mt-3 bg-primary-600 dark:bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 transition text-sm shadow-sm"
          >
            Update Details
          </button>
        </div>

        {/* Resume Match Analysis */}
        {matchScore !== null && (
          <div className={`mb-6 border rounded-xl p-4 ${
            matchScore >= 60 
              ? 'bg-green-100/50 dark:bg-green-500/10 border-green-300/40 dark:border-green-500/30'
              : matchScore >= 40
              ? 'bg-yellow-100/50 dark:bg-yellow-500/10 border-yellow-300/40 dark:border-yellow-500/30'
              : 'bg-red-100/50 dark:bg-red-500/10 border-red-300/40 dark:border-red-500/30'
          }`}>
            <div className="flex items-start gap-3">
              {matchScore >= 60 ? (
                <TrendingUp className={`w-5 h-5 mt-1 ${
                  matchScore >= 60 ? 'text-green-600 dark:text-green-400' : ''
                }`} />
              ) : (
                <AlertCircle className={`w-5 h-5 mt-1 ${
                  matchScore >= 40 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'
                }`} />
              )}
              <div className="flex-1">
                <h3 className={`font-semibold mb-2 ${
                  matchScore >= 60 
                    ? 'text-green-900 dark:text-green-100'
                    : matchScore >= 40
                    ? 'text-yellow-900 dark:text-yellow-100'
                    : 'text-red-900 dark:text-red-100'
                }`}>
                  Skills Match: <span className="text-2xl font-bold">{matchScore}%</span>
                </h3>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-3">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      matchScore >= 60
                        ? 'bg-green-500'
                        : matchScore >= 40
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${matchScore}%` }}
                  />
                </div>
                
                {matchDetails && (
                  <div className="text-sm space-y-2">
                    {matchScore >= 60 && (
                      <p className="text-green-800 dark:text-green-200">
                        ✅ Great match! Your skills align well with the job requirements.
                      </p>
                    )}
                    {matchScore >= 40 && matchScore < 60 && (
                      <p className="text-yellow-800 dark:text-yellow-200">
                        ⚠️ Moderate match. Consider developing the missing skills listed below.
                      </p>
                    )}
                    {matchScore < 40 && (
                      <p className="text-red-800 dark:text-red-200">
                        ❌ Low match. You may not be well-positioned for this role.
                      </p>
                    )}
                    
                    {matchDetails.requiredSkills.length > 0 && (
                      <div>
                        <p className="font-semibold mt-2">Required Skills:</p>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {matchDetails.requiredSkills.map((skill, idx) => (
                            <span
                              key={idx}
                              className={`px-2 py-1 rounded text-xs font-medium ${
                                matchDetails.studentSkills.some(s =>
                                  (typeof s === 'string' ? s : s.skill).toLowerCase()
                                    .includes(skill.toLowerCase())
                                )
                                  ? 'bg-green-200 dark:bg-green-500/30 text-green-800 dark:text-green-200'
                                  : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                              }`}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Low Match Warning Dialog */}
        {showConfirmDialog && matchScore !== null && matchScore < 40 && (
          <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-dark-800 border border-red-300/40 dark:border-red-500/30 rounded-2xl p-8 max-w-md w-full shadow-2xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                <h2 className="text-xl font-bold text-red-600 dark:text-red-400">
                  Low Skills Match
                </h2>
              </div>
              
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Your resume only matches {matchScore}% of the job requirements. 
                You may want to build additional skills before applying.
              </p>

              {matchDetails?.requiredSkills.length > 0 && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-500/10 rounded-lg">
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
                    Skills to develop:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {matchDetails.requiredSkills
                      .filter(skill =>
                        !matchDetails.studentSkills.some(s =>
                          (typeof s === 'string' ? s : s.skill).toLowerCase()
                            .includes(skill.toLowerCase())
                        )
                      )
                      .slice(0, 3)
                      .map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-red-200 dark:bg-red-500/30 text-red-800 dark:text-red-200 rounded text-xs font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmDialog(false)}
                  className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100 px-4 py-2 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={submitting}
                  className="flex-1 bg-red-600 dark:bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition font-medium disabled:opacity-70"
                >
                  {submitting ? 'Applying...' : 'Apply Anyway'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Application Confirmation */}
        <div className="text-center">
          <p className="text-gray-700 dark:text-gray-300 mb-6">
            Are you sure you want to apply for{" "}
            <span className="font-semibold text-primary-600 dark:text-primary-400">
              {company.job_role}
            </span>{" "}
            at{" "}
            <span className="font-semibold text-primary-600 dark:text-primary-400">
              {company.company_name}
            </span>
            ?
          </p>

          <div className="flex justify-center gap-4">
            <motion.button
              whileHover={{ scale: submitting ? 1 : 1.05 }}
              whileTap={{ scale: submitting ? 1 : 0.95 }}
              onClick={handleConfirm}
              disabled={submitting}
              className={`bg-primary-600 dark:bg-primary-500 text-white px-6 py-3 rounded-lg transition flex items-center gap-2 shadow-sm ${submitting
                  ? "opacity-70 cursor-not-allowed"
                  : "hover:bg-primary-700 dark:hover:bg-primary-600"
                }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Applying...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Yes, Apply</span>
                </>
              )}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(-1)}
              disabled={submitting}
              className="bg-gray-200/50 dark:bg-white/10 text-gray-700 dark:text-gray-300 px-6 py-3 rounded-lg hover:bg-gray-300/50 dark:hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
