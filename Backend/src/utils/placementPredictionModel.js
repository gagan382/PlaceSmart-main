import * as tf from '@tensorflow/tfjs-node';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MODEL_DIR = path.join(__dirname, '../../ml_models');
const MODEL_PATH = path.join(MODEL_DIR, 'placement_model');
const WEIGHTS_PATH = path.join(MODEL_PATH, 'model.json');

// Training data structure: store historical student placement results
let globalModel = null;

/**
 * Ensure model directory exists
 */
function ensureModelDirectory() {
  if (!fs.existsSync(MODEL_DIR)) {
    fs.mkdirSync(MODEL_DIR, { recursive: true });
  }
  if (!fs.existsSync(MODEL_PATH)) {
    fs.mkdirSync(MODEL_PATH, { recursive: true });
  }
}

/**
 * Build and compile the neural network model
 * Input features:
 * 1. CGPA (0-10)
 * 2. Number of skills (0-50)
 * 3. Resume skill score (0-100)
 * 4. Number of internships (0-10)
 * 5. Number of projects (0-20)
 *
 * Output: Probability of placement (0-1)
 */
export function buildModel() {
  const model = tf.sequential({
    layers: [
      // Input layer: 5 features
      tf.layers.dense({
        units: 16,
        activation: 'relu',
        inputShape: [5],
        name: 'input_layer',
      }),

      // Hidden layer 1
      tf.layers.dropout({ rate: 0.2 }),
      tf.layers.dense({
        units: 32,
        activation: 'relu',
        name: 'hidden_1',
      }),

      // Hidden layer 2
      tf.layers.dropout({ rate: 0.2 }),
      tf.layers.dense({
        units: 16,
        activation: 'relu',
        name: 'hidden_2',
      }),

      // Hidden layer 3
      tf.layers.dropout({ rate: 0.15 }),
      tf.layers.dense({
        units: 8,
        activation: 'relu',
        name: 'hidden_3',
      }),

      // Output layer: Binary classification (probability)
      tf.layers.dense({
        units: 1,
        activation: 'sigmoid',
        name: 'output',
      }),
    ],
  });

  // Compile with Adam optimizer and binary crossentropy loss
  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'binaryCrossentropy',
    metrics: ['accuracy'],
  });

  return model;
}

/**
 * Normalize input features to 0-1 range for better model training
 * @param {Array} features - [cgpa, skillCount, resumeScore, internships, projects]
 * @returns {Array} - Normalized features
 */
export function normalizeFeatures(features) {
  const [cgpa, skillCount, resumeScore, internships, projects] = features;

  return [
    cgpa / 10.0, // CGPA: 0-10 → 0-1
    Math.min(skillCount / 50, 1), // Skills: 0-50 → 0-1
    resumeScore / 100, // Resume score: 0-100 → 0-1
    Math.min(internships / 10, 1), // Internships: 0-10 → 0-1
    Math.min(projects / 20, 1), // Projects: 0-20 → 0-1
  ];
}

/**
 * Denormalize output probability (already 0-1, just format it)
 * @param {number} probability - Model output (0-1)
 * @returns {number} - Percentage (0-100)
 */
export function denormalizeProbability(probability) {
  return Math.round(probability * 100);
}

/**
 * Generate synthetic training data for initial model training
 * This simulates historical placement outcomes
 */
export function generateTrainingData(count = 500) {
  const trainingData = [];

  for (let i = 0; i < count; i++) {
    // Generate realistic feature combinations
    const cgpa = 5.5 + Math.random() * 4.5; // 5.5-10.0
    const skillCount = Math.floor(Math.random() * 15) + 2; // 2-17 skills
    const resumeScore = Math.floor(Math.random() * 80) + 20; // 20-100
    const internships = Math.floor(Math.random() * 5); // 0-4
    const projects = Math.floor(Math.random() * 10); // 0-9

    // Placement probability: correlate with strong features
    const baseProb =
      (cgpa / 10) * 0.3 +
      (skillCount / 15) * 0.2 +
      (resumeScore / 100) * 0.3 +
      (internships / 4) * 0.1 +
      (projects / 9) * 0.1;

    // Add some noise
    const noise = (Math.random() - 0.5) * 0.1;
    const placementLabel = baseProb + noise > 0.5 ? 1 : 0;

    trainingData.push({
      features: [cgpa, skillCount, resumeScore, internships, projects],
      label: placementLabel,
    });
  }

  return trainingData;
}

