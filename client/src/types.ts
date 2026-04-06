export interface Vector3Like {
  x: number;
  y: number;
  z: number;
}

export interface AvatarConfig {
  hue: number;
  shapeVariant: 1 | 2 | 3;
  displayName: string;
}

export interface PlayerState {
  id: string;
  avatar: AvatarConfig;
  position: Vector3Like;
  rotation: number;
}

export interface ChatMessage {
  id: string;
  message: string;
  timestamp: number;
}
