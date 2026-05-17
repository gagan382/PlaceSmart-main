import axios from 'axios';
import Students from '../models/student.js';
import * as pdfModule from 'pdf-parse';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
const TFIDF_THRESHOLD = parseFloat(process.env.TFIDF_SIMILARITY_THRESHOLD || '0.3');
const MATCHING_ALGORITHM = process.env.COMPANY_MATCHING_ALGORITHM || 'tfidf';

/**
 * Calculate TF-IDF similarity between resume and job description
 * Simple implementation using word overlap and term frequency
 */
function calculateTFIDFSimilarity(resumeText, jobDescription) {
  const normalizeText = (text) => 
    text.toLowerCase().split(/\s+/).filter(w => w.length > 3);

  const resumeWords = normalizeText(resumeText);
  const jobWords = normalizeText(jobDescription);

  if (resumeWords.length === 0 || jobWords.length === 0) return 0;

  // Calculate term frequency overlap
  const jobWordSet = new Set(jobWords);
  const matchingWords = resumeWords.filter(w => jobWordSet.has(w));
  
  // Similarity = matching words / total unique words
  const uniqueWords = new Set([...resumeWords, ...jobWords]);
  const similarity = matchingWords.length / uniqueWords.size;

  return Math.min(similarity * 100, 100); // Scale to 0-100
}

/**
 * Analyze resume text and extract skills using Python ML Service
 * POST /api/ml-analysis/analyze-resume
 * Body: { resumeText: string, studentId?: string }
 */
export const analyzeResumeController = async (req, res) => {
  try {
    const { resumeText, studentId } = req.body;
    const studentIdFromToken = req.user?.id;

    // Validate input
    if (!resumeText || typeof resumeText !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Resume text is required',
      });
    }

    if (resumeText.length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Resume text must be at least 20 characters',
      });
    }

    try {
      // Call Python ML Service for skill extraction
      const mlResponse = await axios.post(
        `${ML_SERVICE_URL}/analyze-resume`,
        { resume_text: resumeText },
        { timeout: 30000 }
      );

      if (!mlResponse.data.success) {
        return res.status(400).json({
          success: false,
          message: mlResponse.data.message || 'Skill extraction failed',
        });
      }

      const { skills, overall_score, summary } = mlResponse.data;

      // Update student profile if valid ID
      if (studentIdFromToken && Students) {
        try {
          await Students.findByIdAndUpdate(
            studentIdFromToken,
            {
              extractedSkills: skills,
              resumeSkillScore: overall_score,
              lastAnalysisDate: new Date(),
              resumeText: resumeText.substring(0, 5000), // Store first 5000 chars
            },
            { new: true }
          );
        } catch (dbErr) {
          console.log('Note: Database update skipped (demo mode or DB unavailable)');
        }
      }

      return res.json({
        success: true,
        skills,
        overall_score,
        summary,
        message: 'Resume analyzed successfully',
      });
    } catch (mlError) {
      console.error('ML Service Error:', mlError.message);
      return res.status(503).json({
        success: false,
        message: 'ML service unavailable. Please try again later.',
        fallback: true,
      });
    }
  } catch (err) {
    console.error('Analyze Resume Error:', err);
    res.status(500).json({
      success: false,
      message: 'Error analyzing resume',
    });
  }
};

/**
 * Get company recommendations based on skills
 * Uses TF-IDF or simple overlap matching
 * POST /api/ml-analysis/get-companies
 * Body: { overall_score: number, extracted_skills?: array, resumeText?: string }
 */
export const getCompaniesController = async (req, res) => {
  try {
    const { overall_score, extracted_skills, resumeText } = req.body;

    // Validate score
    if (overall_score === undefined || typeof overall_score !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'overall_score is required',
      });
    }

    // Try to get companies from database
    let companies = [];
    try {
      const Company = (await import('../models/company.js')).default;
      companies = await Company.find().lean();
    } catch (dbErr) {
      console.log('Using fallback company data (demo mode)');
      companies = getFallbackCompanies();
    }

    if (!companies || companies.length === 0) {
      companies = getFallbackCompanies();
    }

    // Tier companies by score and calculate match scores
    const tieredCompanies = tierAndScoreCompanies(
      companies,
      overall_score,
      extracted_skills || [],
      resumeText || ''
    );

    return res.json({
      success: true,
      companies: tieredCompanies,
      matchingAlgorithm: MATCHING_ALGORITHM,
      message: 'Companies retrieved successfully',
    });
  } catch (err) {
    console.error('Get Companies Error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching companies',
    });
  }
};

