import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-public-portfolio',
  imports: [CommonModule],
  templateUrl: './public-portfolio.component.html',
  styleUrls: ['./public-portfolio.component.scss']
})
export class PublicPortfolioComponent implements OnInit {

  portfolio: any = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private firestore: Firestore
  ) {}

  async ngOnInit() {
    const uid = this.route.snapshot.paramMap.get('uid');

    if (!uid) return;

    const ref = doc(this.firestore, 'portfolios', uid);
    const snap = await getDoc(ref);

    if (snap.exists()) {
      this.portfolio = snap.data();
    }

    this.loading = false;
  }
}