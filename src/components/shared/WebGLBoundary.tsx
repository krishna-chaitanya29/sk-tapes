"use client";

import React from "react";

export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

interface Props {
  fallback: React.ReactNode;
  children: React.ReactNode;
}
interface State {
  failed: boolean;
}

export class WebGLBoundary extends React.Component<Props, State> {
  state: State = { failed: false };
  static getDerivedStateFromError(): State {
    return { failed: true };
  }
  componentDidCatch() {
    /* Handled gracefully by rendering 2D fallback */
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