/**
 * Tier and score companies based on resume
 * Supports multiple matching algorithms
 */
function tierAndScoreCompanies(companies, overallScore, extractedSkills, resumeText) {
  const scoredCompanies = companies.map(company => {
    let matchScore = overallScore;

    // Calculate additional match score based on skill overlap
    if (extractedSkills && extractedSkills.length > 0) {
      const requiredSkills = company.required_skills || [];
      const matchingSkills = extractedSkills.filter(skill =>
        requiredSkills.some(rs => 
          rs.toLowerCase().includes(skill.name.toLowerCase()) ||
          skill.name.toLowerCase().includes(rs.toLowerCase())
        )
      );
      
      // Boost score if skills match
      const skillBoost = (matchingSkills.length / Math.max(requiredSkills.length, 1)) * 20;
      matchScore = Math.min(matchScore + skillBoost, 100);
    }

    // Use TF-IDF if algorithm specified and resume text available
    if (MATCHING_ALGORITHM === 'tfidf' && resumeText) {
      const jobDescription = `${company.description || ''} ${(company.required_skills || []).join(' ')}`;
      const tfidfScore = calculateTFIDFSimilarity(resumeText, jobDescription);
      // Blend with original score (70% original, 30% TF-IDF)
      matchScore = matchScore * 0.7 + tfidfScore * 0.3;
    }

    return {
      ...company,
      matchScore: Math.round(matchScore),
      matchPercentage: Math.round(matchScore),
    };
  });

  // Categorize by score tiers
  const premium = scoredCompanies
    .filter(c => c.matchScore >= 80)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 6);

  const tier1 = scoredCompanies
    .filter(c => c.matchScore >= 60 && c.matchScore < 80)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 6);

  const tier2 = scoredCompanies
    .filter(c => c.matchScore >= 40 && c.matchScore < 60)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 6);

  const startup = scoredCompanies
    .filter(c => c.matchScore < 40)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 6);

  return {
    PREMIUM: premium.length > 0 ? premium : [],
    'TIER-1': tier1.length > 0 ? tier1 : [],
    'TIER-2': tier2.length > 0 ? tier2 : [],
    STARTUP: startup.length > 0 ? startup : [],
    tierSummary: {
      premium: premium.length,
      tier1: tier1.length,
      tier2: tier2.length,
      startup: startup.length,
    },
  };
};

/**
 * Extract text from uploaded PDF
 * POST /api/ml-analysis/extract-pdf
 * Multipart: { pdf_file: File }
 */
export const extractPdfTextController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No PDF file provided',
      });
    }

    // Parse PDF
    const dataBuffer = req.file.buffer;
    const data = await pdfModule.default(dataBuffer);

    const extractedText = data.text;

    if (!extractedText || extractedText.length < 20) {
      return res.status(400).json({
        success: false,
        message: 'PDF contains insufficient text or could not be parsed',
      });
    }

    return res.json({
      success: true,
      text: extractedText,
      characterCount: extractedText.length,
      pageCount: data.numpages || 1,
      message: 'PDF text extracted successfully',
    });
  } catch (err) {
    console.error('Extract PDF Error:', err);
    res.status(500).json({
      success: false,
      message: 'Error extracting PDF text. Please upload a valid PDF file.',
    });
  }
};

/**
 * Admin: Upload training data and retrain ML model
 * POST /api/ml-analysis/admin/retrain
 * Requires: Admin token + CSV file with labeled placement outcomes
 * CSV Format: resume_text, skills, got_placed, company_tier
 */