/**
 * Train the model on provided data
 * @param {Array} trainingData - Array of {features, label} objects
 * @returns {Promise<Object>} - Training history
 */
export async function trainModel(trainingData) {
  ensureModelDirectory();

  try {
    const model = buildModel();

    // Prepare training data tensors
    const features = trainingData.map(d => normalizeFeatures(d.features));
    const labels = trainingData.map(d => d.label);

    const xs = tf.tensor2d(features);
    const ys = tf.tensor2d(labels, [labels.length, 1]);

    // Train the model
    console.log('🤖 Training placement prediction model...');
    const history = await model.fit(xs, ys, {
      epochs: 150,
      batchSize: 32,
      validationSplit: 0.2,
      verbose: 0,
      shuffle: true,
    });

    console.log('✅ Model training completed!');

    // Save the model
    await model.save(`file://${MODEL_PATH}`);
    console.log(`✅ Model saved to ${MODEL_PATH}`);

    // Cleanup
    xs.dispose();
    ys.dispose();

    globalModel = model;

    return {
      success: true,
      message: 'Model trained and saved successfully',
      epochs: 150,
      finalLoss: history.history.loss[history.history.loss.length - 1],
      finalAccuracy:
        history.history.acc[history.history.acc.length - 1],
    };
  } catch (error) {
    console.error('Error training model:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Load pre-trained model from disk
 * @returns {Promise<Object>} - Model or error
 */
export async function loadModel() {
  try {
    if (globalModel) {
      return { success: true, model: globalModel };
    }

    ensureModelDirectory();

    // Check if model exists
    if (fs.existsSync(WEIGHTS_PATH)) {
      console.log('📦 Loading trained model from disk...');
      const model = await tf.loadLayersModel(`file://${WEIGHTS_PATH}`);
      globalModel = model;
      console.log('✅ Model loaded successfully!');
      return { success: true, model };
    } else {
      console.log('⚠️ No trained model found. Training a new model...');

      // Generate training data and train
      const trainingData = generateTrainingData(500);
      const trainResult = await trainModel(trainingData);

      if (trainResult.success) {
        const model = buildModel();
        globalModel = model;
        return { success: true, model };
      } else {
        return { success: false, error: trainResult.error };
      }
    }
  } catch (error) {
    console.error('Error loading model:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Predict placement probability for a student
 * @param {Object} studentFeatures - Student data
 * @returns {Promise<Object>} - Prediction result
 */
export async function predictPlacement(studentFeatures) {
  try {
    const {
      cgpa = 0,
      skillCount = 0,
      resumeSkillScore = 0,
      internships = 0,
      projects = 0,
    } = studentFeatures;

    // Load model if not already loaded
    const { success, model } = await loadModel();
    if (!success) {
      return {
        success: false,
        probability: null,
        error: 'Could not load prediction model',
      };
    }

    // Validate inputs
    if (
      cgpa < 0 ||
      cgpa > 10 ||
      skillCount < 0 ||
      resumeSkillScore < 0 ||
      internships < 0 ||
      projects < 0
    ) {
      return {
        success: false,
        probability: null,
        error: 'Invalid feature values',
      };
    }

    // Normalize features
    const normalizedFeatures = normalizeFeatures([
      cgpa,
      skillCount,
      resumeSkillScore,
      internships,
      projects,
    ]);

    // Make prediction
    const inputTensor = tf.tensor2d([normalizedFeatures]);
    const prediction = model.predict(inputTensor);
    const rawProbability = await prediction.data();
    const probability = rawProbability[0];

    // Denormalize to percentage
    const percentageProbability = denormalizeProbability(probability);

    // Generate insights
    const insights = generatePlacementInsights(
      {
        cgpa,
        skillCount,
        resumeSkillScore,
        internships,
        projects,
      },
      percentageProbability
    );

    // Cleanup
    inputTensor.dispose();
    prediction.dispose();

    return {
      success: true,
      probability: percentageProbability,
      rawProbability: probability,
      insights,
      features: {
        cgpa,
        skillCount,
        resumeSkillScore,
        internships,
        projects,
      },
    };
  } catch (error) {
    console.error('Error predicting placement:', error);
    return {
      success: false,
      probability: null,
      error: error.message,
    };
  }
}

/**
 * Generate AI insights based on prediction and student profile
 * @param {Object} features - Student features
 * @param {number} probability - Predicted placement probability (0-100)
 * @returns {Object} - Insights and recommendations
 */
export function generatePlacementInsights(features, probability) {
  const { cgpa, skillCount, resumeSkillScore, internships, projects } =
    features;

  const insights = [];
  const recommendations = [];

  // CGPA analysis
  if (cgpa >= 8.5) {
    insights.push('🎯 Excellent CGPA - Strong academic record');
  } else if (cgpa >= 7.5) {
    insights.push('✅ Good CGPA - Meets most company requirements');
  } else if (cgpa >= 6.5) {
    insights.push(
      '⚠️ Average CGPA - May restrict some company opportunities'
    );
    recommendations.push('Improve CGPA for better opportunities');
  } else {
    insights.push(
      '❌ Below average CGPA - Need to focus on improving academics'
    );
    recommendations.push('Priority: Improve academic performance');
  }

  // Skills analysis
  if (skillCount >= 12) {
    insights.push('🚀 Excellent skill diversity');
  } else if (skillCount >= 8) {
    insights.push('✅ Good number of skills');
  } else if (skillCount >= 4) {
    insights.push('⚠️ Limited skill count');
    recommendations.push('Acquire more technical skills');
  } else {
    insights.push('❌ Very few skills listed');
    recommendations.push('Learn and document more technical skills');
  }

  // Resume quality
  if (resumeSkillScore >= 80) {
    insights.push('💎 Outstanding resume skill score');
  } else if (resumeSkillScore >= 60) {
    insights.push('✅ Good resume quality');
  } else if (resumeSkillScore >= 40) {
    insights.push('⚠️ Resume could be improved');
    recommendations.push('Update resume with more relevant experiences');
  } else {
    insights.push('❌ Resume needs significant improvement');
    recommendations.push('Refactor resume with concrete experiences');
  }

  // Experience analysis
  if (internships >= 2 || projects >= 5) {
    insights.push('🌟 Strong practical experience');
  } else if (internships >= 1 || projects >= 2) {
    insights.push('✅ Some practical experience');
  } else {
    insights.push('⚠️ Limited practical experience');
    recommendations.push('Pursue internships and projects');
  }

  // Overall prediction message
  if (probability >= 80) {
    insights.push('🎉 HIGH placement probability!');
  } else if (probability >= 60) {
    insights.push('😊 MODERATE placement probability');
  } else if (probability >= 40) {
    insights.push('📈 LOW-MODERATE placement probability');
  } else {
    insights.push('⚠️ LOW placement probability');
  }

  return {
    insights,
    recommendations,
    confidenceLevel:
      probability >= 80
        ? 'HIGH'
        : probability >= 60
          ? 'MODERATE'
          : 'LOW',
  };
}

/**
 * Get model statistics
 * @returns {Promise<Object>} - Model info
 */
export async function getModelStats() {
  try {
    const { success, model } = await loadModel();

    if (!success || !model) {
      return { success: false, error: 'Model not available' };
    }

    return {
      success: true,
      modelName: 'Placement Prediction Neural Network',
      version: '1.0',
      architecture: {
        inputFeatures: 5,
        hiddenLayers: 3,
        outputUnits: 1,
        activationFunctions: ['relu', 'sigmoid'],
      },
      parameters: model.countParams(),
      trained: true,
      modelPath: MODEL_PATH,
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Retraining function for active learning
 * @param {Array} newTrainingData - New training samples
 * @returns {Promise<Object>} - Retraining result
 */
export async function retainModel(newTrainingData) {
  try {
    if (!Array.isArray(newTrainingData) || newTrainingData.length === 0) {
      return {
        success: false,
        error: 'Invalid training data provided',
      };
    }

    // Combine with synthetic data if needed
    const syntheticData = generateTrainingData(300);
    const combinedData = [...newTrainingData, ...syntheticData];

    const result = await trainModel(combinedData);
    return result;
  } catch (error) {
    console.error('Error retraining model:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}
