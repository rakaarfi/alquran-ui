export interface UiNode {
  attributes: {
    name: string;
    type: string;
    value?: any;
    required?: boolean;
    disabled?: boolean;
    node_type: string;
  };
  messages: { text: string; type: string }[];
}

export interface KratosFlow {
  id: string;
  state?: string; // State can be 'sent_email' for recovery flows
  ui: {
    action: string;
    method: string;
    nodes: UiNode[];
    messages?: { text: string; type: string }[];
  };
}

export interface KratosIdentity {
  id: string;
  created_at: string;
  updated_at: string;
  schema_id: string;
  schema_url: string;
  state: string;
  state_changed_at: string;
  verifiable_addresses?: Array<{ id: string; value: string; verified: boolean; via: string; verified_at: string | null; status: string; }>;
  verifiable_addresses?: Array<{ id: string; value: string; verified: boolean; via: string; verified_at: string | null; status: string; }>;
  traits: {
    email: string;
    name?: { first?: string; last?: string };
    role?: "free" | "pro" | "admin";
  };
}

export interface Session {
  id: string;
  active: boolean;
  identity: {
    id: string;
    schema_id: string;
    traits: {
      email: string;
      name?: { first?: string; last?: string };
      role?: "free" | "pro" | "admin";
    };
  };
}