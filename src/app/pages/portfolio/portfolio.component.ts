import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Router } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-portfolio',
  imports: [FormsModule],
  templateUrl: './portfolio.component.html'
})
export class PortfolioComponent implements OnInit {

  portfolio: any = {
    name: '',
    title: '',
    about: '',
    skills: '',
    github: '',
    linkedin: ''
  };

  constructor(
    private firestore: Firestore,
    private auth: Auth,
    private router: Router
  ) {}

  // Load existing portfolio
  async ngOnInit() {
    const user = this.auth.currentUser;
    if (!user) return;

    const portfolioRef = doc(this.firestore, 'portfolios', user.uid);
    const snapshot = await getDoc(portfolioRef);

    if (snapshot.exists()) {
      const data: any = snapshot.data();

      this.portfolio = {
        name: data.name,
        title: data.title,
        about: data.about,
        skills: data.skills?.join(', '),
        github: data.github,
        linkedin: data.linkedin
      };
    }
  }

 async savePortfolio() {
  const user = this.auth.currentUser;
  if (!user) return;

  const data = {
    uid: user.uid,
    name: this.portfolio.name,
    title: this.portfolio.title,
    about: this.portfolio.about,
    skills: this.portfolio.skills
      .split(',')
      .map((s: string) => s.trim()),
    github: this.portfolio.github,
    linkedin: this.portfolio.linkedin
  };

  const portfolioRef = doc(this.firestore, 'portfolios', user.uid);

  // setDoc will CREATE or UPDATE automatically
  await setDoc(portfolioRef, data);

  alert('Portfolio saved successfully');
  this.router.navigate(['/dashboard']);
}
}