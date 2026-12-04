const fs = require('fs');
const path = require('path');
const https = require('https');

const MODELS_DIR = path.join(__dirname, '../public/models');

// Ensure models directory exists
if (!fs.existsSync(MODELS_DIR)) {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
}

const MODELS = [
  // Face detection models
  'tiny_face_detector_model-shard1',
  'tiny_face_detector_model-weights_manifest.json',
  
  // Face landmark models
  'face_landmark_68_model-shard1',
  'face_landmark_68_model-weights_manifest.json',
  
  // Face recognition models
  'face_recognition_model-shard1',
  'face_recognition_model-shard2',
  'face_recognition_model-weights_manifest.json',
  
  // Face expression models
  'face_expression_model-shard1',
  'face_expression_model-weights_manifest.json'
];

const BASE_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/';

async function downloadFile(url, filePath) {
  return new Promise((resolve, reject) => {
    console.log(`Downloading ${url} to ${filePath}`);
    
    const file = fs.createWriteStream(filePath);
    
    https.get(url, (response) => {
      response.pipe(file);
      
      file.on('finish', () => {
        file.close();
        console.log(`Downloaded ${filePath}`);
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(filePath, () => {}); // Delete the file on error
      console.error(`Error downloading ${url}: ${err.message}`);
      reject(err);
    });
  });
}

async function downloadModels() {
  for (const model of MODELS) {
    const modelPath = path.join(MODELS_DIR, model);
    
    // Skip if file already exists
    if (fs.existsSync(modelPath)) {
      console.log(`Model ${model} already exists, skipping...`);
      continue;
    }
    
    const modelUrl = `${BASE_URL}${model}`;
    
    try {
      await downloadFile(modelUrl, modelPath);
    } catch (error) {
      console.error(`Failed to download ${model}: ${error.message}`);
    }
  }
  
  console.log('All models downloaded successfully!');
}

downloadModels().catch(console.error); 