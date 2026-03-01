import { Injectable, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { getFirebaseApp } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly auth = getAuth(getFirebaseApp());
  private readonly currentUserSignal = signal<User | null>(null);

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  readonly user$ = new Observable<User | null>((subscriber) =>
    onAuthStateChanged(
      this.auth,
      (user) => {
        this.currentUserSignal.set(user);
        subscriber.next(user);
      },
      (error) => subscriber.error(error)
    )
  ).pipe(shareReplay({ bufferSize: 1, refCount: true }));

  constructor(private readonly router: Router) {}

  async loginWithGoogle(): Promise<void> {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(this.auth, provider);
  }

  async logout(): Promise<void> {
    await signOut(this.auth);
    await this.router.navigate(['/login']);
  }
}
