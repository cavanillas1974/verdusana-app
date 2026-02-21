'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { DesignerState, DesignerAction } from '../lib/types';

const initialState: DesignerState = {
  currentStep: 1,
  selectedProducts: [],
  selectedFormat: null,
  brandName: '',
  tagline: '',
  logoDataUrl: null,
  primaryColor: '#2D6A4F',
  secondaryColor: '#52B788',
  accentColor: '#95D5B2',
  selectedStyle: null,
  generatedImageDataUrl: null,
  generatedPrompt: null,
  mockupDataUrl: null,
  contactName: '',
  contactEmail: '',
  contactPhone: '',
  aiInstructions: '',
  hdImageDataUrl: null,
  selectedStylePreview: null,
  isGenerating: false,
  generationError: null,
};

function designerReducer(state: DesignerState, action: DesignerAction): DesignerState {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, currentStep: action.payload };

    case 'TOGGLE_PRODUCT': {
      const exists = state.selectedProducts.some(p => p.id === action.payload.id);
      const updated = exists
        ? state.selectedProducts.filter(p => p.id !== action.payload.id)
        : [...state.selectedProducts, action.payload];
      // Apply colors of first selected product
      const first = updated[0];
      return {
        ...state,
        selectedProducts: updated,
        primaryColor: first?.suggestedColors.primary ?? state.primaryColor,
        secondaryColor: first?.suggestedColors.secondary ?? state.secondaryColor,
        accentColor: first?.suggestedColors.accent ?? state.accentColor,
      };
    }

    case 'SELECT_FORMAT':
      return { ...state, selectedFormat: action.payload };
    case 'SET_BRAND_NAME':
      return { ...state, brandName: action.payload };
    case 'SET_TAGLINE':
      return { ...state, tagline: action.payload };
    case 'SET_LOGO':
      return { ...state, logoDataUrl: action.payload };
    case 'SET_PRIMARY_COLOR':
      return { ...state, primaryColor: action.payload };
    case 'SET_SECONDARY_COLOR':
      return { ...state, secondaryColor: action.payload };
    case 'SET_ACCENT_COLOR':
      return { ...state, accentColor: action.payload };
    case 'SELECT_STYLE':
      return { ...state, selectedStyle: action.payload };
    case 'SET_GENERATED_IMAGE':
      return {
        ...state,
        generatedImageDataUrl: action.payload.imageDataUrl,
        generatedPrompt: action.payload.prompt,
        isGenerating: false,
        generationError: null,
      };
    case 'SET_MOCKUP':
      return { ...state, mockupDataUrl: action.payload };
    case 'SET_CONTACT_NAME':
      return { ...state, contactName: action.payload };
    case 'SET_CONTACT_EMAIL':
      return { ...state, contactEmail: action.payload };
    case 'SET_CONTACT_PHONE':
      return { ...state, contactPhone: action.payload };
    case 'SET_GENERATING':
      return { ...state, isGenerating: action.payload, generationError: null };
    case 'SET_GENERATION_ERROR':
      return { ...state, generationError: action.payload, isGenerating: false };
    case 'SET_AI_INSTRUCTIONS':
      return { ...state, aiInstructions: action.payload };
    case 'SET_HD_IMAGE':
      return { ...state, hdImageDataUrl: action.payload, mockupDataUrl: action.payload };
    case 'SET_STYLE_PREVIEW':
      return { ...state, selectedStylePreview: action.payload };
    case 'APPLY_PRODUCT_COLORS': {
      const first = state.selectedProducts[0];
      if (!first) return state;
      return {
        ...state,
        primaryColor: first.suggestedColors.primary,
        secondaryColor: first.suggestedColors.secondary,
        accentColor: first.suggestedColors.accent,
      };
    }
    default:
      return state;
  }
}

interface DesignerContextValue {
  state: DesignerState;
  dispatch: React.Dispatch<DesignerAction>;
  goToStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
}

const DesignerContext = createContext<DesignerContextValue | null>(null);

export function DesignerProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(designerReducer, initialState);
  const goToStep = (step: number) => dispatch({ type: 'SET_STEP', payload: step });
  const nextStep = () => dispatch({ type: 'SET_STEP', payload: Math.min(state.currentStep + 1, 6) });
  const prevStep = () => dispatch({ type: 'SET_STEP', payload: Math.max(state.currentStep - 1, 1) });
  return (
    <DesignerContext.Provider value={{ state, dispatch, goToStep, nextStep, prevStep }}>
      {children}
    </DesignerContext.Provider>
  );
}

export function useDesigner() {
  const ctx = useContext(DesignerContext);
  if (!ctx) throw new Error('useDesigner must be used within DesignerProvider');
  return ctx;
}