export const adminRetrainModelController = async (req, res) => {
  try {
    // Check if admin only
    if (!req.user?.isAdmin && req.user?.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    if (!req.file || !req.file.mimetype.includes('text/csv')) {
      return res.status(400).json({
        success: false,
        message: 'CSV file is required',
      });
    }

    const csvText = req.file.buffer.toString('utf-8');
    const lines = csvText.split('\n').filter(l => l.trim());

    if (lines.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'CSV must contain at least 1 data row (plus header)',
      });
    }

    try {
      // Send to Python service for retraining
      const trainResponse = await axios.post(
        `${ML_SERVICE_URL}/retrain`,
        { csv_data: csvText },
        { timeout: 120000 } // 2 hour timeout for training
      );

      if (!trainResponse.data.success) {
        return res.status(400).json({
          success: false,
          message: trainResponse.data.message || 'Model retraining failed',
        });
      }

      const { model_performance, samples_processed, training_time } = trainResponse.data;

      // Log retraining event
      console.log(`✅ Model retraining completed:
        - Samples: ${samples_processed}
        - Accuracy: ${model_performance?.accuracy || 'N/A'}
        - Training time: ${training_time}s
      `);

      return res.json({
        success: true,
        message: 'Model retrained successfully',
        stats: {
          samplesProcessed: samples_processed,
          performance: model_performance,
          trainingTimeSeconds: training_time,
          retrainedAt: new Date(),
        },
      });
    } catch (mlErr) {
      console.error('Retrain ML Service Error:', mlErr.message);
      return res.status(503).json({
        success: false,
        message: 'ML service unavailable for retraining. Please try again later.',
      });
    }
  } catch (err) {
    console.error('Admin Retrain Error:', err);
    res.status(500).json({
      success: false,
      message: 'Error retraining model',
    });
  }
};

/**
 * Admin: Get model statistics and training history
 * GET /api/ml-analysis/admin/model-stats
 */
export const adminGetModelStatsController = async (req, res) => {
  try {
    // Check if admin only
    if (!req.user?.isAdmin && req.user?.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    try {
      // Fetch stats from Python service
      const statsResponse = await axios.get(`${ML_SERVICE_URL}/model-stats`, {
        timeout: 10000,
      });

      return res.json({
        success: true,
        stats: statsResponse.data,
        message: 'Model statistics retrieved',
      });
    } catch (mlErr) {
      console.log('ML service stats unavailable, returning defaults');
      return res.json({
        success: true,
        stats: {
          modelVersion: '1.0',
          trainingDate: null,
          lastRetrainingDate: null,
          samplesInTrainingSet: 0,
          currentAccuracy: null,
          status: 'deployed',
        },
        message: 'Default model statistics',
      });
    }
  } catch (err) {
    console.error('Get Model Stats Error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching model statistics',
    });
  }
};

/**
 * Fallback company data for demo mode
 */
function getFallbackCompanies() {
  return [
    {
      _id: '1',
      company_name: 'Google',
      description: 'Cloud computing and AI/ML solutions',
      required_skills: ['Python', 'JavaScript', 'TensorFlow', 'GCP'],
      hiring: true,
    },
    {
      _id: '2',
      company_name: 'Microsoft',
      description: 'Enterprise cloud solutions',
      required_skills: ['C#', '.NET', 'Azure', 'SQL'],
      hiring: true,
    },
    {
      _id: '3',
      company_name: 'Amazon',
      description: 'E-commerce and cloud infrastructure',
      required_skills: ['Java', 'Python', 'AWS', 'DynamoDB'],
      hiring: true,
    },
    {
      _id: '4',
      company_name: 'Meta',
      description: 'Social media platform',
      required_skills: ['React', 'Python', 'GraphQL', 'C++'],
      hiring: true,
    },
    {
      _id: '5',
      company_name: 'Flipkart',
      description: 'E-commerce platform India',
      required_skills: ['Java', 'JavaScript', 'MySQL', 'Redis'],
      hiring: true,
    },
    {
      _id: '6',
      company_name: 'Infosys',
      description: 'IT services and consulting',
      required_skills: ['Java', 'Python', 'Cloud', 'DevOps'],
      hiring: true,
    },
    {
      _id: '7',
      company_name: 'Accenture',
      description: 'Digital and technology services',
      required_skills: ['JavaScript', 'Java', 'Cloud', 'Agile'],
      hiring: true,
    },
    {
      _id: '8',
      company_name: 'TCS',
      description: 'IT services company',
      required_skills: ['C++', 'Python', 'Java', 'DevOps'],
      hiring: true,
    },
  ];
}
