import axios from 'axios';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

/**
 * Call Python ML service to analyze resume
 * @param {string} resumeText - Text from the resume
 * @returns {Promise<Object>} - Analysis results with skills and company recommendations
 */
export async function analyzeResumeWithML(resumeText) {
  try {
    if (!resumeText || typeof resumeText !== 'string') {
      throw new Error('Resume text is required');
    }

    const response = await axios.post(`${ML_SERVICE_URL}/analyze-resume`, {
      resume_text: resumeText,
    }, {
      timeout: 10000, // 10 second timeout
    });

    if (response.data.success) {
      return {
        success: true,
        data: {
          skills: response.data.extracted_skills,
          overallScore: response.data.overall_score,
          skillCount: response.data.skill_count,
          companyRecommendations: response.data.company_recommendations,
          summary: response.data.summary,
        },
      };
    } else {
      throw new Error('ML Service returned failure');
    }
  } catch (error) {
    console.error('ML Service Error:', error.message);
    return {
      success: false,
      error: error.message || 'Failed to analyze resume',
    };
  }
}

/**
 * Predict placement probability
 * @param {Object} studentMetrics - Student data (cgpa, skills, etc.)
 * @returns {Promise<Object>} - Placement prediction
 */
export async function predictPlacementWithML(studentMetrics) {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/predict-placement`, studentMetrics, {
      timeout: 5000,
    });

    if (response.data.success) {
      return {
        success: true,
        data: response.data,
      };
    } else {
      throw new Error('Prediction failed');
    }
  } catch (error) {
    console.error('Prediction Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
}
