import { Injectable } from '@angular/core';
import { Client } from '@stomp/stompjs';
import { Subject } from 'rxjs';
import { Driver, Ride } from './models';

@Injectable({ providedIn: 'root' })
export class LiveService {
  private driversSubject = new Subject<Driver[]>();
  private ridesSubject = new Subject<Ride[]>();

  readonly drivers$ = this.driversSubject.asObservable();
  readonly rides$ = this.ridesSubject.asObservable();

  private client = new Client({
    brokerURL: `ws://${location.host}/ws`,
    reconnectDelay: 5000,
  });

  constructor() {
    this.client.onConnect = () => {
      this.client.subscribe('/topic/drivers', (msg) =>
        this.driversSubject.next(JSON.parse(msg.body)),
      );
      this.client.subscribe('/topic/rides', (msg) => this.ridesSubject.next(JSON.parse(msg.body)));
    };
    this.client.activate();
  }
}
