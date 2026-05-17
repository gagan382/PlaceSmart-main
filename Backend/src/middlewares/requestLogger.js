import morgan from "morgan";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, "../../logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Create write stream to log file
const accessLogStream = fs.createWriteStream(
  path.join(logsDir, "access.log"),
  { flags: "a" }
);

// Custom format for morgan
const customFormat =
  ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" - :response-time ms';

/**
 * @desc    Morgan middleware for request logging
 * Logs all HTTP requests with method, URL, status, response time, etc.
 */
export const requestLogger = morgan(customFormat, {
  stream: accessLogStream,
});

/**
 * @desc    Console logger for development
 */
export const consoleLogger = morgan("dev");

/**
 * @desc    Custom logging for security events (login attempts, errors, etc.)
 */
export const securityEventLogger = (message, data = {}) => {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [SECURITY] ${message} ${JSON.stringify(data)}`;
  
  const securityLogFile = path.join(logsDir, "security.log");
  fs.appendFileSync(securityLogFile, logMessage + "\n", "utf8");
  
  console.log(logMessage);
};

/**
 * @desc    Custom error logger
 */
export const errorLogger = (error, context = {}) => {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [ERROR] ${error.message} ${JSON.stringify(context)}`;
  
  const errorLogFile = path.join(logsDir, "error.log");
  fs.appendFileSync(errorLogFile, logMessage + "\n", "utf8");
  
  console.error(logMessage);
};
