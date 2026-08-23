import React from 'react';
import './Loading.css';

/**
 * A beautiful loading spinner component with custom sizes and optional text labels.
 */
const Loading = ({ size = 'medium', label }) => {
  return (
    <div className="loading-container animate-fade-in">
      <div className={`spinner spinner-${size}`} role="status">
        <div className="double-bounce1"></div>
        <div className="double-bounce2"></div>
      </div>
      {label && <p className="loading-label">{label}</p>}
    </div>
  );
};

export default Loading;
