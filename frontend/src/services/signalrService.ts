import * as signalR from '@microsoft/signalr';

class SignalRService {
  private connection: signalR.HubConnection | null = null;
  private messageListeners: ((message: any) => void)[] = [];

  public startConnection() {
    const token = localStorage.getItem('smartpaw_token');
    
    if (!token) return;

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl('https://localhost:7562/chathub', {
        accessTokenFactory: () => token
      })
      .withAutomaticReconnect()
      .build();

    this.connection.start()
      .then(() => console.log('SignalR Connected.'))
      .catch(err => console.error('SignalR Connection Error: ', err));

    this.connection.on('ReceiveMessage', (message: any) => {
      this.messageListeners.forEach(listener => listener(message));
    });
  }

  public addMessageListener(listener: (message: any) => void) {
    this.messageListeners.push(listener);
  }

  public removeMessageListener(listener: (message: any) => void) {
    this.messageListeners = this.messageListeners.filter(l => l !== listener);
  }

  public stopConnection() {
    if (this.connection) {
      this.connection.stop();
      this.connection = null;
    }
  }
}

export const signalRService = new SignalRService();
