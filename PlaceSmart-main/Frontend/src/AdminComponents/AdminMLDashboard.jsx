import React, { useState, useEffect } from 'react';
import apiClient from '../config/api';

/**
 * AdminMLDashboard Component
 * Admin panel for ML model management and bulk operations
 */
const AdminMLDashboard = () => {
  const [modelStats, setModelStats] = useState(null);
  const [bulkPredictions, setBulkPredictions] = useState(null);
  const [trainingStatus, setTrainingStatus] = useState('idle');
  const [dataSize, setDataSize] = useState(500);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingPredictions, setLoadingPredictions] = useState(false);

  useEffect(() => {
    fetchModelStats();
  }, []);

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

  const handleTrainModel = async () => {
    if (trainingStatus === 'training') return;

    setTrainingStatus('training');

    try {
      const response = await apiClient.post('/ml/train-model', {
        dataSize,
      });

      if (response.data.success) {
        setTrainingStatus('success');
        setTimeout(() => {
          setTrainingStatus('idle');
          fetchModelStats();
        }, 2000);
      } else {
        setTrainingStatus('error');
      }
    } catch (error) {
      console.error('Error training model:', error);
      setTrainingStatus('error');
    }
  };

  const handleBulkPredict = async () => {
    if (loadingPredictions) return;

    setLoadingPredictions(true);

    try {
      const response = await apiClient.post('/ml/bulk-predict');

      if (response.data.success) {
        setBulkPredictions(response.data.data);
      } else {
        alert('Failed to generate bulk predictions');
      }
    } catch (error) {
      console.error('Error bulk predicting:', error);
      alert('Error generating predictions: ' + error.message);
    } finally {
      setLoadingPredictions(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">⚙️</span>
            <h1 className="text-4xl font-bold text-gray-800">
              ML Model Administration
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Manage AI/ML models and generate placement predictions
          </p>
        </div>

        {/* Model Statistics */}
        {!loadingStats && modelStats && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">📊</span>
              <h2 className="text-2xl font-bold text-gray-800">Model Statistics</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Model Version */}
              <div className="border-l-4 border-blue-600 bg-blue-50 p-4 rounded">
                <p className="text-gray-600 font-semibold mb-1">Model Version</p>
                <p className="text-3xl font-bold text-blue-600">
                  {modelStats.version}
                </p>
              </div>

              {/* Input Features */}
              <div className="border-l-4 border-green-600 bg-green-50 p-4 rounded">
                <p className="text-gray-600 font-semibold mb-1">Input Features</p>
                <ul className="text-sm text-green-700 mt-2">
                  <li>✓ CGPA</li>
                  <li>✓ Skill Count</li>
                  <li>✓ Resume Score</li>
                  <li>✓ Internships</li>
                  <li>✓ Projects</li>
                </ul>
              </div>

              {/* Model Parameters */}
              <div className="border-l-4 border-purple-600 bg-purple-50 p-4 rounded">
                <p className="text-gray-600 font-semibold mb-1">Total Parameters</p>
                <p className="text-3xl font-bold text-purple-600">
                  {(modelStats.parameters || 0).toLocaleString()}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {modelStats.architecture.hiddenLayers} hidden layers
                </p>
              </div>
            </div>

            {/* Architecture Details */}
            <div className="mt-6 pt-6 border-t">
              <h3 className="font-semibold text-gray-800 mb-3">Neural Network Architecture</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p>📥 Input Layer: {modelStats.architecture.inputFeatures} features</p>
                <p>🔄 Hidden Layers: {modelStats.architecture.hiddenLayers}</p>
                <p>📤 Output: {modelStats.architecture.outputUnits} unit (sigmoid)</p>
                <p>🔧 Activations: {modelStats.architecture.activationFunctions.join(', ')}</p>
              </div>
            </div>
          </div>
        )}

        {/* Model Training Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🤖</span>
            <h2 className="text-2xl font-bold text-gray-800">Train/Retrain Model</h2>
          </div>

          <p className="text-gray-600 mb-6">
            Train a new neural network model with synthetic or real student data.
            This process takes 2-3 minutes depending on data size.
          </p>

          <div className="flex gap-4 items-end mb-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Training Data Size
              </label>
              <input
                type="number"
                min="100"
                max="10000"
                value={dataSize}
                onChange={(e) => setDataSize(parseInt(e.target.value))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={trainingStatus === 'training'}
              />
              <p className="text-xs text-gray-500 mt-1">
                Recommended: 500-1000 samples
              </p>
            </div>

            <button
              onClick={handleTrainModel}
              disabled={trainingStatus === 'training'}
              className={`px-6 py-3 rounded-lg font-semibold transition whitespace-nowrap ${
                trainingStatus === 'training'
                  ? 'bg-gray-400 cursor-not-allowed text-white'
                  : trainingStatus === 'success'
                    ? 'bg-green-600 text-white'
                    : trainingStatus === 'error'
                      ? 'bg-red-600 text-white'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {trainingStatus === 'training'
                ? '⏳ Training Model...'
                : trainingStatus === 'success'
                  ? '✅ Training Complete'
                  : trainingStatus === 'error'
                    ? '❌ Training Failed'
                    : '🚀 Train Model'}
            </button>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Training will generate {dataSize} synthetic student samples
              and train the neural network for 150 epochs. The trained model will be saved and
              used for subsequent predictions.
            </p>
          </div>
        </div>

        {/* Bulk Prediction Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🎯</span>
            <h2 className="text-2xl font-bold text-gray-800">Bulk Predict All Students</h2>
          </div>

          <p className="text-gray-600 mb-6">
            Generate placement predictions for all enrolled students in the system.
            This operation may take several minutes depending on student count.
          </p>

          <button
            onClick={handleBulkPredict}
            disabled={loadingPredictions}
            className={`w-full py-3 rounded-lg font-semibold transition ${
              loadingPredictions
                ? 'bg-gray-400 cursor-not-allowed text-white'
                : 'bg-purple-600 text-white hover:bg-purple-700'
            }`}
          >
            {loadingPredictions
              ? '⏳ Generating Predictions for All Students...'
              : '🚀 Run Bulk Predictions'}
          </button>

          {/* Bulk Predictions Results */}
          {bulkPredictions && (
            <div className="mt-6 pt-6 border-t">
              <h3 className="font-semibold text-lg text-gray-800 mb-4">Results Summary</h3>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-green-50 border border-green-200 rounded p-4 text-center">
                  <p className="text-gray-600 text-sm">Total Students</p>
                  <p className="text-3xl font-bold text-green-600">
                    {bulkPredictions.totalStudents}
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded p-4 text-center">
                  <p className="text-gray-600 text-sm">Successful</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {bulkPredictions.successfulPredictions}
                  </p>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded p-4 text-center">
                  <p className="text-gray-600 text-sm">Success Rate</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {Math.round(
                      (bulkPredictions.successfulPredictions /
                        bulkPredictions.totalStudents) *
                        100
                    )}
                    %
                  </p>
                </div>
              </div>

              {/* Top Students by Placement Probability */}
              <h4 className="font-semibold text-gray-800 mb-3">
                Top 10 Students by Placement Probability
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border p-2 text-left">Student Name</th>
                      <th className="border p-2 text-center">CGPA</th>
                      <th className="border p-2 text-center">Placement %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulkPredictions.predictions.slice(0, 10).map((pred, idx) => (
                      <tr
                        key={idx}
                        className={
                          pred.placementProbability >= 80
                            ? 'bg-green-50'
                            : pred.placementProbability >= 60
                              ? 'bg-blue-50'
                              : 'bg-yellow-50'
                        }
                      >
                        <td className="border p-2">{pred.studentName}</td>
                        <td className="border p-2 text-center">{pred.cgpa}</td>
                        <td className="border p-2 text-center font-bold">
                          {pred.placementProbability}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {bulkPredictions.predictions.length > 10 && (
                <p className="text-center text-gray-600 mt-4 text-sm">
                  +{bulkPredictions.predictions.length - 10} more students
                </p>
              )}
            </div>
          )}
        </div>

        {/* Statistics & Insights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* How ML Works */}
          <div className="bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg shadow-lg p-6 border border-blue-200">
            <h3 className="text-xl font-bold text-blue-900 mb-4">🔧 How Our ML Works</h3>
            <ul className="space-y-2 text-blue-800">
              <li>✓ Analyzes student resume with NLP algorithms</li>
              <li>✓ Extracts and scores relevant technical skills</li>
              <li>✓ Neural network trained on historical data</li>
              <li>✓ Predicts placement probability (0-100%)</li>
              <li>✓ Generates personalized improvement suggestions</li>
              <li>✓ Identifies company-fit based on skills</li>
            </ul>
          </div>

          {/* Admin Features */}
          <div className="bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg shadow-lg p-6 border border-purple-200">
            <h3 className="text-xl font-bold text-purple-900 mb-4">🛡️ Admin Features</h3>
            <ul className="space-y-2 text-purple-800">
              <li>✓ Train and retrain ML models with custom data</li>
              <li>✓ Monitor model accuracy and performance</li>
              <li>✓ Generate bulk predictions for all students</li>
              <li>✓ Export prediction results and insights</li>
              <li>✓ View student improvement roadmaps</li>
              <li>✓ Track placement likelihood trends</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminMLDashboard;
