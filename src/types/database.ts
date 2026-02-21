export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Machine {
  id: string;
  name: string;
  specs: {
    cpu: string;
    ram: string;
    storage: string;
    gpu: string;
  };
  status: 'available' | 'in_use' | 'maintenance';
  created_at: string;
  updated_at: string;
}

export interface MachineAssociation {
  id: string;
  user_id: string;
  machine_id: string;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_name: string;
  status: 'active' | 'inactive' | 'expired';
  started_at: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface GCPInstance {
  id: string;
  instance_id: string;
  name: string;
  zone: string;
  machine_type: string;
  status: string;
  network_ip: string | null;
  external_ip: string | null;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface GCPDisk {
  id: string;
  disk_id: string;
  name: string;
  zone: string;
  size_gb: number;
  type: string;
  instance_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface VMAction {
  id: string;
  instance_id: string;
  user_id: string;
  action: string;
  status: string;
  message: string | null;
  created_at: string;
}