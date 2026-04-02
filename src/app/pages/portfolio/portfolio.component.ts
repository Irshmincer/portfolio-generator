import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Auth } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import {
  createEmptyEducation,
  createEmptyExperience,
  createEmptyPortfolio,
  createEmptyProject,
  getInitials,
  PortfolioRecord
} from '../../models/portfolio.model';

@Component({
  standalone: true,
  selector: 'app-portfolio',
  imports: [CommonModule, FormsModule],
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.scss'
})
export class PortfolioComponent implements OnInit {
  isSaving = false;
  errorMessage = '';
  skillsInput = '';
  portfolio: PortfolioRecord = createEmptyPortfolio();

  constructor(
    private firestore: Firestore,
    private auth: Auth,
    private router: Router
  ) {}

  async ngOnInit() {
    const user = this.auth.currentUser;
    if (!user) return;

    const snapshot = await getDoc(doc(this.firestore, 'portfolios', user.uid));
    if (!snapshot.exists()) {
      this.portfolio = createEmptyPortfolio(user.uid);
      return;
    }

    const data = snapshot.data() as Partial<PortfolioRecord> & Record<string, any>;
    this.portfolio = {
      ...createEmptyPortfolio(user.uid),
      uid: user.uid,
      name: data.name || '',
      title: data.title || '',
      intro: data.intro || data['about'] || '',
      objective: data.objective || data['objectives'] || '',
      email: data.email || '',
      phone: data.phone || '',
      location: data.location || '',
      github: data.github || '',
      linkedin: data.linkedin || '',
      imageDataUrl: data.imageDataUrl || '',
      skills: Array.isArray(data.skills) ? data.skills : [],
      experiences: Array.isArray(data.experiences) && data.experiences.length
        ? data.experiences
        : data['experience']
          ? [{ company: '', role: '', period: '', summary: data['experience'] }]
          : [createEmptyExperience()],
      projects: Array.isArray(data.projects) && data.projects.length
        ? data.projects
        : [createEmptyProject()],
      education: Array.isArray(data.education) && data.education.length
        ? data.education
        : [createEmptyEducation()]
    };
    this.skillsInput = this.portfolio.skills.join(', ');
  }

  async savePortfolio() {
    const user = this.auth.currentUser;
    if (!user) {
      this.errorMessage = 'Your session is missing. Please sign in again.';
      await this.router.navigate(['/login']);
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.portfolio.uid = user.uid;
    this.portfolio.skills = this.skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    this.portfolio.experiences = this.filteredOrDefault(
      this.portfolio.experiences,
      (item) => item.company || item.role || item.period || item.summary,
      createEmptyExperience()
    );
    this.portfolio.projects = this.filteredOrDefault(
      this.portfolio.projects,
      (item) => item.name || item.stack || item.summary || item.link,
      createEmptyProject()
    );
    this.portfolio.education = this.filteredOrDefault(
      this.portfolio.education,
      (item) => item.institution || item.degree || item.period,
      createEmptyEducation()
    );

    try {
      await setDoc(doc(this.firestore, 'portfolios', user.uid), this.portfolio);
      alert('Portfolio saved successfully');
      await this.router.navigate(['/dashboard']);
    } catch (error: any) {
      console.error('Failed to save portfolio', error);
      this.errorMessage =
        error?.code === 'permission-denied'
          ? 'Save failed because Firestore denied the write. Deploy the updated Firestore rules, then try again.'
          : 'Failed to save portfolio. Please try again.';
    } finally {
      this.isSaving = false;
    }
  }

  onImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      this.portfolio.imageDataUrl = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  }

  removeImage() {
    this.portfolio.imageDataUrl = '';
  }

  addExperience() {
    this.portfolio.experiences.push(createEmptyExperience());
  }

  removeExperience(index: number) {
    this.portfolio.experiences.splice(index, 1);
    if (!this.portfolio.experiences.length) this.addExperience();
  }

  addProject() {
    this.portfolio.projects.push(createEmptyProject());
  }

  removeProject(index: number) {
    this.portfolio.projects.splice(index, 1);
    if (!this.portfolio.projects.length) this.addProject();
  }

  addEducation() {
    this.portfolio.education.push(createEmptyEducation());
  }

  removeEducation(index: number) {
    this.portfolio.education.splice(index, 1);
    if (!this.portfolio.education.length) this.addEducation();
  }

  get initials(): string {
    return getInitials(this.portfolio.name);
  }

  private filteredOrDefault<T>(items: T[], predicate: (item: T) => unknown, fallback: T): T[] {
    const filtered = items.filter((item) => Boolean(predicate(item)));
    return filtered.length ? filtered : [fallback];
  }
}
