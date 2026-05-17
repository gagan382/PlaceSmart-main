import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import apiClient from '../config/api';
import ResumeSkillExtractor from './ResumeSkillExtractor';
import PlacementPredictor from './PlacementPredictor';

/**
 * MLDashboard Component
 * Comprehensive dashboard for all ML/AI features
 */
const MLDashboard = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [studentProfile, setStudentProfile] = useState(null);
  const [improvementSuggestions, setImprovementSuggestions] = useState([]);
  const [modelStats, setModelStats] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (user?._id) {
      fetchStudentProfile();
      fetchModelStats();
      fetchImprovementSuggestions();
    }
  }, [user?._id]);

  const fetchStudentProfile = async () => {
    try {
      const response = await apiClient.get(`/ml/student-profile/${user._id}`);
      if (response.data.success) {
        setStudentProfile(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching student profile:', error);
    } finally {
      setLoadingProfile(false);
    }
  };

  const fetchModelStats = async () => {
    try {
      const response = await apiClient.get('/ml/model-stats');
      if (response.data.success) {
        setModelStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching model stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchImprovementSuggestions = async () => {
    try {
      const response = await apiClient.get(`/ml/improvement-suggestions/${user._id}`);
      if (response.data.success) {
        setImprovementSuggestions(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  };

  const handleSkillsExtracted = (skills, score) => {
    fetchStudentProfile();
    fetchImprovementSuggestions();
  };

  const handlePredictionReceived = (data) => {
    fetchStudentProfile();
    fetchImprovementSuggestions();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">🧠</span>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI-Powered Placement Dashboard
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Leverage machine learning to predict placement probability and improve your prospects
          </p>
        </div>

        {/* Current ML Profile */}
        {!loadingProfile && studentProfile && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {/* CGPA Card */}
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 font-semibold">CGPA</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">
                    {studentProfile.academicMetrics.cgpa}
                  </p>
                </div>
                <span className="text-4xl">📚</span>
              </div>
            </div>

            {/* Skills Card */}
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 font-semibold">Extracted Skills</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">
                    {studentProfile.mlMetrics.extractedSkills.length}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Score: {studentProfile.mlMetrics.resumeSkillScore}
                  </p>
                </div>
                <span className="text-4xl">⚙️</span>
              </div>
            </div>

            {/* Placement Probability Card */}
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 font-semibold">Placement Probability</p>
                  {studentProfile.mlMetrics.placementProbability ? (
                    <>
                      <p className="text-3xl font-bold text-purple-600 mt-2">
                        {studentProfile.mlMetrics.placementProbability}%
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Last updated: {new Date(
                          studentProfile.metadata.lastPredictionDate
                        ).toLocaleDateString()}
                      </p>
                    </>
                  ) : (
                    <p className="text-lg text-gray-500 mt-2">Not yet predicted</p>
                  )}
                </div>
                <span className="text-4xl">🎯</span>
              </div>
            </div>
          </div>
        )}

        {/* Model Stats */}
        {!loadingStats && modelStats && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🧬</span>
              <h2 className="text-xl font-bold text-gray-800">ML Model Information</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600 font-semibold">Model Version</p>
                <p className="text-lg text-gray-800">{modelStats.version}</p>
              </div>
              <div>
                <p className="text-gray-600 font-semibold">Input Features</p>
                <p className="text-lg text-gray-800">{modelStats.architecture.inputFeatures}</p>
              </div>
              <div>
                <p className="text-gray-600 font-semibold">Hidden Layers</p>
                <p className="text-lg text-gray-800">{modelStats.architecture.hiddenLayers}</p>
              </div>
              <div>
                <p className="text-gray-600 font-semibold">Total Parameters</p>
                <p className="text-lg text-gray-800">{modelStats.parameters.toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}

        {/* Main ML Components */}
        <ResumeSkillExtractor onSkillsExtracted={handleSkillsExtracted} />
        <PlacementPredictor onPredictionReceived={handlePredictionReceived} />

        {/* Improvement Suggestions */}
        {improvementSuggestions && improvementSuggestions.suggestions && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">📈</span>
              <h2 className="text-2xl font-bold text-gray-800">Your Improvement Roadmap</h2>
            </div>

            {improvementSuggestions.suggestions.length === 1 &&
            improvementSuggestions.suggestions[0].message ? (
              <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6 text-center">
                <span className="text-4xl mb-2 block">🎉</span>
                <p className="text-xl font-bold text-green-700">
                  {improvementSuggestions.suggestions[0].message}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {improvementSuggestions.suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="border-l-4 border-orange-500 bg-orange-50 rounded-lg p-4"
                  >
                    <div className="flex items-between justify-between mb-2">
                      <h3 className="text-lg font-bold text-gray-800">
                        {suggestion.area}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        suggestion.impact === 'HIGH'
                          ? 'bg-red-500 text-white'
                          : suggestion.impact === 'MEDIUM'
                          ? 'bg-yellow-500 text-white'
                          : 'bg-blue-500 text-white'
                      }`}>
                        {suggestion.impact} IMPACT
                      </span>
                    </div>

                    <p className="text-gray-700 mb-3">
                      <span className="font-semibold">Current:</span> {suggestion.current} →{' '}
                      <span className="font-semibold">Target:</span> {suggestion.target}
                    </p>

                    <div className="bg-white rounded p-3">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Action Items:</p>
                      <ul className="space-y-1">
                        {suggestion.actions.map((action, actionIndex) => (
                          <li
                            key={actionIndex}
                            className="text-sm text-gray-700 flex items-start"
                          >
                            <span className="text-blue-600 mr-2">✓</span>
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}

                {improvementSuggestions.estimatedImpact && (
                  <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg p-4 mt-4">
                    <p className="text-gray-800 font-semibold">
                      💪 {improvementSuggestions.estimatedImpact}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          {/* How it Works */}
          <div className="bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg p-6 border border-blue-200">
            <h3 className="text-lg font-bold text-blue-900 mb-3">🔧 How It Works</h3>
            <ul className="space-y-2 text-blue-800">
              <li>✓ AI-powered NLP analyzes your resume</li>
              <li>✓ Extracts & scores technical skills</li>
              <li>✓ Neural network predicts placement probability</li>
              <li>✓ Generates personalized recommendations</li>
            </ul>
          </div>

          {/* Security Note */}
          <div className="bg-gradient-to-br from-green-100 to-green-50 rounded-lg p-6 border border-green-200">
            <h3 className="text-lg font-bold text-green-900 mb-3">🔒 Security Assured</h3>
            <ul className="space-y-2 text-green-800">
              <li>✓ Only authenticated users can access</li>
              <li>✓ HTTPS encryption for all data</li>
              <li>✓ Admin-controlled model training</li>
              <li>✓ Privacy-first architecture</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MLDashboard;
