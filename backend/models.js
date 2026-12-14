import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, default: 'Software Engineer' },
  },
  { timestamps: true }
);

const testResultSchema = new mongoose.Schema(
  {
    index: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    input: { type: String, maxlength: 20000 },
    expected: { type: String, maxlength: 20000 },
    actual: { type: String, maxlength: 20000 },
  },
  { _id: false }
);

const submissionFields = {
  problemId: { type: Number, required: true },
  problemTitle: { type: String, required: true, maxlength: 160 },
  language: { type: String, required: true, maxlength: 40 },
  code: { type: String, required: true, maxlength: 100000 },
  status: { type: String, required: true, maxlength: 60 },
  runtime: { type: String, default: '—', maxlength: 40 },
  memory: { type: String, default: '—', maxlength: 40 },
  passedTests: { type: Number, default: 0, min: 0 },
  totalTests: { type: Number, default: 0, min: 0 },
  submittedAt: { type: Date, default: Date.now },
  testResults: { type: [testResultSchema], default: [] },
};

const submissionSchema = new mongoose.Schema(submissionFields, { _id: false });

const progressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    solved: { type: [Number], default: [] },
    submissions: { type: [submissionSchema], default: [] },
    streak: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

const savedSubmissionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ...submissionFields,
});
savedSubmissionSchema.index({ userId: 1, submittedAt: -1 });
savedSubmissionSchema.index({ userId: 1, problemId: 1, submittedAt: -1 });

export const User = mongoose.model('User', userSchema);
export const Progress = mongoose.model('Progress', progressSchema);
export const Submission = mongoose.model('Submission', savedSubmissionSchema);
