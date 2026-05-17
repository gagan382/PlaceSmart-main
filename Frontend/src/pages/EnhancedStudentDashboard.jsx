import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import apiClient from '../services/apiClient';
import AdvancedResumeAnalyzer from '../components/AdvancedResumeAnalyzer.enhanced';

/**
 * Enhanced Student Dashboard
 * Shows resume analysis, extracted skills, and suitable companies
 */
const EnhancedStudentDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [analysisHistory, setAnalysisHistory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?._id) {
      fetchStudentProfile();
    }
  }, [user?._id]);

  const fetchStudentProfile = async () => {
    try {
      const response = await apiClient.get(`/me`);
      if (response.data.student) {
        // Set analysis history if available
        if (response.data.student.extractedSkills?.length > 0) {
          setAnalysisHistory({
            skills: response.data.student.extractedSkills,
            overallScore: response.data.student.resumeSkillScore || 0,
            skillCount: response.data.student.extractedSkills?.length || 0,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalysisComplete = (analysisResult) => {
    setAnalysisHistory(analysisResult);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <span className="text-5xl">👋</span>
            <div>
              <h1 className="text-4xl font-bold">
                Welcome, {user?.name || 'Student'}!
              </h1>
              <p className="text-blue-100 mt-1">
                Use AI-powered resume analysis to boost your placement chances
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Quick Stats */}
        {analysisHistory && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Skills Card */}
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 font-semibold">Skills Detected</p>
                  <p className="text-4xl font-bold text-blue-600 mt-2">
                    {analysisHistory.skillCount}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    From your latest resume
                  </p>
                </div>
                <span className="text-5xl">⚙️</span>
              </div>
            </div>

            {/* Score Card */}
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 font-semibold">Skill Score</p>
                  <p className="text-4xl font-bold text-green-600 mt-2">
                    {analysisHistory.overallScore}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Overall proficiency
                  </p>
                </div>
                <span className="text-5xl">📊</span>
              </div>
            </div>

            {/* Profile Strength */}
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 font-semibold">Profile Strength</p>
                  <p className="text-4xl font-bold text-purple-600 mt-2">
                    {analysisHistory.overallScore >= 80
                      ? 'Excellent'
                      : analysisHistory.overallScore >= 60
                        ? 'Good'
                        : analysisHistory.overallScore >= 40
                          ? 'Fair'
                          : 'Needs Work'}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Based on skills analysis
                  </p>
                </div>
                <span className="text-5xl">💪</span>
              </div>
            </div>
          </div>
        )}

        {/* Main Resume Analyzer */}
        <AdvancedResumeAnalyzer onAnalysisComplete={handleAnalysisComplete} />

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {/* How It Works */}
          <div className="bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg shadow-md p-6 border border-blue-200">
            <h3 className="text-xl font-bold text-blue-900 mb-4">🔍 How It Works</h3>
            <ul className="space-y-3">
              <li className="flex gap-3">
                <span className="text-2xl">1️⃣</span>
                <div>
                  <p className="font-semibold text-blue-900">Upload Resume</p>
                  <p className="text-sm text-blue-700">
                    Paste your resume text or upload PDF/TXT file
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="text-2xl">2️⃣</span>
                <div>
                  <p className="font-semibold text-blue-900">AI Analysis</p>
                  <p className="text-sm text-blue-700">
                    Advanced NLP extracts all technical skills
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="text-2xl">3️⃣</span>
                <div>
                  <p className="font-semibold text-blue-900">Get Matched</p>
                  <p className="text-sm text-blue-700">
                    See companies that match your skill set
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="text-2xl">4️⃣</span>
                <div>
                  <p className="font-semibold text-blue-900">Improve Chances</p>
                  <p className="text-sm text-blue-700">
                    Get personalized recommendations to boost placement
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {/* Benefits */}
          <div className="bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg shadow-md p-6 border border-purple-200">
            <h3 className="text-xl font-bold text-purple-900 mb-4">
              ✨ Benefits of Analysis
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3">
                <span className="text-2xl">🎯</span>
                <span className="text-purple-900">
                  <span className="font-semibold">Skill Gap Analysis</span>
                  <br />
                  <span className="text-sm">Identify missing in-demand skills</span>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-2xl">🏢</span>
                <span className="text-purple-900">
                  <span className="font-semibold">Company Matching</span>
                  <br />
                  <span className="text-sm">Find suitable hiring companies</span>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-2xl">📊</span>
                <span className="text-purple-900">
                  <span className="font-semibold">Score Tracking</span>
                  <br />
                  <span className="text-sm">Monitor profile improvement over time</span>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-2xl">💡</span>
                <span className="text-purple-900">
                  <span className="font-semibold">Smart Suggestions</span>
                  <br />
                  <span className="text-sm">Get AI recommendations for growth</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Tips Section */}
        <div className="mt-8 bg-yellow-50 border-l-4 border-yellow-400 rounded-lg p-6">
          <div className="flex gap-4">
            <span className="text-3xl">💡</span>
            <div>
              <h3 className="text-lg font-bold text-yellow-900 mb-2">
                Pro Tips for Better Analysis
              </h3>
              <ul className="text-sm text-yellow-800 space-y-1">
                <li>✓ Include specific technical skills and frameworks you've used</li>
                <li>✓ Mention databases, tools, and platforms (MongoDB, Docker, AWS, etc.)</li>
                <li>✓ Highlight real projects and achievements with metrics</li>
                <li>✓ Include relevant certifications and courses</li>
                <li>✓ Add soft skills in context (e.g., "Led team of 5 developers")</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedStudentDashboard;
