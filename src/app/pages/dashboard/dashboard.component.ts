import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, Unsubscribe, deleteDoc, doc, onSnapshot } from '@angular/fire/firestore';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { DeploymentHookService } from '../../services/deployment-hook.service';
import { getInitials, PortfolioRecord } from '../../models/portfolio.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  imports: [CommonModule, RouterModule]
})
export class DashboardComponent implements OnDestroy {
  portfolio: PortfolioRecord | null = null;
  docId = '';
  errorMessage = '';
  infoMessage = '';
  publicUrl = '';
  private portfolioUnsubscribe: Unsubscribe | null = null;

  constructor(
    public readonly authService: AuthService,
    private router: Router,
    private auth: Auth,
    private firestore: Firestore,
    public readonly deploymentHook: DeploymentHookService
  ) {}

  logout(): Promise<void> {
    return this.authService.logout();
  }

  createPortfolio() {
    this.router.navigate(['/portfolio']);
  }

  async ngOnInit() {
    const user = this.auth.currentUser;
    if (!user) return;

    this.docId = user.uid;
    this.publicUrl = this.deploymentHook.getPublicPortfolioUrl(user.uid);

    try {
      this.portfolioUnsubscribe = onSnapshot(doc(this.firestore, 'portfolios', user.uid), (snapshot) => {
        const data = snapshot.exists()
          ? (snapshot.data() as Partial<PortfolioRecord> & Record<string, any>)
          : null;

        this.portfolio = data
          ? {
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
              experiences: Array.isArray(data.experiences) ? data.experiences : [],
              projects: Array.isArray(data.projects) ? data.projects : [],
              education: Array.isArray(data.education) ? data.education : []
            }
          : null;
      });
    } catch (error) {
      console.error('Failed to load portfolio', error);
      this.errorMessage = 'Failed to load your portfolio.';
    }
  }

  async copyPublicLink() {
    if (!this.publicUrl) return;

    try {
      await navigator.clipboard.writeText(this.publicUrl);
      this.infoMessage = 'Public portfolio link copied.';
    } catch (error) {
      console.error('Failed to copy public link', error);
      this.errorMessage = 'Could not copy the public link.';
    }
  }

  async deletePortfolio() {
    if (!this.docId) return;

    try {
      await deleteDoc(doc(this.firestore, 'portfolios', this.docId));
      this.portfolio = null;
      this.infoMessage = 'Portfolio deleted.';
    } catch (error) {
      console.error('Failed to delete portfolio', error);
      this.errorMessage = 'Failed to delete your portfolio.';
    }
  }

  openPublic() {
    const user = this.auth.currentUser;
    if (user) window.open(`/view/${user.uid}`, '_blank');
  }

  ngOnDestroy() {
    this.portfolioUnsubscribe?.();
  }

  get initials(): string {
    return getInitials(this.portfolio?.name || '');
  }
}
