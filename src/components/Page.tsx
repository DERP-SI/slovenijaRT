import React, { useState, useEffect, useCallback, useRef } from 'react';



export function Page({ children }) {
  return (
    <div 
    style={{ 
      height: '100vh',
      width: '100vw',
      position: 'fixed',
      top: 0,
      left: 0,
      overflow: 'auto',
      backgroundColor: 'white',

    }}>
      {children}
    </div>
  )
}
