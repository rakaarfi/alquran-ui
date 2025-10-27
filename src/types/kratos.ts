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
  ui: {
    action: string;
    method: string;
    nodes: UiNode[];
    messages?: { text: string; type: string }[];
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
    };
  };
}