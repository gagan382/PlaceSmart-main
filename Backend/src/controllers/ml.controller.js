import Student from "../models/student.js";
import { extractSkillsFromResume, getSuggestedCompaniesBySkills } from "../utils/resumeSkillExtraction.js";
import { predictPlacement, loadModel, trainModel, generateTrainingData, getModelStats } from "../utils/placementPredictionModel.js";

/**
 * Extract skills from resume text
 * POST /api/ml/extract-skills
 */
export const extractSkillsController = async (req, res) => {
  try {
    const { resumeText, studentId } = req.body;

    // Validate input
    if (!resumeText || typeof resumeText !== "string") {
      return res.status(400).json({
        success: false,
        message: "Resume text is required and must be a string",
      });
    }

    // Extract skills using NLP
    const extractionResult = extractSkillsFromResume(resumeText);

    if (!extractionResult.success) {
      return res.status(400).json({
        success: false,
        message: extractionResult.message || "Failed to extract skills",
      });
    }

    // Get suggestions based on skills
    const suggestions = getSuggestedCompaniesBySkills(
      extractionResult.skills
    );

    // Update student record if studentId provided
    if (studentId) {
      try {
        const updatedStudent = await Student.findByIdAndUpdate(
          studentId,
          {
            extractedSkills: extractionResult.skills,
            resumeSkillScore: extractionResult.overallScore,
            "mlMetadata.lastSkillExtractionDate": new Date(),
          },
          { new: true }
        );

        if (!updatedStudent) {
          console.warn(`Student not found: ${studentId}`);
        }
      } catch (dbError) {
        console.warn("Could not update student in DB:", dbError.message);
        // Continue despite DB error - return extraction results anyway
      }
    }

    return res.status(200).json({
      success: true,
      message: "Skills extracted successfully",
      data: {
        skills: extractionResult.skills.slice(0, 20), // Top 20 skills
        overallScore: extractionResult.overallScore,
        skillCount: extractionResult.skillCount,
        suggestions,
        extractedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Error extracting skills:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

/**
 * Predict placement probability
 * POST /api/ml/predict-placement
 */
export const predictPlacementController = async (req, res) => {
  try {
    const { studentId, cgpa, skillCount, resumeSkillScore, internships, projects } = req.body;

    // Validate required fields
    if (cgpa === undefined || typeof cgpa !== "number") {
      return res.status(400).json({
        success: false,
        message: "CGPA is required and must be a number",
      });
    }

    // Use provided values or defaults
    const features = {
      cgpa: Math.min(Math.max(cgpa, 0), 10), // Ensure 0-10 range
      skillCount: Math.max(skillCount || 0, 0),
      resumeSkillScore: Math.min(Math.max(resumeSkillScore || 0, 0), 100),
      internships: Math.max(internships || 0, 0),
      projects: Math.max(projects || 0, 0),
    };

    // Make prediction
    const predictionResult = await predictPlacement(features);

    if (!predictionResult.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate placement prediction",
        error: predictionResult.error,
      });
    }

    // Update student record if studentId provided
    if (studentId) {
      try {
        const updatedStudent = await Student.findByIdAndUpdate(
          studentId,
          {
            placementProbability: predictionResult.rawProbability,
            "mlMetadata.lastPredictionDate": new Date(),
          },
          { new: true }
        );

        if (!updatedStudent) {
          console.warn(`Student not found: ${studentId}`);
        }
      } catch (dbError) {
        console.warn("Could not update student in DB:", dbError.message);
        // Continue despite DB error
      }
    }

    /**
     * Suggest companies based on prediction and skills
     */
    const companySuggestions = generateCompanySuggestions(
      predictionResult.probability,
      features.skillCount
    );

    return res.status(200).json({
      success: true,
      message: "Placement prediction completed",
      data: {
        placementProbability: predictionResult.probability,
        confidenceLevel: predictionResult.insights.confidenceLevel,
        insights: predictionResult.insights.insights,
        recommendations: predictionResult.insights.recommendations,
        companySuggestions,
        features: predictionResult.features,
        predictedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Error predicting placement:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

/**
 * Get ML profile for a student
 * GET /api/ml/student-profile/:studentId
 */
export const getStudentMLProfileController = async (req, res) => {
  try {
    const { studentId } = req.params;

    // Fetch student
    const student = await Student.findById(studentId).select(
      "name email cgpa no_of_internships extractedSkills resumeSkillScore placementProbability softSkillScore mlMetadata"
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Prepare ML profile
    const mlProfile = {
      studentName: student.name,
      studentEmail: student.email,
      academicMetrics: {
        cgpa: student.cgpa || 0,
        internships: student.no_of_internships || 0,
      },
      mlMetrics: {
        extractedSkills: student.extractedSkills || [],
        resumeSkillScore: student.resumeSkillScore || 0,
        placementProbability: student.placementProbability
          ? Math.round(student.placementProbability * 100)
          : null,
        softSkillScore: student.softSkillScore || null,
      },
      metadata: student.mlMetadata || {},
    };

    return res.status(200).json({
      success: true,
      message: "Student ML profile retrieved",
      data: mlProfile,
    });
  } catch (error) {
    console.error("Error fetching student ML profile:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

/**
 * Get ML model statistics
 * GET /api/ml/model-stats
 */
export const getModelStatsController = async (req, res) => {
  try {
    const modelStats = await getModelStats();

    if (!modelStats.success) {
      return res.status(500).json({
        success: false,
        message: "Could not retrieve model statistics",
        error: modelStats.error,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Model statistics retrieved",
      data: modelStats,
    });
  } catch (error) {
    console.error("Error retrieving model stats:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

/**
 * Initialize and train the ML model
 * POST /api/ml/train-model (Admin only)
 */
export const trainModelController = async (req, res) => {
  try {
    // Check admin privileges (middleware should handle this)
    const { dataSize = 500 } = req.body;

    if (dataSize < 100 || dataSize > 10000) {
      return res.status(400).json({
        success: false,
        message: "Data size must be between 100 and 10000",
      });
    }

    // Generate training data
    const trainingData = generateTrainingData(dataSize);

    // Train model
    const trainingResult = await trainModel(trainingData);

    if (!trainingResult.success) {
      return res.status(500).json({
        success: false,
        message: "Model training failed",
        error: trainingResult.error,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Model trained successfully",
      data: {
        ...trainingResult,
        trainingDate: new Date(),
      },
    });
  } catch (error) {
    console.error("Error training model:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

/**
 * Bulk predict placement for all students
 * POST /api/ml/bulk-predict (Admin only)
 */
export const bulkPredictPlacementController = async (req, res) => {
  try {
    const students = await Student.find().select(
      "name cgpa no_of_internships resumeSkillScore"
    );

    if (!students || students.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No students found",
      });
    }

    const predictions = [];
    let successCount = 0;

    for (const student of students) {
      try {
        const result = await predictPlacement({
          cgpa: student.cgpa || 0,
          skillCount: student.extractedSkills?.length || 0,
          resumeSkillScore: student.resumeSkillScore || 0,
          internships: student.no_of_internships || 0,
          projects: 0,
        });

        if (result.success) {
          // Update student with prediction
          await Student.findByIdAndUpdate(student._id, {
            placementProbability: result.rawProbability,
            "mlMetadata.lastPredictionDate": new Date(),
          });

          predictions.push({
            studentId: student._id,
            studentName: student.name,
            cgpa: student.cgpa,
            placementProbability: result.probability,
            insights: result.insights.insights,
          });

          successCount++;
        }
      } catch (err) {
        console.error(`Error predicting for student ${student._id}:`, err);
      }
    }

    return res.status(200).json({
      success: true,
      message: `Bulk predictions completed: ${successCount}/${students.length}`,
      data: {
        totalStudents: students.length,
        successfulPredictions: successCount,
        predictions: predictions.sort(
          (a, b) => b.placementProbability - a.placementProbability
        ),
      },
    });
  } catch (error) {
    console.error("Error in bulk prediction:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

/**
 * Helper function to suggest companies based on placement probability and skills
 */
function generateCompanySuggestions(probability, skillCount) {
  const suggestions = [];

  if (probability >= 80 && skillCount >= 8) {
    suggestions.push({
      tier: "PREMIUM",
      companies: [
        "Google",
        "Microsoft",
        "Amazon",
        "Apple",
        "Meta",
      ],
      description: "Top global tech companies with high hiring standards",
    });
  }

  if (probability >= 60 && skillCount >= 6) {
    suggestions.push({
      tier: "TIER-1",
      companies: [
        "Goldman Sachs",
        "JP Morgan",
        "Morgan Stanley",
        "Deloitte",
        "Accenture",
      ],
      description: "Leading multinational companies",
    });
  }

  if (probability >= 40) {
    suggestions.push({
      tier: "TIER-2",
      companies: [
        "TCS",
        "Infosys",
        "Wipro",
        "HCL",
        "Tech Mahindra",
      ],
      description: "Major IT and consulting firms",
    });
  }

  if (skillCount >= 4) {
    suggestions.push({
      tier: "STARTUP",
      companies: [
        "Series A-B Startups",
        "Growth Stage Tech",
        "Innovation Labs",
      ],
      description: "Dynamic and innovative companies",
    });
  }

  return suggestions;
}

/**
 * Get insights for improving placement chances
 * GET /api/ml/improvement-suggestions/:studentId
 */
export const getImprovementSuggestionsController = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await Student.findById(studentId).select(
      "cgpa no_of_internships extractedSkills resumeSkillScore placementProbability"
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const suggestions = [];
    const currentScore = student.placementProbability
      ? student.placementProbability * 100
      : 0;

    // CGPA improvement suggestions
    if (student.cgpa < 7) {
      suggestions.push({
        area: "CGPA",
        current: student.cgpa,
        target: 7.5,
        impact: "HIGH",
        actions: [
          "Focus on assignments and exams",
          "Attend additional study sessions",
          "Get tutoring for challenging subjects",
        ],
      });
    }

    // Skill improvement suggestions
    const skillCount = student.extractedSkills?.length || 0;
    if (skillCount < 8) {
      suggestions.push({
        area: "TECHNICAL SKILLS",
        current: skillCount,
        target: 10,
        impact: "HIGH",
        actions: [
          `Learn 3-4 in-demand skills`,
          "Take online courses (Udemy, Coursera)",
          "Build projects showcasing these skills",
          "Update resume with new skills",
        ],
      });
    }

    // Experience improvement suggestions
    if (student.no_of_internships === 0) {
      suggestions.push({
        area: "INTERNSHIP EXPERIENCE",
        current: student.no_of_internships,
        target: 1,
        impact: "HIGH",
        actions: [
          "Apply to summer internship programs",
          "Look for virtual/remote internships",
          "Network with industry professionals",
        ],
      });
    }

    // Resume quality suggestions
    if (student.resumeSkillScore < 60) {
      suggestions.push({
        area: "RESUME QUALITY",
        current: student.resumeSkillScore,
        target: 80,
        impact: "MEDIUM",
        actions: [
          "Add quantifiable achievements",
          "Improve technical skill descriptions",
          "Include project links/GitHub",
          "Use action verbs in bullet points",
        ],
      });
    }

    return res.status(200).json({
      success: true,
      message: "Improvement suggestions generated",
      data: {
        currentPlacementScore: currentScore,
        suggestions: suggestions.length > 0
          ? suggestions
          : [
              {
                message: "Great job! Keep maintaining your performance.",
                area: "OVERALL",
              },
            ],
        estimatedImpact: "Following these suggestions could improve placement chances by 15-30%",
      },
    });
  } catch (error) {
    console.error("Error generating suggestions:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};
