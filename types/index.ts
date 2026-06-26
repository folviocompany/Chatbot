export interface FlowNode {
  message: string;
  options?: FlowOption[];
  action?: 'whatsapp' | 'phone' | 'restart';
}

export interface FlowOption {
  label: string;
  next: string;
}

export interface FlowTree {
  [nodeId: string]: FlowNode;
}

export interface Business {
  id: number;
  public_id: string;
  name: string;
  segment: string | null;
  city: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  hours: string | null;
  services: string | null;
  faqs: string | null;
  widget_mode: 'flow' | 'ai';
  widget_color: string;
  widget_name: string;
  plan: 'starter' | 'pro' | 'max';
  ai_msgs_used: number;
  ai_msgs_reset: string;
  owner_email: string;
  created_at: string;
  updated_at: string;
}

export interface WidgetConfig {
  name: string;
  segment: string | null;
  widgetMode: 'flow' | 'ai';
  widgetColor: string;
  widgetName: string;
  phone: string | null;
  whatsapp: string | null;
  flowTree?: FlowTree;
  plan: string;
}
