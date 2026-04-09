export type UserRole = 'Main Admin' | 'Partial Admin' | 'Member' | 'Friend';

export type FamilyRelation = 
  | 'Mother' | 'Father' | 'Sister' | 'Brother' | 'Son' | 'Daughter' 
  | 'Grandson' | 'Granddaughter' | 'Grandparent' | 'Step-Mother' | 'Step-Father'
  | 'Friend';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  location?: string;
  educationLevel?: string;
  relationType?: FamilyRelation;
  maritalStatus?: 'Single' | 'Married' | 'Divorced' | 'Widowed';
  contact?: string;
  dateOfBirth?: string;
  birthPosition?: number;
  bio?: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: string;
  showOnlineStatus: boolean;
  blockedUsers: string[];
  archivedChats: string[];
  friends: string[];
  relationships: {
    userId: string;
    type: FamilyRelation;
    customLabel?: string;
  }[];
  batteryLevel?: number;
  isAuthReady?: boolean;
}

export interface ChatMessage {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  senderPhoto?: string;
  createdAt: any; // Firestore Timestamp
  type: 'text' | 'image' | 'video' | 'voice' | 'file';
  viewOnce?: boolean;
  attachmentUrl?: string;
  offlineId?: string;
}

export interface Channel {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  createdAt: string;
  isPrivate: boolean;
  icon?: string;
}

export interface TodoTask {
  id: string;
  text: string;
  completed: boolean;
  deadline?: string;
  userId: string;
  createdAt: any;
}
