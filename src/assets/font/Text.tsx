import React from 'react';

interface TextProps {
  children: React.ReactNode;
  size?: string;
}

export default function Text({ children, size = '16px' }: TextProps) {
  return (
    <div style={{ fontSize: size }}>
      {children}
    </div>
  );
}
