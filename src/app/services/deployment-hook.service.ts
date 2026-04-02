import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DeploymentHookService {
  readonly externalDeployEnabled = false;

  getPublicPortfolioPath(uid: string): string {
    return `/view/${uid}`;
  }

  getPublicPortfolioUrl(uid: string): string {
    if (typeof window === 'undefined') {
      return this.getPublicPortfolioPath(uid);
    }

    return new URL(this.getPublicPortfolioPath(uid), window.location.origin).toString();
  }

  async queueExternalDeployment(_uid: string): Promise<{
    queued: boolean;
    message: string;
  }> {
    return {
      queued: false,
      message:
        'External deployment is disabled in the free-plan version. The portfolio is available through the public in-app URL.'
    };
  }
}
