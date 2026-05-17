import natural from 'natural';
import stopword from 'stopword';

/**
 * Comprehensive skill taxonomy for technical roles
 * Organized by category for better context-aware scoring
 */
const SKILL_DATABASE = {
  // Programming Languages
  languages: [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'php', 'ruby',
    'go', 'rust', 'kotlin', 'swift', 'objective-c', 'scala', 'perl', 'r',
    'matlab', 'sql', 'html', 'css', 'scss', 'sass', 'xml', 'json',
    'bash', 'shell', 'powershell', 'groovy', 'dart', 'elixir', 'haskell'
  ],

  // Frontend Frameworks & Libraries
  frontend: [
    'react', 'vue', 'angular', 'svelte', 'ember', 'backbone', 'knockout',
    'next.js', 'nuxt', 'gatsby', 'remix', 'sveltekit', 'astro',
    'tailwind', 'bootstrap', 'material-ui', 'chakra', 'styled-components',
    'redux', 'vuex', 'mobx', 'recoil', 'zustand', 'jotai',
    'webpack', 'vite', 'rollup', 'parcel', 'esbuild', 'turbopack'
  ],

  // Backend & Frameworks
  backend: [
    'node.js', 'node', 'express', 'fastapi', 'django', 'flask', 'spring',
    'laravel', 'symfony', 'asp.net', 'rails', 'gin', 'echo', 'chi',
    'fastify', 'hapi', 'koa', 'nestjs', 'strapi', 'graphql'
  ],

  // Databases
  databases: [
    'mongodb', 'mongoose', 'postgresql', 'mysql', 'mariadb', 'oracle',
    'redis', 'elasticsearch', 'firebase', 'dynamodb', 'cassandra',
    'couchdb', 'neo4j', 'memcached', 'sqlite', 'cockroachdb',
    'supabase', 'prisma', 'typeorm', 'sequelize', 'sqlalchemy'
  ],

  // DevOps & Cloud
  devops: [
    'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'google cloud',
    'heroku', 'vercel', 'netlify', 'gitlab', 'github', 'jenkins',
    'terraform', 'ansible', 'vagrant', 'ci/cd', 'circleci', 'travis',
    'github actions', 'gitlab ci', 'docker compose', 'helm'
  ],

  // Testing & QA
  testing: [
    'jest', 'mocha', 'chai', 'jasmine', 'karma', 'cypress', 'playwright',
    'selenium', 'pytest', 'unittest', 'rspec', 'junit', 'nunit',
    'testing library', 'enzyme', 'vitest', 'test automation'
  ],

  // Tools & Platforms
  tools: [
    'git', 'grep', 'postman', 'insomnia', 'datadog', 'newrelic',
    'slack', 'jira', 'confluence', 'figma', 'photoshop', 'sketch',
    'vscode', 'intellij', 'eclipse', 'sublime', 'vim', 'emacs'
  ],

  // APIs & Protocols
  apis: [
    'rest', 'rest api', 'graphql', 'websocket', 'grpc', 'soap',
    'oauth', 'jwt', 'saml', 'openid', 'http', 'https', 'ftp'
  ],

  // Soft Skills (context-dependent)
  soft_skills: [
    'leadership', 'communication', 'teamwork', 'collaboration',
    'problem-solving', 'analytical', 'critical thinking', 'creativity',
    'time management', 'adaptability', 'mentoring', 'presentation'
  ],

  // Methodologies
  methodologies: [
    'agile', 'scrum', 'kanban', 'waterfall', 'tdd', 'bdd', 'pair programming',
    'code review', 'git flow', 'devops', 'microservices', 'monolithic'
  ]
};

// Flatten all skills into single array
const ALL_SKILLS = Object.values(SKILL_DATABASE).flat();

/**
 * Context keywords that indicate skill proficiency section
 */
