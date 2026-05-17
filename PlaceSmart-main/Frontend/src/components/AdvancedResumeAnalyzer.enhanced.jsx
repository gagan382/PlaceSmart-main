import React, { useState, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import apiClient from '../services/apiClient';
import { Loader, CheckCircle, AlertCircle, BarChart3, Zap } from 'lucide-react';

/**
 * Enhanced Resume Analyzer with TF-IDF matching, detailed company view, and improved UX
 */
const AdvancedResumeAnalyzer = ({ onAnalysisComplete }) => {
  const { user } = useAuth();
  const toast = useToast();

  // UI State
  const [resumeText, setResumeText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('skills');
  const [expandedCompany, setExpandedCompany] = useState(null);

  // Data State
  const [analysisResult, setAnalysisResult] = useState(null);
  const [companies, setCompanies] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);

  /**
   * Analyze resume text via Python ML service
   */
  const analyzeResumeText = useCallback(async (text) => {
    try {
      setIsAnalyzing(true);
      setUploadProgress(30);

      const response = await apiClient.post('/ml-analysis/analyze-resume', {
        resumeText: text,
        studentId: user?.id,
      });

      if (!response.data.success) {
        toast.error(response.data.message || 'Analysis failed');
        return;
      }

      setUploadProgress(70);

      const { skills, overall_score, summary } = response.data;

      // Set analysis result
      setAnalysisResult({
        skills: skills || [],
        overallScore: overall_score || 0,
        summary: summary || 'Resume analyzed successfully',
      });

      setUploadProgress(85);

      // Fetch company recommendations
      const compassResponse = await apiClient.post('/ml-analysis/get-companies', {
        overall_score: overall_score || 0,
        extracted_skills: skills || [],
        resumeText: text,
      });

      if (compassResponse.data.success) {
        setCompanies(compassResponse.data.companies);
      }

      setUploadProgress(100);

      // Call parent callback
      if (onAnalysisComplete) {
        onAnalysisComplete({
          skills,
          overallScore: overall_score,
          companies: compassResponse.data.companies,
          summary,
        });
      }

      toast.success('✅ Resume analyzed successfully!');
      setActiveTab('skills');
    } catch (err) {
      console.error('Analysis Error:', err);
      const message = err.response?.data?.message || 'Analysis failed. Please try again.';
      toast.error(message);
    } finally {
      setIsAnalyzing(false);
      setUploadProgress(0);
    }
  }, [user?.id, onAnalysisComplete, toast]);

  /**
   * Handle file upload (PDF or TXT)
   */
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.includes('pdf') && file.type !== 'text/plain') {
      toast.error('Only PDF and TXT files are supported');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setUploadedFile(file);
    setIsAnalyzing(true);
    setUploadProgress(10);

    try {
      if (file.type === 'application/pdf') {
        // Extract text from PDF
        const formData = new FormData();
        formData.append('file', file);

        setUploadProgress(20);
        const extractRes = await apiClient.post('/ml-analysis/extract-pdf', formData);

        if (!extractRes.data.success) {
          toast.error('Failed to extract PDF text');
          setIsAnalyzing(false);
          return;
        }

        setResumeText(extractRes.data.text);
        setUploadProgress(40);
        await analyzeResumeText(extractRes.data.text);
      } else {
        // Read text file
        const text = await file.text();
        setResumeText(text);
        setUploadProgress(40);
        await analyzeResumeText(text);
      }
    } catch (err) {
      console.error('Upload Error:', err);
      toast.error('Error processing file. Please try again.');
      setIsAnalyzing(false);
      setUploadProgress(0);
    }
  };

  /**
   * Handle manual text input
   */
  const handleAnalyzeText = async () => {
    const trimmed = resumeText.trim();
    if (trimmed.length < 20) {
      toast.warning('Please enter at least 20 characters');
      return;
    }
    await analyzeResumeText(trimmed);
  };

  /**
   * Render skills tab
   */
  const renderSkillsTab = () => {
    if (!analysisResult?.skills || analysisResult.skills.length === 0) {
      return <p className="text-gray-500 text-center py-8">No skills extracted</p>;
    }

    const topSkills = analysisResult.skills.slice(0, 15);

    return (
      <div className="space-y-4">
        {/* Score Summary */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border border-blue-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-semibold">Overall Skill Score</p>
              <p className="text-4xl font-bold text-blue-600 mt-2">
                {analysisResult.overallScore.toFixed(0)}
              </p>
              <p className="text-gray-500 text-xs mt-1">{analysisResult.skills.length} skills detected</p>
            </div>
            <div className="text-right">
              <div className="bg-white rounded-lg p-4 shadow">
                <BarChart3 className="w-8 h-8 text-blue-600 mx-auto" />
                <p className="text-xs text-gray-600 mt-2">Profile Score</p>
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        {analysisResult.summary && (
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <p className="text-sm text-blue-900">{analysisResult.summary}</p>
          </div>
        )}

        {/* Skills Grid */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-800">Top Skills Detected</h3>
          <div className="grid gap-3">
            {topSkills.map((skill, idx) => (
              <div key={idx} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-800">{skill.name || skill.skill}</p>
                    <span className="inline-block mt-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                      {skill.category}
                    </span>
                  </div>
                  <span className="text-lg font-bold text-green-600">
                    {Math.round(skill.score || skill.confidence || 0)}
                    <span className="text-sm text-gray-500">/100</span>
                  </span>
                </div>
                {/* Score Bar */}
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${((skill.score || skill.confidence || 0) / 100) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  /**
   * Render companies tab with tier grouping
   */
  const renderCompaniesTab = () => {
    if (!companies) {
      return <p className="text-gray-500 text-center py-8">No company recommendations available</p>;
    }

    const tiers = [
      { key: 'PREMIUM', label: '🏆 Premium Tier', color: 'from-yellow-400 to-orange-400', bgColor: 'bg-yellow-50' },
      { key: 'TIER-1', label: '⭐ Tier-1 Companies', color: 'from-blue-400 to-cyan-400', bgColor: 'bg-blue-50' },
      { key: 'TIER-2', label: '💼 Tier-2 Companies', color: 'from-purple-400 to-pink-400', bgColor: 'bg-purple-50' },
      { key: 'STARTUP', label: '🚀 Startups', color: 'from-green-400 to-emerald-400', bgColor: 'bg-green-50' },
    ];

    return (
      <div className="space-y-6">
        {tiers.map(tier => {
          const tierCompanies = companies[tier.key] || [];
          if (tierCompanies.length === 0) return null;

          return (
            <div key={tier.key}>
              <h3 className={`text-lg font-bold py-3 px-4 rounded-lg bg-gradient-to-r ${tier.color} text-white`}>
                {tier.label} ({tierCompanies.length})
              </h3>
              <div className="grid gap-3 mt-3">
                {tierCompanies.map((company, idx) => (
                  <div
                    key={idx}
                    className={`${tier.bgColor} border border-gray-200 rounded-lg p-4 cursor-pointer hover:shadow-lg transition`}
                    onClick={() =>
                      setExpandedCompany(
                        expandedCompany?.company_name === company.company_name ? null : company
                      )
                    }
                  >
                    {/* Company Header */}
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-bold text-gray-800 text-lg">{company.company_name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{company.description}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold text-green-600">
                          {company.matchScore || company.matchPercentage || 0}
                          <span className="text-sm text-gray-500 block">% Match</span>
                        </div>
                      </div>
                    </div>

                    {/* Match Score Bar */}
                    <div className="w-full bg-gray-300 rounded-full h-2 overflow-hidden mb-3">
                      <div
                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-full rounded-full"
                        style={{ width: `${company.matchScore || company.matchPercentage || 0}%` }}
                      />
                    </div>

                    {/* Expanded Details */}
                    {expandedCompany?.company_name === company.company_name && (
                      <div className="mt-4 pt-4 border-t border-gray-300 space-y-3">
                        {/* Required Skills */}
                        {company.required_skills && (
                          <div>
                            <h5 className="font-semibold text-gray-700 mb-2">Required Skills:</h5>
                            <div className="flex flex-wrap gap-2">
                              {company.required_skills.map((skill, i) => (
                                <span key={i} className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-full">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Action Button */}
                        <button className="w-full mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                          View Company Details →
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Upload Section */}
      {!analysisResult && (
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">📄 Upload Your Resume</h2>

          {/* File Upload Area */}
          <label className="block border-2 border-dashed border-blue-300 rounded-lg p-8 text-center cursor-pointer hover:bg-blue-50 transition">
            <input
              type="file"
              accept=".pdf,.txt"
              onChange={handleFileUpload}
              disabled={isAnalyzing}
              className="hidden"
            />
            <Zap className="w-12 h-12 text-blue-500 mx-auto mb-3" />
            <p className="text-gray-700 font-semibold">Click to upload or drag and drop</p>
            <p className="text-sm text-gray-500 mt-1">PDF or TXT (max 5MB)</p>
          </label>

          {/* Text Input Alternative */}
          <div className="mt-6">
            <p className="text-sm text-gray-600 font-semibold mb-3">Or paste your resume:</p>
            <textarea
              value={resumeText}
              onChange={e => setResumeText(e.target.value)}
              disabled={isAnalyzing}
              placeholder="Paste your resume text here..."
              className="w-full h-40 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            />
            <button
              onClick={handleAnalyzeText}
              disabled={isAnalyzing || !resumeText.trim()}
              className="mt-4 w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition flex items-center justify-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Analyzing... {uploadProgress}%</span>
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  <span>Analyze Resume</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Results Section */}
      {analysisResult && (
        <div className="space-y-6">
          {/* Tabs */}
          <div className="flex gap-2 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('skills')}
              className={`px-6 py-3 font-semibold transition ${
                activeTab === 'skills'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              ⚙️ Extracted Skills
            </button>
            <button
              onClick={() => setActiveTab('companies')}
              className={`px-6 py-3 font-semibold transition ${
                activeTab === 'companies'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              🏢 Suitable Companies
            </button>
          </div>

          {/* Tab Content */}
          <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
            {activeTab === 'skills' && renderSkillsTab()}
            {activeTab === 'companies' && renderCompaniesTab()}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => {
                setAnalysisResult(null);
                setCompanies(null);
                setResumeText('');
                setUploadedFile(null);
              }}
              className="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
            >
              🔄 Analyze Another Resume
            </button>
            <button className="flex-1 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition">
              ✅ Save to Profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedResumeAnalyzer;
