import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';

@Component({
  standalone: true,
  selector: 'app-public-view',
  imports: [CommonModule],
  templateUrl: './public-view.component.html'
})
export class PublicViewComponent implements OnInit {

  portfolio: any;

  constructor(
    private route: ActivatedRoute,
    private firestore: Firestore
  ) {}

  async ngOnInit() {
    const uid = this.route.snapshot.paramMap.get('uid');
    if (!uid) return;

    const q = query(
      collection(this.firestore, 'portfolios'),
      where('uid', '==', uid)
    );

    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      this.portfolio = snapshot.docs[0].data();
    }
  }
}