const CONTEXT_KEYWORDS = {
  experience: ['experience', 'worked', 'developed', 'built', 'implemented', 'deployed'],
  expertise: ['expertise', 'expert', 'proficient', 'skilled', 'specialized'],
  projects: ['project', 'projects', 'developed', 'created', 'built'],
  education: ['course', 'coursework', 'studied', 'learned'],
};

/**
 * Extract text from resume string (handles plain text)
 * @param {string} resumeText - Raw resume text
 * @returns {string} - Cleaned text
 */
export function extractTextFromResume(resumeText) {
  if (!resumeText || typeof resumeText !== 'string') {
    return '';
  }

  // Remove special characters and normalize whitespace
  let cleanedText = resumeText
    .replace(/[^\w\s\-.,@:/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return cleanedText;
}

/**
 * Tokenize and preprocess resume text
 * @param {string} text - Resume text
 * @returns {Array} - Array of preprocessed tokens
 */
function preprocessText(text) {
  const tokenizer = new natural.WordTokenizer();
  let tokens = tokenizer.tokenize(text.toLowerCase());

  // Remove stopwords
  const stopwords = stopword.getStopwords('en');
  tokens = stopword.removeStopwords(tokens, stopwords);

  // Remove very short tokens (likely noise)
  tokens = tokens.filter(token => token.length >= 2);

  return tokens;
}

/**
 * Find skill matches with context awareness
 * @param {string} text - Resume text
 * @param {Array} tokens - Preprocessed tokens
 * @returns {Object} - Extracted skills with scores
 */
function findSkillMatches(text, tokens) {
  const skillMatches = {};
  const textLower = text.toLowerCase();

  // Multi-word skill detection
  const ngrams = generateNGrams(tokens, 3);

  // Check for each skill
  for (const skill of ALL_SKILLS) {
    const skillTerms = skill.split(' ');
    const skillRegex = new RegExp(`\\b${skill}\\b`, 'gi');

    // Count occurrences
    const matches = (textLower.match(skillRegex) || []).length;

    if (matches > 0) {
      skillMatches[skill] = {
        occurrences: matches,
        context: extractContext(textLower, skill),
      };
    }
  }

  return skillMatches;
}

/**
 * Generate n-grams from tokens
 * @param {Array} tokens - Token array
 * @param {number} maxN - Maximum n-gram size
 * @returns {Array} - Array of n-grams
 */
function generateNGrams(tokens, maxN = 3) {
  const ngrams = [];

  for (let n = 2; n <= Math.min(maxN, tokens.length); n++) {
    for (let i = 0; i <= tokens.length - n; i++) {
      ngrams.push(tokens.slice(i, i + n).join(' '));
    }
  }

  return ngrams;
}

/**
 * Extract context around skill mention
 * @param {string} text - Resume text
 * @param {string} skill - Skill to find context for
 * @returns {string} - Context snippet
 */
function extractContext(text, skill) {
  const index = text.indexOf(skill.toLowerCase());
  if (index === -1) return '';

  const start = Math.max(0, index - 30);
  const end = Math.min(text.length, index + skill.length + 30);

  return text.slice(start, end).trim();
}

/**
 * Score skills based on multiple factors
 * @param {Object} skillMatches - Matched skills
 * @param {string} text - Resume text
 * @returns {Object} - Scored skills
 */
function scoreSkills(skillMatches, text) {
  const scoredSkills = {};
  const textLower = text.toLowerCase();

  for (const [skill, data] of Object.entries(skillMatches)) {
    let score = 0;

    // Base score: frequency
    score += data.occurrences * 10;

    // Context bonus: check if near experience keywords
    const contextScore = calculateContextBonus(data.context);
    score += contextScore;

    // Skill category boost
    const categoryBonus = getCategoryBonus(skill);
    score += categoryBonus;

    // Normalize score (0-100)
    score = Math.min(100, score);

    scoredSkills[skill] = {
      score: Math.round(score),
      occurrences: data.occurrences,
      context: data.context.substring(0, 100), // truncate for storage
    };
  }

  return scoredSkills;
}

/**
 * Calculate context bonus for skill
 * @param {string} context - Context around skill
 * @returns {number} - Bonus points
 */
function calculateContextBonus(context) {
  let bonus = 0;

  for (const [contextType, keywords] of Object.entries(CONTEXT_KEYWORDS)) {
    for (const keyword of keywords) {
      if (context.includes(keyword.toLowerCase())) {
        bonus += 15;
        break;
      }
    }
  }

  return bonus;
}

/**
 * Get category bonus for skill
 * @param {string} skill - Skill name
 * @returns {number} - Category bonus
 */
function getCategoryBonus(skill) {
  if (SKILL_DATABASE.backend.includes(skill)) return 15;
  if (SKILL_DATABASE.frontend.includes(skill)) return 12;
  if (SKILL_DATABASE.databases.includes(skill)) return 15;
  if (SKILL_DATABASE.devops.includes(skill)) return 18; // High value
  if (SKILL_DATABASE.testing.includes(skill)) return 10;
  if (SKILL_DATABASE.methodologies.includes(skill)) return 8;
  return 5; // neutral
}

/**
 * Main function: Extract and score skills from resume
 * @param {string} resumeText - Raw resume text
 * @returns {Object} - Extracted skills with scores
 */
export function extractSkillsFromResume(resumeText) {
  try {
    // Step 1: Extract and clean text
    const cleanedText = extractTextFromResume(resumeText);

    if (!cleanedText || cleanedText.length < 10) {
      return {
        success: false,
        skills: [],
        overallScore: 0,
        message: 'Resume text too short or empty',
      };
    }

    // Step 2: Tokenize and preprocess
    const tokens = preprocessText(cleanedText);

    if (tokens.length === 0) {
      return {
        success: false,
        skills: [],
        overallScore: 0,
        message: 'Could not process resume content',
      };
    }

    // Step 3: Find skill matches
    const skillMatches = findSkillMatches(cleanedText, tokens);

    // Step 4: Score skills
    const scoredSkills = scoreSkills(skillMatches, cleanedText);

    // Step 5: Calculate overall score
    const scores = Object.values(scoredSkills).map(s => s.score);
    const overallScore =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 0;

    // Step 6: Convert to array format for MongoDB storage
    const skillsArray = Object.entries(scoredSkills)
      .map(([skill, data]) => ({
        skill,
        score: data.score,
        context: data.context,
      }))
      .sort((a, b) => b.score - a.score); // Sort by score descending

    return {
      success: true,
      skills: skillsArray.slice(0, 30), // Top 30 skills
      overallScore,
      skillCount: skillsArray.length,
      extractedAt: new Date(),
    };
  } catch (error) {
    console.error('Error extracting skills:', error);
    return {
      success: false,
      skills: [],
      overallScore: 0,
      error: error.message,
    };
  }
}

/**
 * Get suggested companies based on extracted skills
 * @param {Array} extractedSkills - Array of extracted skills with scores
 * @returns {Object} - Skill categories and suggestions
 */
export function getSuggestedCompaniesBySkills(extractedSkills) {
  const skillNames = extractedSkills.map(s => s.skill.toLowerCase());

  const categories = {
    backendFocus: 0,
    frontendFocus: 0,
    fullstackFocus: 0,
    devopsFocus: 0,
    dataScienceFocus: 0,
  };

  // Count skills by category
  for (const skill of skillNames) {
    if (SKILL_DATABASE.backend.includes(skill)) categories.backendFocus++;
    if (SKILL_DATABASE.frontend.includes(skill)) categories.frontendFocus++;
    if (SKILL_DATABASE.devops.includes(skill)) categories.devopsFocus++;
    if (SKILL_DATABASE.databases.includes(skill)) categories.dataScienceFocus++;
  }

  // Determine primary focus
  const maxCategory = Object.entries(categories).reduce((a, b) =>
    b[1] > a[1] ? b : a
  );

  return {
    primaryFocus: maxCategory[0],
    skillDistribution: categories,
  };
}
