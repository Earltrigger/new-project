const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

// Path to feedback.json file
const feedbackFile = path.join(__dirname, 'feedback.json');

// Ensure file exists with an empty array
if (!fs.existsSync(feedbackFile)) {
  fs.writeFileSync(feedbackFile, JSON.stringify([]));
}

// Helper: read feedbacks from file
function readFeedbacks() {
  const data = fs.readFileSync(feedbackFile);
  return JSON.parse(data);
}

// Helper: write feedbacks to file
function writeFeedbacks(feedbacks) {
  fs.writeFileSync(feedbackFile, JSON.stringify(feedbacks, null, 2));
}

// Middleware
app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Serve static files from frontend/public
app.use(express.static(path.join(__dirname, '../frontend/public')));

// Handle form POST (submit feedback)
app.post('/api/feedback', (req, res) => {
  const feedbacks = readFeedbacks();

  const newFeedback = {
    id: feedbacks.length + 1,
    service: req.body.service || '',
    overallExperience: parseInt(req.body.overallExperience) || 0,
    easyBooking: req.body.easyBooking === 'true',
    bookingComment: req.body.bookingComment || '',
    comfortRating: parseInt(req.body.comfortRating) || 0,
    equipmentGood: req.body.equipmentGood === 'true',
    equipmentComment: req.body.equipmentComment || '',
    serviceQuality: parseInt(req.body.serviceQuality) || 0,
    professionalism: parseInt(req.body.professionalism) || 0,
    futureUse: parseInt(req.body.futureUse) || 0,
    recommend: parseInt(req.body.recommend) || 0,
    otherComments: req.body.otherComments || '',
    status: 'pending',
    date: new Date().toISOString()
  };

  feedbacks.push(newFeedback);
  writeFeedbacks(feedbacks);

  console.log('Feedback submitted:', newFeedback);
  res.status(201).json({ message: 'Feedback received!', feedback: newFeedback });
});

// Get all feedback (for admin dashboard)
app.get('/api/feedback', (req, res) => {
  const feedbacks = readFeedbacks();
  res.json(feedbacks);
});

// Update feedback status
app.put('/api/feedback/:id/status', (req, res) => {
  const feedbackId = parseInt(req.params.id);
  const { status } = req.body;

  const feedbacks = readFeedbacks();
  const feedback = feedbacks.find(f => f.id === feedbackId);

  if (!feedback) {
    return res.status(404).json({ message: 'Feedback not found' });
  }

  feedback.status = status;
  writeFeedbacks(feedbacks);

  res.json({ message: 'Status updated', feedback });
});

// Root route (serve HTML form)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/public/index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
