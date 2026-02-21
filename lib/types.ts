export interface Product {
  id: string;
  name: string;
  emoji: string;
  description: string;
  suggestedColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  imagePath: string;
  flavorNotes: string;
}

export interface BagFormat {
  id: string;
  name: string;
  weight: string;
  description: string;
  mockupPath: string;
  moq: number;
  pricePerUnit: string;
  dimensions: string;
  popular?: boolean;
  material: string;
  finish: string;
  leadTime: string;
  features: string[];
}

export interface DesignStyle {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  emoji: string;
  previewColor: string;
  previewImagePath?: string;
}

export interface DesignerState {
  currentStep: number;
  selectedProducts: Product[];        // multi-select
  selectedFormat: BagFormat | null;
  brandName: string;
  tagline: string;
  logoDataUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  selectedStyle: DesignStyle | null;
  generatedImageDataUrl: string | null;
  generatedPrompt: string | null;
  mockupDataUrl: string | null;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  aiInstructions: string;          // free-text instructions for AI
  hdImageDataUrl: string | null;   // HD version generated after approval
  selectedStylePreview: string | null; // URL of style preview image selected by user
  isGenerating: boolean;
  generationError: string | null;
}

export type DesignerAction =
  | { type: 'SET_STEP'; payload: number }
  | { type: 'TOGGLE_PRODUCT'; payload: Product }   // add or remove from selection
  | { type: 'SELECT_FORMAT'; payload: BagFormat }
  | { type: 'SET_BRAND_NAME'; payload: string }
  | { type: 'SET_TAGLINE'; payload: string }
  | { type: 'SET_LOGO'; payload: string | null }
  | { type: 'SET_PRIMARY_COLOR'; payload: string }
  | { type: 'SET_SECONDARY_COLOR'; payload: string }
  | { type: 'SET_ACCENT_COLOR'; payload: string }
  | { type: 'SELECT_STYLE'; payload: DesignStyle }
  | { type: 'SET_GENERATED_IMAGE'; payload: { imageDataUrl: string; prompt: string } }
  | { type: 'SET_MOCKUP'; payload: string }
  | { type: 'SET_CONTACT_NAME'; payload: string }
  | { type: 'SET_CONTACT_EMAIL'; payload: string }
  | { type: 'SET_CONTACT_PHONE'; payload: string }
  | { type: 'SET_GENERATING'; payload: boolean }
  | { type: 'SET_GENERATION_ERROR'; payload: string | null }
  | { type: 'SET_AI_INSTRUCTIONS'; payload: string }
  | { type: 'SET_HD_IMAGE'; payload: string }
  | { type: 'SET_STYLE_PREVIEW'; payload: string | null }
  | { type: 'APPLY_PRODUCT_COLORS' };

export interface LabelQuad {
  topLeft: [number, number];
  topRight: [number, number];
  bottomRight: [number, number];
  bottomLeft: [number, number];
}

export interface QuoteRequest {
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  productName: string;
  formatName: string;
  brandName: string;
  weight: string;
  designImageDataUrl: string;
  isPhysicalSample: boolean;
}
