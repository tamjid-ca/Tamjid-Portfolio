import mongoose, { Schema, type Model } from 'mongoose';

export interface ProfileDocument {
  _id: mongoose.Types.ObjectId;
  singletonKey: string;
  fullName: string;
  professionalTitle: string;
  taglineRoles?: string[];
  avatarUrl: string;
  avatarPublicId?: string;
  avatarAlt: string;
  email: string;
  phone: string;
  phoneHref: string;
  birthdayDisplay: string;
  birthdayDateTime: string;
  location: string;
  lastUpdatedDisplay?: string;
  showContactsLabel: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  interestsHeading: string;
  educationHeading: string;
  certificationsHeading: string;
  experienceHeading: string;
  achievementsHeading: string;
  portfolioHeading: string;
  skillsHeading: string;
  resumeHeading: string;
  contactHeading: string;
  createdAt: Date;
  updatedAt: Date;
}

const profileSchema = new Schema<ProfileDocument>(
  {
    singletonKey: {
      type: String,
      required: true,
      default: 'default',
      unique: true,
    },
    fullName: { type: String, required: true, trim: true },
    professionalTitle: { type: String, required: true, trim: true },
    taglineRoles: { type: [String], default: undefined },
    avatarUrl: { type: String, required: true, trim: true },
    avatarPublicId: { type: String, trim: true },
    avatarAlt: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    phoneHref: { type: String, required: true, trim: true },
    birthdayDisplay: { type: String, required: true, trim: true },
    birthdayDateTime: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    lastUpdatedDisplay: {
      type: String,
      trim: true,
      default: 'November 2026',
    },
    showContactsLabel: {
      type: String,
      required: true,
      trim: true,
      default: 'Show Contacts',
    },
    aboutHeading: {
      type: String,
      required: true,
      trim: true,
      default: 'About',
    },
    aboutParagraphs: {
      type: [String],
      required: true,
      default: [],
    },
    interestsHeading: {
      type: String,
      required: true,
      trim: true,
      default: 'Interests',
    },
    educationHeading: {
      type: String,
      required: true,
      trim: true,
      default: 'Education',
    },
    certificationsHeading: {
      type: String,
      required: true,
      trim: true,
      default: 'Online Certification',
    },
    experienceHeading: {
      type: String,
      required: true,
      trim: true,
      default: 'Experience',
    },
    achievementsHeading: {
      type: String,
      required: true,
      trim: true,
      default: 'Competitions & Achievements',
    },
    portfolioHeading: {
      type: String,
      required: true,
      trim: true,
      default: 'Projects',
    },
    skillsHeading: {
      type: String,
      required: true,
      trim: true,
      default: 'Skills',
    },
    resumeHeading: {
      type: String,
      required: true,
      trim: true,
      default: 'Resume & Links',
    },
    contactHeading: {
      type: String,
      required: true,
      trim: true,
      default: 'Contact',
    },
  },
  { timestamps: true }
);

export const ProfileModel: Model<ProfileDocument> =
  (mongoose.models.Profile as Model<ProfileDocument>) ||
  mongoose.model<ProfileDocument>('Profile', profileSchema);
