import { Injectable } from '@angular/core';
import {Subject} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SharedServiceService {
  private triggerInit = new Subject<void>();
  triggerInit$ = this.triggerInit.asObservable();

  triggerGridInit() {
    this.triggerInit.next();
  }
  constructor() { }
}
