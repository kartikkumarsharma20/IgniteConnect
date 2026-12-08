const mongoose = require('mongoose');

const PROJECT_STATUSES = [
  'PLANNING',
  'IN_PROGRESS',
  'SUBMITTED',
  'CHANGES_REQUIRED',
  'APPROVED',
  'COMPLETED',
];

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [120, 'Project name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    teamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'teamId is required'],
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    technologies: {
      type: [String],
      default: [],
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true,
    },
    liveUrl: {
      type: String,
      default: '',
      trim: true,
    },
    linkedinUrl: {
      type: String,
      default: '',
      trim: true,
    },
    docsUrl: {
      type: String,
      default: '',
      trim: true,
    },
    reportSummary: {
      problemStatement: { type: String, default: '' },
      objectives: { type: String, default: '' },
      implementationSummary: { type: String, default: '' },
      keyFeatures: { type: [String], default: [] },
      outcome: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: PROJECT_STATUSES,
      default: 'PLANNING',
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    deadline: {
      type: Date,
      default: null,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('Project', projectSchema);
module.exports.PROJECT_STATUSES = PROJECT_STATUSES;
