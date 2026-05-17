import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import apiClient from '../config/api';

/**
 * PlacementPredictor Component
 * Predicts placement probability based on student features
 */
const PlacementPredictor = ({ onPredictionReceived }) => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [features, setFeatures] = useState({
    cgpa: user?.cgpa || '',
    skillCount: 0,
    resumeSkillScore: 0,
    internships: user?.no_of_internships || 0,
    projects: 0,
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [prediction, setPrediction] = useState(null);

  const handleFeatureChange = (field, value) => {
    setFeatures((prev) => ({
      ...prev,
      [field]: parseFloat(value) || 0,
    }));
  };

  const handlePredictPlacement = async () => {
    // Validate CGPA
    if (features.cgpa === '' || features.cgpa < 0 || features.cgpa > 10) {
      addToast('CGPA must be between 0 and 10', 'error');
      return;
    }

    setIsProcessing(true);

    try {
      const response = await apiClient.post('/ml/predict-placement', {
        studentId: user?._id,
        ...features,
      });

      if (response.data.success) {
        setPrediction(response.data.data);
        addToast('Placement prediction completed! 🎯', 'success');

        if (onPredictionReceived) {
          onPredictionReceived(response.data.data);
        }
      } else {
        addToast(response.data.message || 'Failed to generate prediction', 'error');
      }
    } catch (error) {
      console.error('Prediction error:', error);
      addToast(error.response?.data?.message || 'Error generating prediction', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const getProbabilityColor = (probability) => {
    if (probability >= 80) return 'from-green-500 to-green-600';
    if (probability >= 60) return 'from-blue-500 to-blue-600';
    if (probability >= 40) return 'from-yellow-500 to-yellow-600';
    return 'from-red-500 to-red-600';
  };

  const getProbabilityEmoji = (probability) => {
    if (probability >= 80) return '🎉';
    if (probability >= 60) return '😊';
    if (probability >= 40) return '📈';
    return '⚠️';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center mb-4">
        <span className="text-2xl mr-2">🤖</span>
        <h2 className="text-2xl font-bold text-blue-600">Placement Probability Predictor</h2>
      </div>

      <p className="text-gray-600 mb-6">
        Enter your academic and professional metrics to get an AI-powered placement prediction.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* CGPA Input */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            CGPA (0-10)
          </label>
          <input
            type="number"
            min="0"
            max="10"
            step="0.1"
            value={features.cgpa}
            onChange={(e) => handleFeatureChange('cgpa', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 8.5"
          />
        </div>

        {/* Skills Count */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Number of Skills
          </label>
          <input
            type="number"
            min="0"
            max="50"
            value={features.skillCount}
            onChange={(e) => handleFeatureChange('skillCount', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 8"
          />
        </div>

        {/* Resume Skill Score */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Resume Skill Score (0-100)
          </label>
          <input
            type="number"
            min="0"
            max="100"
            value={features.resumeSkillScore}
            onChange={(e) => handleFeatureChange('resumeSkillScore', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 75"
          />
        </div>

        {/* Internships */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Number of Internships
          </label>
          <input
            type="number"
            min="0"
            max="10"
            value={features.internships}
            onChange={(e) => handleFeatureChange('internships', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 1"
          />
        </div>

        {/* Projects */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Number of Projects
          </label>
          <input
            type="number"
            min="0"
            max="20"
            value={features.projects}
            onChange={(e) => handleFeatureChange('projects', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 3"
          />
        </div>
      </div>

      <button
        onClick={handlePredictPlacement}
        disabled={isProcessing}
        className={`w-full py-3 rounded-lg font-semibold transition ${
          isProcessing
            ? 'bg-gray-400 cursor-not-allowed text-white'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {isProcessing ? '🔮 Generating Prediction...' : '🚀 Predict Placement'}
      </button>

      {/* Display Prediction Results */}
      {prediction && (
        <div className="mt-6">
          {/* Probability Card */}
          <div
            className={`mb-6 p-6 bg-gradient-to-r ${getProbabilityColor(
              prediction.placementProbability
            )} rounded-lg text-white shadow-lg`}
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xl font-bold">Placement Probability</h3>
              <span className="text-4xl">{getProbabilityEmoji(prediction.placementProbability)}</span>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-5xl font-bold">{prediction.placementProbability}</span>
              <span className="text-2xl font-semibold mb-1">%</span>
            </div>
            <p className="text-white text-opacity-90 mt-2">
              Confidence Level: <span className="font-bold">{prediction.confidenceLevel}</span>
            </p>
          </div>

          {/* Insights */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">📊 Insights:</h3>
            <div className="space-y-2">
              {prediction.insights.map((insight, index) => (
                <div key={index} className="flex items-start p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <span className="text-lg mr-2">💡</span>
                  <span className="text-gray-700">{insight}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          {prediction.recommendations.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">📈 Recommendations:</h3>
              <div className="space-y-2">
                {prediction.recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className="flex items-start p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                  >
                    <span className="text-lg mr-2">🎯</span>
                    <span className="text-gray-700">{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Company Suggestions */}
          {prediction.companySuggestions && prediction.companySuggestions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">🏢 Company Suggestions:</h3>
              <div className="space-y-3">
                {prediction.companySuggestions.map((tier, index) => (
                  <div key={index} className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <span className="bg-purple-600 text-white px-3 py-1 rounded-full text-sm font-bold mr-2">
                        {tier.tier}
                      </span>
                      <span className="text-sm text-gray-600">{tier.description}</span>
                    </div>
                    <p className="text-gray-800">
                      {Array.isArray(tier.companies) ? tier.companies.join(', ') : tier.companies}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PlacementPredictor;
