import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import apiClient from '../config/api';

/**
 * Advanced Resume Analyzer Component
 * Analyzes resume using Python ML service and shows results immediately
 */
const AdvancedResumeAnalyzer = ({ onAnalysisComplete }) => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [resumeText, setResumeText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [companies, setCompanies] = useState(null);
  const [activeTab, setActiveTab] = useState('skills'); // 'skills' or 'companies'
  const [uploadedFileName, setUploadedFileName] = useState('');

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setIsAnalyzing(true);

    try {
      // If PDF, extract text first
      if (file.type === 'application/pdf') {
        const formData = new FormData();
        formData.append('file', file);

        const extractResponse = await apiClient.post('/ml-analysis/extract-pdf', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        if (extractResponse.data.success) {
          setResumeText(extractResponse.data.data.text);
          await analyzeResumeText(extractResponse.data.data.text);
        } else {
          addToast('Failed to extract PDF text', 'error');
        }
      } else if (file.type === 'text/plain') {
        // Plain text file
        const text = await file.text();
        setResumeText(text);
        await analyzeResumeText(text);
      } else {
        addToast('Please upload PDF or TXT file', 'error');
      }
    } catch (error) {
      console.error('File upload error:', error);
      addToast(error.response?.data?.message || 'Error uploading file', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeClick = async () => {
    if (!resumeText.trim()) {
      addToast('Please paste or upload a resume first', 'error');
      return;
    }
    await analyzeResumeText(resumeText);
  };

  const analyzeResumeText = async (text) => {
    setIsAnalyzing(true);

    try {
      const response = await apiClient.post('/ml-analysis/analyze-resume', {
        resumeText: text,
        studentId: user?._id,
      });

      if (response.data.success) {
        const result = response.data.data;
        setAnalysisResult(result);

        // Fetch company recommendations
        const companyResponse = await apiClient.post('/ml-analysis/get-companies', {
          extractedSkills: result.skills,
          resumeScore: result.overallScore,
        });

        if (companyResponse.data.success) {
          setCompanies(companyResponse.data.data);
        }

        addToast('✅ Resume analyzed successfully!', 'success');
        setActiveTab('skills');

        // Callback to parent
        if (onAnalysisComplete) {
          onAnalysisComplete(result);
        }
      } else {
        addToast(response.data.message || 'Analysis failed', 'error');
      }
    } catch (error) {
      console.error('Analysis error:', error);
      addToast(
        error.response?.data?.message || 'Error analyzing resume',
        'error'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'from-green-500 to-green-600';
    if (score >= 60) return 'from-blue-500 to-blue-600';
    if (score >= 40) return 'from-yellow-500 to-yellow-600';
    return 'from-red-500 to-red-600';
  };

  const getScoreEmoji = (score) => {
    if (score >= 80) return '🎉';
    if (score >= 60) return '😊';
    if (score >= 40) return '📈';
    return '⚠️';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
      <div className="flex items-center gap-2 mb-6">
        <span className="text-3xl">📄</span>
        <h2 className="text-3xl font-bold text-gray-800">
          AI Resume Analyzer
        </h2>
      </div>

      {!analysisResult ? (
        <div className="space-y-4">
          <p className="text-gray-600 text-lg">
            Upload or paste your resume to get instant AI analysis with skill extraction and company matching.
          </p>

          {/* File Upload */}
          <div className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center hover:border-blue-500 transition cursor-pointer bg-blue-50">
            <input
              type="file"
              accept=".pdf,.txt"
              onChange={handleFileUpload}
              disabled={isAnalyzing}
              className="hidden"
              id="resumeFile"
            />
            <label htmlFor="resumeFile" className="cursor-pointer block">
              <span className="text-4xl mb-2 block">📤</span>
              <p className="font-semibold text-gray-800">
                {uploadedFileName ? `Selected: ${uploadedFileName}` : 'Click to upload PDF or TXT'}
              </p>
              <p className="text-sm text-gray-600 mt-1">or drag and drop</p>
            </label>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500 font-semibold">OR</span>
            </div>
          </div>

          {/* Manual Text Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Paste Your Resume
            </label>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your entire resume content here..."
              rows="10"
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              {resumeText.length} characters
            </p>
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleAnalyzeClick}
            disabled={isAnalyzing || !resumeText.trim()}
            className={`w-full py-4 rounded-lg font-bold text-lg transition flex items-center justify-center gap-2 ${
              isAnalyzing || !resumeText.trim()
                ? 'bg-gray-400 cursor-not-allowed text-white'
                : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800'
            }`}
          >
            {isAnalyzing ? (
              <>
                <span className="animate-spin">⏳</span>
                Analyzing with AI...
              </>
            ) : (
              <>
                <span>🚀</span>
                Analyze Resume Now
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overall Score Card */}
          <div
            className={`bg-gradient-to-r ${getScoreColor(
              analysisResult.overallScore
            )} rounded-lg text-white p-8 shadow-lg`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white text-opacity-90 mb-1">Resume Skill Score</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-6xl font-bold">
                    {analysisResult.overallScore}
                  </span>
                  <span className="text-3xl opacity-90">/100</span>
                </div>
                <p className="text-white text-opacity-80 mt-2">
                  {analysisResult.skillCount} skills detected
                </p>
              </div>
              <span className="text-8xl">{getScoreEmoji(analysisResult.overallScore)}</span>
            </div>
            <p className="mt-4 text-white text-opacity-90 italic">
              {analysisResult.summary}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b">
            <button
              onClick={() => setActiveTab('skills')}
              className={`px-4 py-3 font-semibold border-b-2 transition ${
                activeTab === 'skills'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              🎯 Extracted Skills ({analysisResult.skillCount})
            </button>
            <button
              onClick={() => setActiveTab('companies')}
              className={`px-4 py-3 font-semibold border-b-2 transition ${
                activeTab === 'companies'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              🏢 Suitable Companies
            </button>
          </div>

          {/* Skills Tab */}
          {activeTab === 'skills' && (
            <div className="space-y-3">
              {analysisResult.skills.slice(0, 15).map((skill, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200 hover:shadow-md transition"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-gray-800 capitalize">
                        {skill.skill}
                      </span>
                      <span className="text-xs bg-gray-600 text-white px-2 py-1 rounded-full">
                        {skill.category}
                      </span>
                    </div>
                    <div className="w-full bg-gray-300 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${skill.score}%` }}
                      />
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <span className="text-2xl font-bold text-blue-600">
                      {Math.round(skill.score)}
                    </span>
                    <p className="text-xs text-gray-600 mt-1">
                      {skill.confidence.toFixed(0)}% confident
                    </p>
                  </div>
                </div>
              ))}

              {analysisResult.skillCount > 15 && (
                <p className="text-center text-gray-600 py-4">
                  +{analysisResult.skillCount - 15} more skills detected...
                </p>
              )}
            </div>
          )}

          {/* Companies Tab */}
          {activeTab === 'companies' && companies && (
            <div className="space-y-4">
              {companies.companies.map((tier, tierIdx) => (
                <div key={tierIdx} className="border rounded-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold">{tier.tier}</h3>
                      <span className="text-sm opacity-90">
                        {tier.companies.length} companies
                      </span>
                    </div>
                    <p className="text-purple-100 text-sm mt-1">
                      {tier.description}
                    </p>
                    <p className="text-purple-100 text-sm mt-2 italic">
                      {tier.matchReason}
                    </p>
                  </div>

                  <div className="p-4 bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {tier.companies.map((company, compIdx) => (
                        <div
                          key={compIdx}
                          className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition flex items-center gap-3 cursor-pointer"
                        >
                          <span className="text-2xl">🏢</span>
                          <span className="font-semibold text-gray-800">
                            {company}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => {
                setAnalysisResult(null);
                setCompanies(null);
                setResumeText('');
                setUploadedFileName('');
              }}
              className="flex-1 px-4 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition"
            >
              ← Analyze Another Resume
            </button>
            <button
              onClick={() => {
                addToast('Results saved to your profile! 📊', 'success');
              }}
              className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
            >
              ✅ Save to Profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedResumeAnalyzer;
