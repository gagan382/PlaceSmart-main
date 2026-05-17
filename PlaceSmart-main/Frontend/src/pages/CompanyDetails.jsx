import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  DollarSign,
  Users,
  Calendar,
  BookOpen,
  CheckCircle,
  Loader2,
} from "lucide-react";
import apiClient from "../services/apiClient";

export default function CompanyDetails() {
  const { code } = useParams();
  const [company, setCompany] = useState(null);
  const [error, setError] = useState("");

  // Mock data for demo mode
  const mockCompanies = [
    {
      _id: "1",
      application_code: "GOOGLE2024",
      company_name: "Google",
      job_role: "Software Engineer",
      salary: { min: "25", max: "30", unit: "LPA" },
      location: "Bangalore",
      description: "Join Google's engineering team and work on cutting-edge technologies.",
      openings: 50,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      company_overview: {
        website: "google.com",
        founded: "1998",
        employees: "190000+",
        about: "Google is a multinational technology company specializing in Internet-related services and products."
      },
      eligibility: {
        branches: ["CSE", "ECE", "ISE"],
        min_gpa: 7.0,
        max_backlogs: 0,
        min_internships: 0
      },
      job_description: {
        overview: "Work on innovative solutions in a fast-paced environment.",
        duties_and_responsibilities: [
          "Design and develop scalable software systems",
          "Collaborate with cross-functional teams",
          "Participate in code reviews and technical discussions",
          "Contribute to improving code quality and architecture"
        ]
      },
      required_skills: ["Python", "Java", "System Design", "Problem Solving", "AWS"]
    },
    {
      _id: "2",
      application_code: "AMAZON2024",
      company_name: "Amazon",
      job_role: "SDE-1",
      salary: { min: "20", max: "25", unit: "LPA" },
      location: "Bangalore",
      description: "Build world-class systems at Amazon India.",
      openings: 40,
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
      company_overview: {
        website: "amazon.com",
        founded: "1994",
        employees: "1500000+",
        about: "Amazon is an e-commerce and cloud computing company."
      },
      eligibility: {
        branches: ["CSE", "ISE"],
        min_gpa: 6.5,
        max_backlogs: 0,
        min_internships: 0
      },
      job_description: {
        overview: "Build world-class backend systems at scale.",
        duties_and_responsibilities: [
          "Develop backend services and APIs",
          "Work with AWS and cloud infrastructure",
          "Solve complex distributed systems problems",
          "Mentor junior developers"
        ]
      },
      required_skills: ["Java", "Python", "AWS", "SQL", "System Design"]
    },
    {
      _id: "3",
      application_code: "MICROSOFT2024",
      company_name: "Microsoft",
      job_role: "Software Engineer",
      salary: { min: "22", max: "28", unit: "LPA" },
      location: "Bangalore",
      description: "Work on cloud and enterprise solutions.",
      openings: 35,
      deadline: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
      company_overview: {
        website: "microsoft.com",
        founded: "1975",
        employees: "220000+",
        about: "Microsoft is a software and cloud services company."
      },
      eligibility: {
        branches: ["CSE", "ECE", "ISE"],
        min_gpa: 7.0,
        max_backlogs: 0,
        min_internships: 0
      },
      job_description: {
        overview: "Build next-generation cloud applications.",
        duties_and_responsibilities: [
          "Develop cloud applications using Azure",
          "Work on enterprise software solutions",
          "Collaborate with product teams",
          "Implement cloud-native architectures"
        ]
      },
      required_skills: ["C#", "Azure", "SQL", ".NET", "Cloud Architecture"]
    },
    {
      _id: "4",
      application_code: "INFOSYS2024",
      company_name: "Infosys",
      job_role: "Infosys Associate",
      salary: { min: "3.5", max: "4.5", unit: "LPA" },
      location: "Bangalore",
      description: "Start your IT career with Infosys.",
      openings: 100,
      deadline: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString(),
      company_overview: {
        website: "infosys.com",
        founded: "1981",
        employees: "300000+",
        about: "Infosys is an Indian multinational IT company."
      },
      eligibility: {
        branches: ["CSE", "ECE", "ISE", "MECH"],
        min_gpa: 5.5,
        max_backlogs: 0,
        min_internships: 0
      },
      job_description: {
        overview: "Begin your IT career with comprehensive training programs.",
        duties_and_responsibilities: [
          "Complete comprehensive training in IT fundamentals",
          "Work on diverse client projects",
          "Learn various technologies and tools",
          "Grow within a global organization"
        ]
      },
      required_skills: ["Java", "C++", "Problem Solving", "Communication", "Teamwork"]
    },
    {
      _id: "5",
      application_code: "TCS2024",
      company_name: "TCS",
      job_role: "TCS Ninja",
      salary: { min: "3.2", max: "4", unit: "LPA" },
      location: "Bangalore",
      description: "Join Tata Consultancy Services.",
      openings: 80,
      deadline: new Date(Date.now() + 32 * 24 * 60 * 60 * 1000).toISOString(),
      company_overview: {
        website: "tcs.com",
        founded: "1968",
        employees: "600000+",
        about: "TCS is one of the largest IT services companies in the world."
      },
      eligibility: {
        branches: ["CSE", "ECE", "ISE", "MECH", "CIVIL"],
        min_gpa: 5.8,
        max_backlogs: 0,
        min_internships: 0
      },
      job_description: {
        overview: "Build your career with one of the largest IT services companies.",
        duties_and_responsibilities: [
          "Work on cutting-edge technology projects",
          "Deliver innovative IT solutions to global clients",
          "Collaborate with international teams",
          "Contribute to digital transformation initiatives"
        ]
      },
      required_skills: ["Java", "Python", "Full Stack Development", "Problem Solving", "Agile"]
    }
  ];

  useEffect(() => {
    apiClient
      .get("/companies")
      .then((res) => {
        const found = res.data.find((c) => c.application_code === code);
        if (found) {
          setCompany(found);
        } else {
          setError("Company not found!");
        }
      })
      .catch((err) => {
        console.log("Using mock data for company details");
        // Fallback to mock data
        const found = mockCompanies.find((c) => c.application_code === code);
        if (found) {
          setCompany(found);
        } else {
          setError("Company not found!");
        }
      });
  }, [code]);

  if (error) {
    return (
      <div className="p-6 text-center text-red-600 dark:text-red-400 font-bold text-xl min-h-screen flex items-center justify-center">
        {error}
      </div>
    );
  }

  if (!company) {
    return (
      <div className="p-6 text-center text-gray-800 dark:text-gray-300 text-lg min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin w-8 h-8" />
          Loading company details...
        </div>
      </div>
    );
  }

  const logoUrl = company.company_overview?.website
    ? `https://logo.clearbit.com/${company.company_overview.website.replace(
      /^https?:\/\//,
      ""
    )}`
    : null;

  const initials = company.company_name
    .split(" ")
    .map((w) => w[0])
    .join("");

  const info = [
    {
      label: "Role",
      value: company.job_role || "Not specified",
      icon: (
        <Briefcase className="w-6 h-6 text-primary-600 dark:text-primary-500" />
      ),
    },
    {
      label: "Salary",
      value: company.salary 
        ? `₹${company.salary.min} - ₹${company.salary.max} ${company.salary.unit}`
        : "Not specified",
      icon: (
        <DollarSign className="w-6 h-6 text-green-600 dark:text-green-500" />
      ),
    },
    {
      label: "Openings",
      value: company.openings || "N/A",
      icon: <Users className="w-6 h-6 text-blue-600 dark:text-blue-500" />,
    },
    {
      label: "Deadline",
      value: company.deadline 
        ? new Date(company.deadline).toDateString()
        : "Not specified",
      icon: <Calendar className="w-6 h-6 text-pink-600 dark:text-pink-500" />,
    },
  ];

  const eligibility = company.eligibility || {};
  const jobDesc = company.job_description || {};

  return (
    <div className="p-6 md:p-12 min-h-screen bg-transparent text-gray-900 dark:text-gray-100 flex justify-center max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-4xl w-full bg-white/80 dark:bg-dark-800/30 border border-gray-300/40 dark:border-gray-700/30 rounded-2xl shadow-lg dark:shadow-none overflow-hidden relative"
      >
        {/* Gradient accent bar */}
        <div className="absolute left-0 top-0 h-full w-2 bg-gradient-to-b from-primary-500 to-primary-600 rounded-l-2xl"></div>

        {/* Header with logo */}
        <div className="flex items-center p-6 md:p-10 gap-6 relative z-10 border-b border-gray-300/40 dark:border-gray-700/30">
          <div className="w-24 h-24 rounded-full shadow-xl bg-white dark:bg-white flex items-center justify-center overflow-hidden p-3">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={company.company_name}
                className="w-full h-full object-contain"
                onError={(e) => {
                  const domain = company.company_overview?.website
                    ?.replace(/^https?:\/\//, "")
                    .split("/")[0];
                  if (domain && !e.target.dataset.faviconTried) {
                    e.target.dataset.faviconTried = "1";
                    e.target.src = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
                  }
                }}
              />
            ) : (
              <img
                src={
                  company.company_overview?.website
                    ? `https://www.google.com/s2/favicons?domain=${company.company_overview.website
                      .replace(/^https?:\/\//, "")
                      .split("/")[0]
                    }&sz=128`
                    : ""
                }
                alt={company.company_name}
                className="w-full h-full object-contain"
              />
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-gray-100">
            {company.company_name}
          </h1>
        </div>

        {/* Info Section */}
        <div className="p-6 md:p-10 relative z-10">
          {/* Info boxes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {info.map((item, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.05 }}
                className="flex items-start gap-4 bg-gray-100/50 dark:bg-white/5 rounded-xl p-5 shadow-sm hover:shadow-md border border-gray-300/40 dark:border-gray-700/30"
              >
                {item.icon}
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                    {item.label}
                  </p>
                  <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                    {item.value}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Eligibility Section */}
          <div className="bg-blue-50/70 dark:bg-blue-900/20 border border-blue-200/50 dark:border-blue-700/30 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-bold text-blue-700 dark:text-blue-400 mb-3 flex items-center gap-2">
              <CheckCircle className="text-blue-600 dark:text-blue-500 w-5 h-5" />{" "}
              Eligibility Criteria
            </h2>
            <ul className="list-disc ml-6 text-gray-700 dark:text-gray-300 space-y-2">
              <li>
                <b>Branches:</b> {eligibility.branches?.join(", ") || "All branches"}
              </li>
              <li>
                <b>Minimum GPA:</b> {eligibility.min_gpa || "N/A"}
              </li>
              <li>
                <b>Max Backlogs Allowed:</b> {eligibility.max_backlogs ?? "N/A"}
              </li>
              <li>
                <b>Minimum Internships Required:</b> {eligibility.min_internships ?? "N/A"}
              </li>
            </ul>
          </div>

          {/* Required Skills */}
          {company.required_skills && company.required_skills.length > 0 && (
          <div className="bg-green-50/70 dark:bg-green-900/20 border border-green-200/50 dark:border-green-700/30 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-bold text-green-700 dark:text-green-400 mb-3">
              Required Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {company.required_skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300 px-3 py-1 rounded-full text-sm font-medium border border-green-200/50 dark:border-green-700/30"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
          )}

          {/* Job Description */}
          <div className="bg-pink-50/70 dark:bg-pink-900/20 border border-pink-200/50 dark:border-pink-700/30 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-bold text-pink-700 dark:text-pink-400 mb-3 flex items-center gap-2">
              <BookOpen className="text-pink-600 dark:text-pink-500 w-5 h-5" />{" "}
              Job Description
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-3">
              {jobDesc.overview || company.description || "Join us and make an impact!"}
            </p>
            {jobDesc.duties_and_responsibilities && jobDesc.duties_and_responsibilities.length > 0 && (
            <ul className="list-disc ml-6 text-gray-700 dark:text-gray-300 space-y-2">
              {jobDesc.duties_and_responsibilities.map((duty, idx) => (
                <li key={idx}>{duty}</li>
              ))}
            </ul>
            )}
          </div>

          {/* Company Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="relative bg-gray-100/50 dark:bg-white/5 border border-gray-300/40 dark:border-gray-700/30 rounded-xl p-6 md:p-8 shadow-sm mb-6"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3">
              About {company.company_name}
            </h2>
            <span className="absolute top-4 left-4 text-primary-400 dark:text-primary-300 text-4xl font-serif">
              "
            </span>
            <span className="absolute bottom-4 right-4 text-primary-400 dark:text-primary-300 text-4xl font-serif">
              "
            </span>

            <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed relative z-10 mb-3">
              {company.company_overview.description}
            </p>
            <p className="text-gray-600 dark:text-gray-400 relative z-10">
              <b>Headquarters:</b> {company.company_overview.headquarters}
            </p>
          </motion.div>

          {/* CTA */}
          <a
            href={company.company_overview.website}
            target="_blank"
            rel="noreferrer"
            className="inline-block px-8 py-3 bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 text-white font-semibold rounded-lg shadow transition"
          >
            Visit Website
          </a>
        </div>
      </motion.div>
    </div>
  );
}
