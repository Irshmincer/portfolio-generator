import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { ActivatedRoute } from '@angular/router';
import { getInitials, PortfolioRecord } from '../../models/portfolio.model';

@Component({
  standalone: true,
  selector: 'app-public-view',
  imports: [CommonModule],
  templateUrl: './public-view.component.html',
  styleUrl: './public-view.component.scss'
})
export class PublicViewComponent implements OnInit {
  portfolio: PortfolioRecord | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private firestore: Firestore
  ) {}

  async ngOnInit() {
    const uid = this.route.snapshot.paramMap.get('uid');
    if (!uid) {
      this.loading = false;
      return;
    }

    const snapshot = await getDoc(doc(this.firestore, 'portfolios', uid));
    if (snapshot.exists()) {
      const data = snapshot.data() as Partial<PortfolioRecord> & Record<string, any>;
      this.portfolio = {
        uid,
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
      };
    }

    this.loading = false;
  }

  get initials(): string {
    return getInitials(this.portfolio?.name || '');
  }
}
