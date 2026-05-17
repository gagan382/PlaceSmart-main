import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import apiClient from '../config/api';

/**
 * ResumeSkillExtractor Component
 * Allows students to upload resume and extract skills using NLP
 */
const ResumeSkillExtractor = ({ onSkillsExtracted }) => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [resumeText, setResumeText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedSkills, setExtractedSkills] = useState([]);
  const [overallScore, setOverallScore] = useState(0);

  const handleResumeTextChange = (e) => {
    setResumeText(e.target.value);
  };

  const handleExtractSkills = async () => {
    if (!resumeText.trim()) {
      addToast('Please paste your resume text', 'error');
      return;
    }

    setIsProcessing(true);

    try {
      const response = await apiClient.post('/ml/extract-skills', {
        resumeText,
        studentId: user?._id,
      });

      if (response.data.success) {
        const { skills, overallScore } = response.data.data;
        setExtractedSkills(skills);
        setOverallScore(overallScore);

        addToast('Skills extracted successfully! 🎯', 'success');

        // Callback to parent component
        if (onSkillsExtracted) {
          onSkillsExtracted(skills, overallScore);
        }
      } else {
        addToast(response.data.message || 'Failed to extract skills', 'error');
      }
    } catch (error) {
      console.error('Skill extraction error:', error);
      addToast(error.response?.data?.message || 'Error extracting skills', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center mb-4">
        <span className="text-2xl mr-2">🔍</span>
        <h2 className="text-2xl font-bold text-blue-600">Resume Skill Extraction</h2>
      </div>

      <p className="text-gray-600 mb-4">
        Paste your resume content below to extract technical skills using AI/NLP analysis.
      </p>

      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Resume Text
        </label>
        <textarea
          value={resumeText}
          onChange={handleResumeTextChange}
          placeholder="Paste your resume content here... (include your experience, skills, and projects)"
          rows="8"
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <button
        onClick={handleExtractSkills}
        disabled={isProcessing || !resumeText.trim()}
        className={`w-full py-3 rounded-lg font-semibold transition ${
          isProcessing || !resumeText.trim()
            ? 'bg-gray-400 cursor-not-allowed text-white'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {isProcessing ? '🤖 Extracting Skills...' : '🚀 Extract Skills'}
      </button>

      {/* Display extracted skills */}
      {extractedSkills.length > 0 && (
        <div className="mt-6">
          <div className="mb-4 p-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg text-white">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold">Resume Skill Score</h3>
              <span className="text-4xl font-bold">{overallScore}</span>
            </div>
            <p className="text-blue-100 mt-2">Overall Score out of 100</p>
          </div>

          <h3 className="text-lg font-semibold text-gray-800 mb-3">Extracted Skills:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {extractedSkills.slice(0, 12).map((skill, index) => (
              <div
                key={index}
                className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-300 rounded-lg p-3"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-800 capitalize">
                    {skill.skill}
                  </span>
                  <span className="bg-blue-600 text-white text-sm px-3 py-1 rounded-full font-bold">
                    {skill.score}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-2">
                  Context: {skill.context || 'General mention'}
                </p>
              </div>
            ))}
          </div>

          {extractedSkills.length > 12 && (
            <p className="text-center text-gray-600 mt-4 text-sm">
              +{extractedSkills.length - 12} more skills extracted
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ResumeSkillExtractor;
