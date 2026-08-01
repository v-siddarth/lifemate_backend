const mongoose = require('mongoose');

/**
 * Resume Schema - Complete Resume Management System
 * Comprehensive schema with 22 sections for Universal Healthcare Resumes
 */
const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  
  title: {
    type: String,
    required: [true, 'Resume title is required'],
    trim: true,
    maxlength: [100, 'Resume title cannot exceed 100 characters'],
  },

  profession: {
    type: String,
    trim: true,
    default: 'Other',
  },

  tier: {
    type: String,
    enum: ['Free', 'Premium'],
    default: 'Free',
  },

  // 1. Personal Information
  personalInfo: {
    fullName: { type: String, required: [true, 'Full name is required'], trim: true },
    photoUrl: { type: String, trim: true },
    gender: { type: String, trim: true },
    dateOfBirth: { type: Date },
    nationality: { type: String, trim: true },
    maritalStatus: { type: String, trim: true },
    email: { type: String, required: [true, 'Email is required'], trim: true, lowercase: true },
    phone: { type: String, trim: true },
    whatsappNumber: { type: String, trim: true },
    linkedIn: { type: String, trim: true },
    careerMedProfileUrl: { type: String, trim: true },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },
    permanentAddress: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },
    preferredJobLocations: [{ type: String, trim: true }],
    willingToRelocate: { type: Boolean, default: false },
    passportAvailability: { type: Boolean, default: false },
    drivingLicense: { type: Boolean, default: false },
  },

  // 2. Professional Details
  professionalDetails: {
    currentDesignation: { type: String, trim: true },
    professionalTitle: { type: String, trim: true },
    department: { type: String, trim: true },
    currentEmployer: { type: String, trim: true },
    totalExperience: { type: Number },
    relevantExperience: { type: Number },
    employmentTypePreferred: [{ type: String, trim: true }],
    preferredShifts: [{ type: String, trim: true }],
    noticePeriod: { type: String, trim: true },
    currentSalary: { type: String, trim: true },
    expectedSalary: { type: String, trim: true },
  },

  // 3. Professional Summary
  summary: {
    type: String,
    trim: true,
    maxlength: [2000, 'Summary cannot exceed 2000 characters'],
  },

  // 4. Career Objective
  careerObjective: {
    type: String,
    trim: true,
    maxlength: [1000, 'Career Objective cannot exceed 1000 characters'],
  },

  // 5. Educational Qualifications
  education: [{
    degree: { type: String, required: true, trim: true },
    field: { type: String, required: true, trim: true }, // Specialization
    institution: { type: String, required: true, trim: true },
    university: { type: String, trim: true }, // University/Board
    yearOfCompletion: { type: Number, required: true },
    grade: { type: String, trim: true }, // Grade/Percentage
    isVisible: { type: Boolean, default: true },
  }],

  // 6. Registration / License Details
  registrationDetails: [{
    registrationType: { type: String, trim: true },
    registrationNumber: { type: String, trim: true },
    authority: { type: String, trim: true },
    validTill: { type: Date },
    verified: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
  }],

  // 7. Work Experience
  workExperience: [{
    position: { type: String, required: true, trim: true }, // Designation
    company: { type: String, required: true, trim: true }, // Organization Name
    department: { type: String, trim: true },
    employmentType: { type: String, trim: true },
    location: { type: String, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, trim: true }, // Responsibilities
    achievements: [{ type: String, trim: true }], // Major Achievements
    supervisorName: { type: String, trim: true },
    isVisible: { type: Boolean, default: true },
  }],

  // 8. Areas of Expertise
  areasOfExpertise: [{ type: String, trim: true }],

  // 9. Technical Skills
  technicalSkills: [{ type: String, trim: true }],

  // 10. Clinical / Professional Skills
  clinicalSkills: [{ type: String, trim: true }],

  // 11. Certifications
  certifications: [{
    name: { type: String, required: true, trim: true },
    issuingOrganization: { type: String, required: true, trim: true },
    issueDate: { type: Date, required: true },
    expiryDate: { type: Date },
    credentialId: { type: String, trim: true },
    isVisible: { type: Boolean, default: true },
  }],

  // 12. Workshops / CMEs / Conferences
  workshops: [{
    event: { type: String, trim: true },
    organization: { type: String, trim: true },
    year: { type: Number },
    role: { type: String, trim: true },
    isVisible: { type: Boolean, default: true },
  }],
  workshopDetails: [{
    name: { type: String, trim: true },
    yearMonth: { type: String, trim: true },
    organization: { type: String, trim: true },
    role: { type: String, trim: true }, // Faculty/delegate
    isVisible: { type: Boolean, default: true },
  }],

  // 13. Research / Publications
  researchPublications: [{ type: String, trim: true }],
  researchDetails: [{
    type: { type: String, trim: true },
    articleName: { type: String, trim: true },
    journal: { type: String, trim: true },
    year: { type: Number },
    issue: { type: String, trim: true },
    isVisible: { type: Boolean, default: true },
  }],

  // 14. Awards & Achievements
  awards: [{ type: String, trim: true }],
  awardDetails: [{
    name: { type: String, trim: true },
    year: { type: Number },
    awardedBy: { type: String, trim: true },
    isVisible: { type: Boolean, default: true },
  }],

  // 15. Projects
  projects: [{
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, maxlength: [1000, 'Project description cannot exceed 1000 characters'] },
    technologies: [{ type: String, trim: true }],
    url: { type: String, trim: true },
    isVisible: { type: Boolean, default: true },
  }],
  projectDetails: [{
    name: { type: String, required: true, trim: true },
    year: { type: Number },
    organization: { type: String, trim: true },
    status: { type: String, enum: ['Ongoing', 'Completed'], default: 'Completed' },
    isVisible: { type: Boolean, default: true },
  }],

  // 16. Languages Known
  languages: [{
    name: { type: String, required: true, trim: true },
    read: { type: Boolean, default: false },
    write: { type: Boolean, default: false },
    speak: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
  }],

  // Hobbies
  hobbies: [{ type: String, trim: true }],

  // 17. Professional Memberships
  professionalMemberships: [{ type: String, trim: true }],
  membershipDetails: [{
    organization: { type: String, trim: true },
    type: { type: String, enum: ['Lifetime', 'Full time', 'Associate', 'Other'], default: 'Full time' },
    memberNo: { type: String, trim: true },
    isVisible: { type: Boolean, default: true },
  }],

  // 18. Computer Skills
  computerSkills: [{ type: String, trim: true }],

  // 19. Soft Skills
  softSkills: [{ type: String, trim: true }],

  // 20. Volunteer Work
  volunteerWork: [{ type: String, trim: true }],

  // 21. References
  references: [{
    name: { type: String, trim: true },
    designation: { type: String, trim: true },
    organization: { type: String, trim: true },
    mobile: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    isVisible: { type: Boolean, default: true },
  }],

  // 22. Declaration
  declaration: {
    text: { type: String, trim: true, default: 'I hereby declare that the information provided in this resume is true and accurate to the best of my knowledge.' },
    date: { type: Date },
    place: { type: String, trim: true },
    signatureUrl: { type: String, trim: true },
  },

  // CareerMed Exclusive Fields
  careerMedExclusive: {
    showVerifiedBadge: { type: Boolean, default: true },
    showRegistrationVerified: { type: Boolean, default: true },
    showMobileVerified: { type: Boolean, default: true },
    showEmailVerified: { type: Boolean, default: true },
    showBackgroundVerified: { type: Boolean, default: false },
    resumeLastUpdated: { type: Date, default: Date.now },
  },

  // Custom Sections (for flexibility)
  customSections: [{
    title: { type: String, required: true, trim: true },
    content: { type: String, trim: true },
    items: [{ type: String, trim: true }],
    isVisible: { type: Boolean, default: true },
  }],

  // Styling Options
  styling: {
    fontFamily: { type: String, enum: ['Arial', 'Times New Roman', 'Calibri', 'Georgia', 'Helvetica'], default: 'Arial' },
    fontSize: { type: Number, min: 10, max: 14, default: 11 },
    primaryColor: { type: String, default: '#000000' },
    accentColor: { type: String, default: '#2563eb' },
    spacing: { type: String, enum: ['compact', 'normal', 'relaxed'], default: 'normal' },
  },

  // PDF URL and Public ID
  pdfUrl: { type: String, trim: true },
  pdfPublicId: { type: String, trim: true },
  pdfDriveFileId: { type: String, trim: true },

  // Default resume flag
  isDefault: { type: Boolean, default: false },

  // Statistics
  stats: {
    views: { type: Number, default: 0 },
    downloads: { type: Number, default: 0 },
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Indexes
resumeSchema.index({ userId: 1, isDefault: 1 });
resumeSchema.index({ userId: 1, createdAt: -1 });

// Ensure only one default resume per user
resumeSchema.pre('save', async function(next) {
  if (this.isDefault && this.isModified('isDefault')) {
    await this.constructor.updateMany(
      { userId: this.userId, _id: { $ne: this._id } },
      { $set: { isDefault: false } }
    );
  }
  
  if (this.isModified()) {
    this.careerMedExclusive.resumeLastUpdated = new Date();
  }
  next();
});

module.exports = mongoose.model('Resume', resumeSchema);
