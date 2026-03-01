import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { Firestore, collection, query, where, getDoc , doc, getDocs, deleteDoc } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  imports: [CommonModule, RouterModule]
})
export class DashboardComponent {

  portfolio: any = null;
  docId: any;

  constructor(public readonly authService: AuthService, private router: Router, private auth: Auth, private firestore: Firestore) {}

  logout(): Promise<void> {
    return this.authService.logout();
  }

  createPortfolio() {
  this.router.navigate(['/portfolio']);
}

ngOnInit() {
  const user = this.auth.currentUser;

  const q = query(
    collection(this.firestore, 'portfolios'),
    where('uid', '==', user?.uid)
  );

  getDocs(q).then(snapshot => {
    if (!snapshot.empty) {
      this.portfolio = snapshot.docs[0].data();
    }
  });
}
deletePortfolio() {
  if (!this.docId) return;

  deleteDoc(doc(this.firestore, 'portfolios', this.docId));
  this.portfolio = null;
}
openPublic() {
  const user = this.auth.currentUser;
  if (user) {
    window.open(`/view/${user.uid}`, '_blank');
  }
}
}
