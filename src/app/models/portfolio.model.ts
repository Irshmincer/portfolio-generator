export type PortfolioExperience = {
  company: string;
  role: string;
  period: string;
  summary: string;
};

export type PortfolioProject = {
  name: string;
  stack: string;
  summary: string;
  link: string;
};

export type PortfolioEducation = {
  institution: string;
  degree: string;
  period: string;
};

export type PortfolioRecord = {
  uid: string;
  name: string;
  title: string;
  intro: string;
  objective: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  imageDataUrl: string;
  skills: string[];
  experiences: PortfolioExperience[];
  projects: PortfolioProject[];
  education: PortfolioEducation[];
};

export function createEmptyExperience(): PortfolioExperience {
  return { company: '', role: '', period: '', summary: '' };
}

export function createEmptyProject(): PortfolioProject {
  return { name: '', stack: '', summary: '', link: '' };
}

export function createEmptyEducation(): PortfolioEducation {
  return { institution: '', degree: '', period: '' };
}

export function createEmptyPortfolio(uid = ''): PortfolioRecord {
  return {
    uid,
    name: '',
    title: '',
    intro: '',
    objective: '',
    email: '',
    phone: '',
    location: '',
    github: '',
    linkedin: '',
    imageDataUrl: '',
    skills: [],
    experiences: [createEmptyExperience()],
    projects: [createEmptyProject()],
    education: [createEmptyEducation()]
  };
}

export function getInitials(name: string): string {
  const parts = name.split(' ').filter(Boolean);
  if (parts.length === 0) return 'PG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}
