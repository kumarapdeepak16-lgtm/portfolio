export interface ProfileData {
  name: string;
  headline: string;
  heroTagline: string;
  heroDescription: string;
  aboutParagraphs: string[];
  degree: string;
  specialization: string;
  institution: string;
  location: string;
  academicStatus: string;
  email: string;
  linkedinUrl: string;
  githubHandle: string;
  githubUrl: string;
  profilePhotoUrl: string;
  coverPhotoUrl: string;
  technicalResumePdfUrl: string;
  founderResumePdfUrl: string;
  technicalResumeSummary: string;
  founderResumeSummary: string;
}

export interface ProgrammingSkill {
  id: string;
  name: string;
  domainTag: string;
  description: string;
  proficiencyLabel: string;
  relatedProjects: string[];
  published: boolean;
}

export interface IndustrySkillGroup {
  label: string;
  items: string[];
}

export interface IndustryDomain {
  id: string;
  code: string;
  title: string;
  description: string;
  groups: IndustrySkillGroup[];
}

export type IpKind = 'patent' | 'copyright';

export interface IpRecord {
  id: string;
  code: string;
  kind: IpKind;
  statusLabel: 'Published Patent' | 'Granted Patent' | 'Copyright Granted';
  title: string;
  officialTitle: string;
  summary: string;
  highlights: string[];
  patentPublicationNumber: string;
  inventorDetails: string;
  publicationDate: string;
  copyrightRegistrationNumber: string;
  grantDate: string;
  coverImageUrl: string;
  documentPdfUrl: string;
  verificationUrl: string;
  disclaimerNote: string;
  published: boolean;
}

export interface MediaScreenshot {
  id: string;
  url: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  category: 'completed' | 'startup';
  code: string;
  title: string;
  statusLabel: string;
  shortSummary: string;
  overview: string;
  problemStatement: string;
  proposedSolution: string;
  technicalArchitecture: string;
  technologies: string[];
  highlights: string[];
  developmentProcess: string[];
  ipReferenceId: string;
  coverImageUrl: string;
  screenshots: MediaScreenshot[];
  architectureDiagramUrl: string;
  demoVideoUrl: string;
  githubUrl: string;
  liveDemoUrl: string;
  disclaimerNote: string;
  published: boolean;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuingOrganization: string;
  dateLabel: string;
  kind: 'Certification' | 'Virtual Internship' | 'Conference Participation' | 'Workshop' | 'Bootcamp';
  domain?: string;
  credentialId?: string;
  credentialMeta?: string;
  description: string;
  credentialNote: string;
  imageUrl: string;
  pdfUrl: string;
  verificationUrl: string;
  published: boolean;
}

export interface AchievementItem {
  id: string;
  category:
    | 'Patent'
    | 'Copyright'
    | 'Certification'
    | 'Conference'
    | 'Project'
    | 'Hackathon'
    | 'Bootcamp'
    | 'Recognition';
  title: string;
  organization: string;
  dateLabel: string;
  description: string;
  published: boolean;
}

export interface PortfolioData {
  profile: ProfileData;
  programmingSkills: ProgrammingSkill[];
  industryDomains: IndustryDomain[];
  ipRecords: IpRecord[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  updatedAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'archived';
  createdAt: string;
}
